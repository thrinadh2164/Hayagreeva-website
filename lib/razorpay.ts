// Server-only: reads the Razorpay secret. Import from API routes, never from client components.
import crypto from 'node:crypto'
import nodemailer from 'nodemailer'

const API = 'https://api.razorpay.com/v1'
export const RECEIPT_PREFIX = 'hsi_int_'

export interface RazorpayKeys {
    keyId: string
    keySecret: string
}

export interface RazorpayPayment {
    id: string
    status: string
    created_at: number
    order_id?: string
}

// "authorized" counts too: with manual capture the money is already blocked on the student's account.
export const isPaid = (payment: RazorpayPayment) => payment.status === 'captured' || payment.status === 'authorized'

export interface RazorpayOrder {
    id: string
    amount: number
    currency: string
    receipt: string
    status: 'created' | 'attempted' | 'paid'
    notes: Record<string, string> | [] // Razorpay sends [] when an order has no notes
    payments?: { items: RazorpayPayment[] }
}

export function razorpayKeys(): RazorpayKeys | null {
    const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID
    const keySecret = process.env.RAZORPAY_KEY_SECRET
    return keyId && keySecret ? { keyId, keySecret } : null
}

export async function razorpay<T>(keys: RazorpayKeys, path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
    const res = await fetch(`${API}${path}`, {
        method: init.method ?? 'GET',
        headers: {
            Authorization: `Basic ${Buffer.from(`${keys.keyId}:${keys.keySecret}`).toString('base64')}`,
            'Content-Type': 'application/json',
        },
        body: init.body === undefined ? undefined : JSON.stringify(init.body),
        cache: 'no-store',
        signal: AbortSignal.timeout(10_000),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) throw Object.assign(new Error(`Razorpay ${res.status}: ${data?.error?.description ?? 'request failed'}`), { status: res.status })
    return data as T
}

/**
 * Reads one order and its payments directly. Razorpay's order search (the receipt lookup) shows a new order only
 * after about 25 seconds, but a direct read is always current. Returns null when the order belongs to another
 * registration or Razorpay does not know it (say, an order saved in test mode, after switching to live keys).
 */
export async function fetchOrderWithPayments(keys: RazorpayKeys, orderId: string, receipt: string): Promise<RazorpayOrder | null> {
    try {
        const order = await razorpay<RazorpayOrder>(keys, `/orders/${orderId}`)
        if (order.receipt !== receipt) return null
        const payments = await razorpay<{ items: RazorpayPayment[] }>(keys, `/orders/${orderId}/payments`)
        return { ...order, payments: { items: payments.items } }
    } catch (error) {
        if ((error as { status?: number }).status === 400) return null
        throw error // Razorpay unreachable: let the student retry rather than risk a second order
    }
}

// One fixed receipt per student + program, so a retry finds the earlier order instead of making a new one.
export function receiptFor(email: string, program: string): string {
    const hash = crypto.createHash('sha256').update(`${email.trim().toLowerCase()}|${program}`).digest('hex')
    return RECEIPT_PREFIX + hash.slice(0, 30) // Razorpay caps receipts at 40 chars
}

// Constant-time check of a Razorpay HMAC-SHA256 signature (hex). Compares bytes, so any input is safe to pass.
function hmacMatches(payload: string, signature: string, secret: string): boolean {
    const expected = Buffer.from(crypto.createHmac('sha256', secret).update(payload).digest('hex'))
    const given = Buffer.from(signature)
    return expected.length === given.length && crypto.timingSafeEqual(expected, given)
}

export function verifySignature(orderId: string, paymentId: string, signature: string, secret: string): boolean {
    return hmacMatches(`${orderId}|${paymentId}`, signature, secret)
}

// Razorpay signs each webhook's raw body with the secret entered when the webhook was created in its dashboard.
export function verifyWebhookSignature(body: string, signature: string, secret: string): boolean {
    return hmacMatches(body, signature, secret)
}

/**
 * Decides what a "Pay" click should do, given every order already made for this student + program:
 * - paid:    a payment went through (even if the browser never reported back), so do not charge again.
 * - pending: an unpaid order at today's fee exists (popup was closed), so reuse it.
 * - neither: the caller creates the first order.
 */
export function findRegistration(orders: RazorpayOrder[], amount: number) {
    for (const order of orders) {
        const payment = order.payments?.items.find(isPaid)
        if (payment || (order.status === 'paid' && !order.payments)) return { paid: { order, payment } }
    }
    return { pending: orders.find((o) => o.status !== 'paid' && o.amount === amount) }
}

export function orderNotes(order: RazorpayOrder): Record<string, string> {
    return Array.isArray(order.notes) ? {} : order.notes
}

export function registrationSummary(order: RazorpayOrder, paymentId: string | null, paidAt: number | null) {
    const notes = orderNotes(order)
    return { program: notes.program, email: notes.email, paymentId, amount: order.amount / 100, paidAt }
}

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

/**
 * Emails the team about a paid registration once. The "notified" flag lives in the order's own notes,
 * so a returning student (or a retried confirmation) does not trigger a duplicate email.
 * Failures are only logged: the payment and the student's details are safe in Razorpay either way,
 * and the next "Pay" click by that student retries the email.
 */
export async function notifyTeamOnce(keys: RazorpayKeys, order: RazorpayOrder, paymentId: string | null): Promise<void> {
    const notes = orderNotes(order)
    if (notes.notified === 'yes') return

    const rows: [string, string][] = [
        ['Name', notes.name],
        ['Email', notes.email],
        ['Phone', notes.phone],
        ['College / Institute', notes.college],
        ['USN / College ID', notes.usn],
        ['Branch', notes.branch],
        ['Semester', notes.semester],
        ['Program', notes.program],
        ['Amount Paid', `INR ${(order.amount / 100).toLocaleString('en-IN')}`],
        ['Razorpay Payment ID', paymentId ?? 'see Razorpay dashboard'],
        ['Razorpay Order ID', order.id],
        ['Message', notes.message || 'N/A'],
    ]

    try {
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
        })
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: process.env.EMAIL_USER,
            replyTo: notes.email,
            subject: `New Internship Registration (Paid): ${notes.name} - ${notes.program}`,
            text: rows.map(([k, v]) => `${k}: ${v ?? 'N/A'}`).join('\n'),
            html: `<h2>New Internship Registration (Paid)</h2>${rows
                .map(([k, v]) => `<p><strong>${k}:</strong> ${escapeHtml(v ?? 'N/A')}</p>`)
                .join('')}`,
        })
        await razorpay(keys, `/orders/${order.id}`, { method: 'PATCH', body: { notes: { ...notes, notified: 'yes' } } })
    } catch (error) {
        console.error('Internship registration email failed:', error)
    }
}

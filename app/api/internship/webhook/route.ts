import { after, NextResponse } from 'next/server'
import {
    RECEIPT_PREFIX,
    isPaid,
    sendRegistrationEmails,
    razorpay,
    razorpayKeys,
    verifyWebhookSignature,
    type RazorpayOrder,
    type RazorpayPayment,
} from '@/lib/razorpay'

// Leaves time for the delayed email below, which runs after Razorpay already has its reply.
export const maxDuration = 60

// The student's browser normally emails the team seconds after paying. Waiting first means the team gets one email,
// not two, yet still gets it when a student pays in a UPI app and never comes back to the page.
const WAIT_MS = 20_000

/**
 * Razorpay calls this when an order is paid (event "order.paid", set up in Razorpay: Settings > Webhooks), so the
 * team hears about every payment even if the student closed the page right after paying.
 */
export async function POST(req: Request) {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET
    const keys = razorpayKeys()
    if (!secret || !keys) {
        console.error('Internship webhook is not configured: set RAZORPAY_WEBHOOK_SECRET, RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.')
        return NextResponse.json({ error: 'Webhook not configured.' }, { status: 503 })
    }

    const body = await req.text()
    if (!verifyWebhookSignature(body, req.headers.get('x-razorpay-signature') ?? '', secret)) {
        return NextResponse.json({ error: 'Invalid signature.' }, { status: 400 })
    }

    const event = JSON.parse(body) as { event?: string; payload?: { payment?: { entity?: RazorpayPayment } } }
    const payment = event.payload?.payment?.entity
    // Any other event is acknowledged and ignored, so ticking extra events in Razorpay cannot send extra emails.
    if (event.event !== 'order.paid' || !payment?.order_id || !isPaid(payment)) return NextResponse.json({ ok: true })

    const orderId = payment.order_id
    after(async () => {
        await new Promise((resolve) => setTimeout(resolve, WAIT_MS))
        try {
            const order = await razorpay<RazorpayOrder>(keys, `/orders/${orderId}`)
            if (order.receipt?.startsWith(RECEIPT_PREFIX)) await sendRegistrationEmails(keys, order, payment.id)
        } catch (error) {
            console.error('Internship webhook error:', error)
        }
    })
    return NextResponse.json({ ok: true })
}

import { NextResponse } from 'next/server'
import { z } from 'zod'
import { INTERNSHIP_FEE_INR, PROGRAM_TITLES, SEMESTERS } from '@/lib/internship'
import {
    fetchOrderWithPayments,
    findRegistration,
    sendRegistrationEmails,
    razorpay,
    razorpayKeys,
    receiptFor,
    registrationSummary,
    type RazorpayOrder,
} from '@/lib/razorpay'

// Every value ends up in Razorpay order notes, which cap each value at 256 characters.
const registrationSchema = z.object({
    name: z.string().trim().min(2, 'Please enter your full name.').max(100),
    email: z.string().trim().toLowerCase().email('Please enter a valid email address.').max(200),
    phone: z
        .string()
        .transform((p) => p.replace(/[\s-]/g, ''))
        .pipe(z.string().regex(/^\+?\d{10,13}$/, 'Please enter a valid phone number.')),
    college: z.string().trim().min(2, 'Please enter your college or institute.').max(150),
    usn: z
        .string({ required_error: 'Please enter your USN / college ID.' })
        .transform((v) => v.replace(/\s/g, '').toUpperCase())
        .pipe(z.string().regex(/^[A-Z0-9\/-]{3,20}$/, 'Please enter a valid USN / college ID (letters and numbers only).')),
    branch: z.string({ required_error: 'Please enter your branch.' }).trim().min(2, 'Please enter your branch.').max(100),
    semester: z
        .string({ required_error: 'Please choose your semester.' })
        .refine((s) => SEMESTERS.includes(s), 'Please choose your semester.'),
    program: z.string().refine((p) => PROGRAM_TITLES.includes(p), 'Please choose a program.'),
    message: z.string().trim().max(250).optional(),
    // The order this browser opened last for this email + program; anything malformed is simply ignored.
    orderId: z.string().regex(/^order_\w+$/).optional().catch(undefined),
})

export async function POST(req: Request) {
    const keys = razorpayKeys()
    if (!keys) {
        console.error('Internship payments are not configured: set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.')
        return NextResponse.json(
            { error: 'Online registration is temporarily unavailable. Please contact us to register.' },
            { status: 503 },
        )
    }

    const parsed = registrationSchema.safeParse(await req.json().catch(() => null))
    if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Please check your details.' }, { status: 400 })
    }

    const { name, email, phone, college, usn, branch, semester, program, message, orderId: lastOrderId } = parsed.data
    const amount = INTERNSHIP_FEE_INR * 100 // paise
    const receipt = receiptFor(email, program)
    const notes = { name, email, phone, college, usn, branch, semester, program, ...(message ? { message } : {}) }

    try {
        const query = new URLSearchParams({ receipt, count: '100', 'expand[]': 'payments' })
        const { items } = await razorpay<{ items: RazorpayOrder[] }>(keys, `/orders?${query}`)
        // The search above runs ~25 s behind new orders, so also read the order this browser used last, directly.
        if (lastOrderId && !items.some((o) => o.id === lastOrderId)) {
            const last = await fetchOrderWithPayments(keys, lastOrderId, receipt)
            if (last) items.unshift(last)
        }
        const { paid, pending } = findRegistration(items, amount)

        // Already paid for this program with this email: never open the payment window again.
        if (paid) {
            const paymentId = paid.payment?.id ?? null
            await sendRegistrationEmails(keys, paid.order, paymentId)
            return NextResponse.json({
                status: 'registered',
                registration: registrationSummary(paid.order, paymentId, paid.payment ? paid.payment.created_at * 1000 : null),
            })
        }

        // Popup was closed earlier: reopen that same order (refreshing the details) instead of creating another.
        const order = pending
            ? await razorpay<RazorpayOrder>(keys, `/orders/${pending.id}`, { method: 'PATCH', body: { notes } })
            : await razorpay<RazorpayOrder>(keys, '/orders', { method: 'POST', body: { amount, currency: 'INR', receipt, notes } })

        return NextResponse.json({
            status: 'pending',
            keyId: keys.keyId,
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
        })
    } catch (error) {
        console.error('Internship order error:', error)
        return NextResponse.json({ error: 'Could not start the payment. Please try again in a moment.' }, { status: 502 })
    }
}

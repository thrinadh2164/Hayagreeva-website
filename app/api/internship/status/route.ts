import { NextResponse } from 'next/server'
import {
    RECEIPT_PREFIX,
    isPaid,
    razorpay,
    razorpayKeys,
    registrationSummary,
    type RazorpayOrder,
    type RazorpayPayment,
} from '@/lib/razorpay'

const NOT_FOUND = 'No completed internship payment was found for this payment ID.'

// Shows a student their registration again after a refresh or from a bookmark (/internship?payment=pay_...).
// Razorpay payment IDs are long and random, so holding one is proof enough to see what it paid for.
export async function GET(req: Request) {
    const paymentId = new URL(req.url).searchParams.get('payment') ?? ''
    if (!/^pay_\w+$/.test(paymentId)) return NextResponse.json({ error: NOT_FOUND }, { status: 400 })

    const keys = razorpayKeys()
    if (!keys) return NextResponse.json({ error: 'Registration lookup is temporarily unavailable.' }, { status: 503 })

    try {
        const payment = await razorpay<RazorpayPayment>(keys, `/payments/${paymentId}`)
        const order = isPaid(payment) && payment.order_id ? await razorpay<RazorpayOrder>(keys, `/orders/${payment.order_id}`) : null
        if (!order?.receipt?.startsWith(RECEIPT_PREFIX)) return NextResponse.json({ error: NOT_FOUND }, { status: 404 })

        return NextResponse.json({
            status: 'registered',
            registration: registrationSummary(order, payment.id, payment.created_at * 1000),
        })
    } catch (error) {
        if ((error as { status?: number }).status === 400) return NextResponse.json({ error: NOT_FOUND }, { status: 404 })
        console.error('Internship registration lookup error:', error)
        return NextResponse.json({ error: 'Could not load your registration. Please refresh in a moment.' }, { status: 502 })
    }
}

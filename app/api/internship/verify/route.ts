import { NextResponse } from 'next/server'
import { z } from 'zod'
import {
    RECEIPT_PREFIX,
    sendRegistrationEmails,
    razorpay,
    razorpayKeys,
    registrationSummary,
    verifySignature,
    type RazorpayOrder,
} from '@/lib/razorpay'

const confirmationSchema = z.object({
    razorpay_order_id: z.string().regex(/^order_\w+$/),
    razorpay_payment_id: z.string().regex(/^pay_\w+$/),
    razorpay_signature: z.string().regex(/^[a-f0-9]{64}$/),
})

const UNCONFIRMED =
    'Your payment went through, but we could not confirm it automatically. Please do not pay again: email us your payment ID and we will confirm your seat.'

export async function POST(req: Request) {
    const parsed = confirmationSchema.safeParse(await req.json().catch(() => null))
    if (!parsed.success) return NextResponse.json({ error: 'Invalid payment confirmation.' }, { status: 400 })

    const keys = razorpayKeys()
    if (!keys) return NextResponse.json({ error: UNCONFIRMED }, { status: 503 })

    const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = parsed.data

    // The signature proves Razorpay really took this payment for this order; without it anyone could fake "paid".
    if (!verifySignature(orderId, paymentId, signature, keys.keySecret)) {
        return NextResponse.json({ error: 'Payment could not be verified.' }, { status: 400 })
    }

    try {
        const order = await razorpay<RazorpayOrder>(keys, `/orders/${orderId}`)
        if (!order.receipt?.startsWith(RECEIPT_PREFIX)) {
            return NextResponse.json({ error: 'This payment is not for an internship registration.' }, { status: 400 })
        }

        await sendRegistrationEmails(keys, order, paymentId)
        return NextResponse.json({ status: 'registered', registration: registrationSummary(order, paymentId, Date.now()) })
    } catch (error) {
        console.error('Internship payment verification error:', error)
        return NextResponse.json({ error: UNCONFIRMED }, { status: 502 })
    }
}

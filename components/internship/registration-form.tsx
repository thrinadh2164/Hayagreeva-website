'use client'

import { useEffect, useState, type ChangeEvent, type FormEvent, type RefObject } from 'react'
import Script from 'next/script'
import { CheckCircle, Loader2, Lock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { INTERNSHIP_FEE_INR, PROGRAM_TITLES, SEMESTERS } from '@/lib/internship'

interface RazorpaySuccess {
    razorpay_payment_id: string
    razorpay_order_id: string
    razorpay_signature: string
}

declare global {
    interface Window {
        Razorpay?: new (options: Record<string, unknown>) => {
            open(): void
            on(event: 'payment.failed', handler: (response: { error?: { description?: string } }) => void): void
        }
    }
}

interface Registration {
    program: string
    email: string
    paymentId: string | null
    amount: number
    paidAt: number | null
}

const fee = `₹${INTERNSHIP_FEE_INR.toLocaleString('en-IN')}`
const emptyForm = { name: '', email: '', phone: '', college: '', usn: '', branch: '', semester: '', message: '' }
const fieldClass =
    'bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:border-[#8bc34a] focus:ring-[#8bc34a]/20 transition-all duration-300'
const selectClass = 'bg-white/10 border-white/20 text-white focus:ring-[#8bc34a]/20 hover:bg-white/10 transition-colors'
const menuClass = 'bg-[#002855] border-white/10 text-white'
const optionClass = 'focus:bg-[#8bc34a]/20 focus:text-white cursor-pointer'

// Remembers which Razorpay order this browser opened per email + program. Razorpay's order search shows a new
// order only after ~25 s, so a quick retry sends this id and the server reads that order directly.
const ORDERS_KEY = 'hsi-internship-orders'
const orderKey = (email: string, program: string) => `${email.trim().toLowerCase()}|${program}`

function savedOrders(): Record<string, string> {
    try {
        const saved = JSON.parse(localStorage.getItem(ORDERS_KEY) ?? '{}')
        return saved && typeof saved === 'object' ? saved : {}
    } catch {
        return {}
    }
}

function saveOrder(email: string, program: string, orderId: string) {
    try {
        localStorage.setItem(ORDERS_KEY, JSON.stringify({ ...savedOrders(), [orderKey(email, program)]: orderId }))
    } catch {
        // Storage can be blocked (private browsing); the server's own lookup catches up within seconds.
    }
}

interface RegistrationFormProps {
    program: string
    onProgramChange: (program: string) => void
    nameRef: RefObject<HTMLInputElement | null>
}

export function RegistrationForm({ program, onProgramChange, nameRef }: RegistrationFormProps) {
    const [form, setForm] = useState(emptyForm)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [notice, setNotice] = useState<string | null>(null)
    const [done, setDone] = useState<{ registration: Registration; alreadyRegistered: boolean } | null>(null)

    function showRegistration(registration: Registration, alreadyRegistered: boolean) {
        setDone({ registration, alreadyRegistered })
        // Puts the payment ID in the address, so a refresh or a bookmark shows this confirmation again.
        if (registration.paymentId) window.history.replaceState(null, '', `?payment=${encodeURIComponent(registration.paymentId)}`)
    }

    // Opened as /internship?payment=pay_...: show that registration instead of an empty form.
    useEffect(() => {
        const paymentId = new URLSearchParams(window.location.search).get('payment')
        if (!paymentId) return
        fetch(`/api/internship/status?payment=${encodeURIComponent(paymentId)}`)
            .then(async (res) => {
                const data = await res.json().catch(() => ({}))
                if (!res.ok || !data.registration) throw new Error(data.error)
                setDone({ registration: data.registration, alreadyRegistered: false })
            })
            .catch((err: Error) => setError(err.message || 'Could not load your registration. Please refresh in a moment.'))
            .finally(() => document.getElementById('registration-form')?.scrollIntoView({ block: 'start' }))
    }, [])

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target
        setForm((prev) => ({ ...prev, [name]: name === 'usn' ? value.toUpperCase() : value }))
    }

    async function confirmPayment(response: RazorpaySuccess) {
        try {
            const res = await fetch('/api/internship/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(response),
            })
            const data = await res.json().catch(() => ({}))
            if (!res.ok) throw new Error(data.error)
            setError(null)
            showRegistration(data.registration, false)
        } catch {
            setError(
                `Your payment (ID: ${response.razorpay_payment_id}) went through, but we could not confirm it automatically. Please do not pay again. Email us this payment ID and we will confirm your seat.`,
            )
        } finally {
            setBusy(false)
        }
    }

    async function handleSubmit(e: FormEvent) {
        e.preventDefault()
        if (busy) return // blocks double clicks while an order or the payment window is open
        if (!form.semester) {
            setError('Please choose your semester.')
            return
        }
        if (!program) {
            setError('Please choose a program.')
            return
        }

        setBusy(true)
        setError(null)
        setNotice(null)

        try {
            const res = await fetch('/api/internship/order', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...form, program, orderId: savedOrders()[orderKey(form.email, program)] }),
            })
            const data = await res.json().catch(() => ({}))
            if (!res.ok) throw new Error(data.error || 'Could not start the payment. Please try again.')

            // The server found a completed payment for this email + program: show it instead of charging again.
            if (data.status === 'registered') {
                showRegistration(data.registration, true)
                setBusy(false)
                return
            }

            saveOrder(form.email, program, data.orderId)

            if (!window.Razorpay) {
                throw new Error('The secure payment window is still loading. Please check your connection and try again.')
            }

            let paid = false
            const checkout = new window.Razorpay({
                key: data.keyId,
                order_id: data.orderId,
                amount: data.amount,
                currency: data.currency,
                name: 'Hayagreeva Skillspheree',
                description: `Internship - ${program}`,
                image: `${window.location.origin}/logo.png`,
                prefill: { name: form.name, email: form.email, contact: form.phone.replace(/[\s-]/g, '') },
                theme: { color: '#003676' },
                handler: (response: RazorpaySuccess) => {
                    paid = true
                    void confirmPayment(response)
                },
                modal: {
                    ondismiss: () => {
                        if (paid) return
                        setBusy(false)
                        setNotice(
                            'Payment not completed, so nothing was charged. Click Pay again whenever you are ready: you will continue this same registration and can never be charged twice for it.',
                        )
                    },
                },
            })
            checkout.on('payment.failed', (response) =>
                setError(response.error?.description || 'Payment failed. Please try again or use another payment method.'),
            )
            checkout.open()
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
            setBusy(false)
        }
    }

    // Keeps the student's details: only the program is chosen again, so a second program needs no retyping.
    function startOver() {
        window.history.replaceState(null, '', window.location.pathname)
        setDone(null)
        setNotice(null)
        setError(null)
        onProgramChange('')
    }

    if (done) {
        const { registration, alreadyRegistered } = done
        const rows: [string, string][] = [
            ['Program', registration.program],
            ['Registered email', registration.email],
            ['Razorpay payment ID', registration.paymentId ?? 'Shared in your Razorpay receipt email'],
            ['Amount paid', `₹${registration.amount.toLocaleString('en-IN')}`],
        ]
        if (registration.paidAt) {
            rows.push([
                'Paid on',
                new Date(registration.paidAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
            ])
        }

        return (
            <div className="text-center" role="status">
                <CheckCircle className="w-14 h-14 text-[#8bc34a] mx-auto mb-4" />
                <span className="inline-block text-xs font-semibold tracking-wider uppercase px-3 py-1 rounded-full bg-[#8bc34a]/15 text-[#8bc34a] border border-[#8bc34a]/30 mb-4">
                    {alreadyRegistered ? 'Already registered' : 'Payment confirmed'}
                </span>
                <h3 className="text-2xl font-bold mb-2">
                    {alreadyRegistered ? 'You are already registered' : 'Welcome to Hayagreeva Skillspheree!'}
                </h3>
                <p className="text-blue-100 text-sm leading-relaxed mb-6 max-w-md mx-auto">
                    {alreadyRegistered
                        ? 'We found a completed payment for this program with this email, so there is nothing more to pay.'
                        : 'Your payment was successful and your internship seat is confirmed.'}
                </p>

                <dl className="text-left bg-[#002855]/60 border border-white/10 rounded-2xl divide-y divide-white/10 mb-6">
                    {rows.map(([label, value]) => (
                        <div key={label} className="flex justify-between gap-4 px-5 py-3 text-sm">
                            <dt className="text-blue-200">{label}</dt>
                            <dd className="font-semibold text-white text-right break-all">{value}</dd>
                        </div>
                    ))}
                </dl>

                <p className="text-xs text-blue-200 leading-relaxed mb-6">
                    Our team will contact you on your registered email with your onboarding details. Keep your payment ID for
                    reference, or bookmark this page to see this confirmation again.
                </p>
                <Button
                    type="button"
                    variant="outline"
                    onClick={startOver}
                    className="border-white/30 bg-transparent text-white hover:bg-white hover:text-[#003676] font-semibold"
                >
                    Register for another program
                </Button>
            </div>
        )
    }

    return (
        <>
            <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
            <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2 text-left">
                        <Label htmlFor="name">Full Name *</Label>
                        <Input id="name" name="name" ref={nameRef} required maxLength={100} autoComplete="name" value={form.name} onChange={handleChange} placeholder="Your full name" className={fieldClass} />
                    </div>
                    <div className="space-y-2 text-left">
                        <Label htmlFor="email">Email Address *</Label>
                        <Input id="email" name="email" type="email" required maxLength={200} autoComplete="email" value={form.email} onChange={handleChange} placeholder="you@example.com" className={fieldClass} />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2 text-left">
                        <Label htmlFor="phone">Phone Number *</Label>
                        <Input id="phone" name="phone" type="tel" required autoComplete="tel" pattern="\+?[0-9\s\-]{10,16}" title="10 to 13 digits, optionally starting with +" value={form.phone} onChange={handleChange} placeholder="+91 98765 43210" className={fieldClass} />
                    </div>
                    <div className="space-y-2 text-left">
                        <Label htmlFor="college">College / Institute *</Label>
                        <Input id="college" name="college" required maxLength={150} autoComplete="organization" value={form.college} onChange={handleChange} placeholder="Name of your college" className={fieldClass} />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2 text-left">
                        <Label htmlFor="usn">USN / College ID *</Label>
                        <Input id="usn" name="usn" required maxLength={20} autoComplete="off" autoCapitalize="characters" value={form.usn} onChange={handleChange} placeholder="e.g. 1JT22CS001" className={fieldClass} />
                    </div>
                    <div className="space-y-2 text-left">
                        <Label htmlFor="branch">Branch *</Label>
                        <Input id="branch" name="branch" required maxLength={100} value={form.branch} onChange={handleChange} placeholder="e.g. Computer Science (CSE)" className={fieldClass} />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2 text-left">
                        <Label htmlFor="semester">Semester *</Label>
                        <Select value={form.semester} onValueChange={(semester) => setForm((prev) => ({ ...prev, semester }))}>
                            <SelectTrigger id="semester" className={selectClass}>
                                <SelectValue placeholder="Select semester" />
                            </SelectTrigger>
                            <SelectContent className={menuClass}>
                                {SEMESTERS.map((semester) => (
                                    <SelectItem key={semester} value={semester} className={optionClass}>
                                        {semester}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2 text-left md:col-span-2">
                        <Label htmlFor="program">Internship Program *</Label>
                        <Select value={program} onValueChange={onProgramChange}>
                            <SelectTrigger id="program" className={selectClass}>
                                <SelectValue placeholder="Choose a program" />
                            </SelectTrigger>
                            <SelectContent className={menuClass}>
                                {PROGRAM_TITLES.map((title) => (
                                    <SelectItem key={title} value={title} className={optionClass}>
                                        {title} ({fee})
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <div className="space-y-2 text-left">
                    <Label htmlFor="message">Learning goals / anything we should know</Label>
                    <Textarea id="message" name="message" maxLength={250} value={form.message} onChange={handleChange} placeholder="Your goals or prior experience (optional)" className={`${fieldClass} h-20 resize-none`} />
                </div>

                {error && (
                    <p role="alert" className="text-sm text-red-100 bg-red-500/15 border border-red-400/30 rounded-xl px-4 py-3">
                        {error}
                    </p>
                )}
                {notice && !error && (
                    <p role="status" className="text-sm text-blue-50 bg-white/10 border border-white/15 rounded-xl px-4 py-3">
                        {notice}
                    </p>
                )}

                <Button
                    type="submit"
                    disabled={busy}
                    className="w-full bg-[#8bc34a] hover:bg-[#7cb342] text-white font-bold h-12 text-lg shadow-lg shadow-[#8bc34a]/20 transition-all duration-300 hover:scale-[1.02]"
                >
                    {busy ? (
                        <>
                            <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Opening secure checkout...
                        </>
                    ) : (
                        <>
                            <Lock className="mr-2 h-5 w-5" /> Pay {fee} &amp; Register
                        </>
                    )}
                </Button>

                <p className="text-xs text-blue-200 text-center leading-relaxed">
                    Secured by Razorpay: UPI, cards and netbanking. Closed the payment window? Just click Pay again, because you
                    can never be charged twice for the same program.
                </p>
            </form>
        </>
    )
}

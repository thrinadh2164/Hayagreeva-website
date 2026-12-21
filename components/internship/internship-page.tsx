'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
    ArrowRight,
    Award,
    Brain,
    Building2,
    Car,
    CheckCircle,
    ChevronRight,
    Cpu,
    Database,
    Globe,
    GraduationCap,
    HelpCircle,
    Mail,
    Megaphone,
    Phone,
    ShieldCheck,
    Users,
    Wrench,
    type LucideIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ScrollAnimation } from '@/components/ui/scroll-animation'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { RegistrationForm } from '@/components/internship/registration-form'
import { FEE_INCLUDES, INTERNSHIP_FEE_INR, PROGRAMS, PROGRAM_CATEGORIES, type ProgramCategory } from '@/lib/internship'

const fee = `₹${INTERNSHIP_FEE_INR.toLocaleString('en-IN')}`

const CATEGORY_ICONS: Record<ProgramCategory, LucideIcon> = {
    web: Globe,
    ai: Brain,
    data: Database,
    hardware: Cpu,
    engineering: Car,
    growth: Megaphone,
}

const HIGHLIGHTS = [
    { icon: Users, title: 'Mentor-Led', desc: 'Live guidance and project reviews from industry mentors.' },
    { icon: Wrench, title: 'Project-Based', desc: 'Every track ends in a real capstone project you can show.' },
    { icon: Award, title: 'Verified Certificate', desc: 'An internship certificate backed by the work you built.' },
    { icon: ShieldCheck, title: 'Secure Registration', desc: 'Register online and pay safely through Razorpay.' },
]

const APPROACH = [
    { step: '01', label: 'Learn', title: 'Core Fundamentals', desc: 'Understand the principles, architectures and tools that matter in your domain.' },
    { step: '02', label: 'Practice', title: 'Guided Exercises', desc: 'Apply every concept through progressively harder hands-on tasks.' },
    { step: '03', label: 'Build', title: 'Real-World Project', desc: 'Build a complete capstone project that shows what you can actually do.' },
    { step: '04', label: 'Experience', title: 'Industry Workflows', desc: 'Work the way professional teams do: reviews, standards and deadlines.' },
    { step: '05', label: 'Showcase', title: 'Portfolio Proof', desc: 'Document and present your work for your resume, GitHub and LinkedIn.' },
    { step: '06', label: 'Prepare', title: 'Career Readiness', desc: 'Leave with the clarity and confidence to move from campus to career.' },
]

const COLLEGE_POINTS = [
    'Department-specific tracks',
    'Schedules that fit your academic calendar',
    'Cohorts sized for your students',
    'Progress tracking and certification',
]

const FAQS = [
    {
        q: 'Who can apply?',
        a: 'College students (UG and PG) and recent graduates from any stream who want hands-on experience in one of these domains.',
    },
    {
        q: `What does the ${fee} fee include?`,
        a: `One payment of ${fee} per program covers mentor-led sessions, guided exercises, a capstone project with reviews, career-readiness guidance and a verified internship certificate.`,
    },
    {
        q: 'How long is a program and when does it start?',
        a: 'Duration depends on the track. After you register, our team contacts you on your registered email with the start date, schedule and onboarding details.',
    },
    {
        q: 'What if my payment fails or I close the payment window?',
        a: 'Nothing is charged for a failed or cancelled payment. Click Pay again with the same email and program: you continue the same registration, and you can never be charged twice for it.',
    },
    {
        q: 'I paid but did not see a confirmation. What now?',
        a: 'Please do not pay again. Enter the same email and program and click Pay: we check with Razorpay and show your confirmed registration instead of asking for payment. You can also email us your payment ID.',
    },
    {
        q: 'Do I get a certificate?',
        a: 'Yes. On successful completion of your program and capstone project you receive a verified internship certificate from Hayagreeva Skillspheree.',
    },
    {
        q: 'Can our college run these internships on campus?',
        a: 'Yes. We run department-wise cohorts for colleges on their academic calendar. Use the Partner With Us page and our team will get in touch.',
    },
]

const scrollToId = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

function SectionHeading({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
    return (
        <ScrollAnimation>
            <div className="text-center mb-12 max-w-3xl mx-auto">
                <div className="inline-block px-3 py-1 rounded-full bg-[#8bc34a]/15 border border-[#8bc34a]/30 text-[#8bc34a] text-xs font-semibold tracking-wide uppercase mb-4">
                    {eyebrow}
                </div>
                <h2 className="text-3xl md:text-5xl font-bold mb-4">{title}</h2>
                {subtitle && <p className="text-lg text-blue-100 leading-relaxed">{subtitle}</p>}
            </div>
        </ScrollAnimation>
    )
}

export function InternshipPage() {
    const [category, setCategory] = useState<(typeof PROGRAM_CATEGORIES)[number]['id']>('all')
    const [program, setProgram] = useState('')
    const nameRef = useRef<HTMLInputElement>(null)

    const visiblePrograms = category === 'all' ? PROGRAMS : PROGRAMS.filter((p) => p.category === category)

    const applyFor = (title: string) => {
        setProgram(title)
        scrollToId('registration-form') // the form itself: on mobile it sits below the fee card
        nameRef.current?.focus({ preventScroll: true })
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#003676] via-[#004b9e] to-[#002855] text-white overflow-x-hidden">
            {/* Hero */}
            <section className="pt-36 pb-16 md:pt-44 md:pb-20 px-6">
                <div className="max-w-5xl mx-auto text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#8bc34a]/15 border border-[#8bc34a]/30 text-[#8bc34a] text-xs font-semibold tracking-wide uppercase mb-6"
                    >
                        <GraduationCap className="w-4 h-4" /> Industry Internship Programs
                    </motion.div>
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-4xl md:text-6xl font-bold leading-tight mb-6"
                    >
                        Learn. Build.
                        <br />
                        <span className="text-[#8bc34a]">Become Industry&#8209;Ready.</span>
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-lg md:text-xl text-blue-100 max-w-3xl mx-auto mb-10 font-light leading-relaxed"
                    >
                        Structured, mentor-led internships where you learn by building real projects, so you leave with proof of what
                        you can do and not just a certificate.
                    </motion.p>
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="flex flex-col sm:flex-row gap-4 justify-center"
                    >
                        <Button
                            size="lg"
                            onClick={() => scrollToId('programs')}
                            className="h-12 px-8 rounded-full bg-[#8bc34a] hover:bg-[#7cb342] text-white font-bold shadow-lg shadow-[#8bc34a]/20"
                        >
                            Explore Programs <ArrowRight className="ml-2 h-5 w-5" />
                        </Button>
                        <Button
                            size="lg"
                            variant="outline"
                            onClick={() => scrollToId('register')}
                            className="h-12 px-8 rounded-full border-white/30 bg-transparent text-white hover:bg-white hover:text-[#003676] font-bold"
                        >
                            Register Now
                        </Button>
                    </motion.div>
                </div>

                <div className="max-w-6xl mx-auto mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {HIGHLIGHTS.map(({ icon: Icon, title, desc }, i) => (
                        <ScrollAnimation key={title} delay={i * 0.1}>
                            <div className="h-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6">
                                <div className="bg-[#002855]/50 w-12 h-12 rounded-2xl flex items-center justify-center text-[#8bc34a] mb-4">
                                    <Icon className="w-6 h-6" />
                                </div>
                                <h3 className="text-lg font-bold mb-1">{title}</h3>
                                <p className="text-sm text-blue-200 leading-relaxed">{desc}</p>
                            </div>
                        </ScrollAnimation>
                    ))}
                </div>
            </section>

            {/* Programs */}
            <section id="programs" className="scroll-mt-28 py-16 md:py-24 px-6 bg-[#002855]/40 border-y border-white/10">
                <div className="max-w-7xl mx-auto">
                    <SectionHeading
                        eyebrow="Internship Programs"
                        title="Choose Your Track"
                        subtitle="Programs built around the technologies shaping today's industries. Whether you are just starting out or sharpening existing skills, every track is learned by doing."
                    />

                    <ScrollAnimation>
                        <div className="flex flex-col md:flex-row md:items-center gap-6 bg-white/5 backdrop-blur-xl border border-[#8bc34a]/30 rounded-3xl p-6 md:p-8 mb-10">
                            <div className="shrink-0">
                                <div className="text-xs font-semibold uppercase tracking-wider text-[#8bc34a] mb-1">Program fee</div>
                                <div className="text-4xl font-bold">
                                    {fee} <span className="text-base font-normal text-blue-200">/ program, all-inclusive</span>
                                </div>
                            </div>
                            <div className="hidden md:block w-px self-stretch bg-white/10" />
                            <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-2 text-sm text-blue-100">
                                {FEE_INCLUDES.map((item) => (
                                    <li key={item} className="flex items-start gap-2">
                                        <CheckCircle className="w-4 h-4 text-[#8bc34a] mt-0.5 shrink-0" /> {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </ScrollAnimation>

                    <div className="flex flex-wrap justify-center gap-3 mb-10">
                        {PROGRAM_CATEGORIES.map(({ id, label }) => (
                            <button
                                key={id}
                                type="button"
                                onClick={() => setCategory(id)}
                                aria-pressed={category === id}
                                className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-300 ${
                                    category === id
                                        ? 'bg-[#8bc34a] text-white shadow-lg shadow-[#8bc34a]/30 scale-105'
                                        : 'bg-white/10 text-blue-100 hover:bg-white/20'
                                }`}
                            >
                                {id === 'all' ? `${label} (${PROGRAMS.length})` : label}
                            </button>
                        ))}
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {visiblePrograms.map((p, index) => {
                            const Icon = CATEGORY_ICONS[p.category]
                            return (
                                <motion.div
                                    key={p.title}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    className="group flex flex-col h-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 hover:bg-white/10 hover:border-[#8bc34a]/50 transition-all duration-300"
                                >
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="bg-[#002855]/50 p-3 rounded-2xl text-[#8bc34a] group-hover:scale-110 transition-transform duration-300">
                                            <Icon className="w-6 h-6" />
                                        </div>
                                        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white/10 text-blue-100 border border-white/5">
                                            {p.tag}
                                        </span>
                                    </div>
                                    <h3 className="text-xl font-bold mb-2 group-hover:text-[#8bc34a] transition-colors">{p.title}</h3>
                                    <p className="text-sm text-blue-100 leading-relaxed flex-grow mb-5">{p.description}</p>
                                    <div className="flex items-center justify-between pt-4 border-t border-white/10">
                                        <span className="text-sm font-semibold text-white">{fee}</span>
                                        <button
                                            type="button"
                                            onClick={() => applyFor(p.title)}
                                            className="flex items-center text-[#8bc34a] text-sm font-semibold hover:translate-x-1 transition-transform"
                                        >
                                            Apply Now <ChevronRight className="w-4 h-4 ml-1" />
                                        </button>
                                    </div>
                                </motion.div>
                            )
                        })}
                    </div>
                </div>
            </section>

            {/* Approach */}
            <section className="py-16 md:py-24 px-6">
                <div className="max-w-7xl mx-auto">
                    <SectionHeading
                        eyebrow="How It Works"
                        title="More Than a Certificate"
                        subtitle="An internship here is not about counting days or sitting through passive webinars. Every track follows the same path from learning to proof."
                    />
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {APPROACH.map((a, i) => (
                            <ScrollAnimation key={a.step} delay={i * 0.05}>
                                <div className="h-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6">
                                    <div className="text-xs font-semibold tracking-wider uppercase text-[#8bc34a] mb-3">
                                        {a.step} / {a.label}
                                    </div>
                                    <h3 className="text-xl font-bold mb-2">{a.title}</h3>
                                    <p className="text-sm text-blue-100 leading-relaxed">{a.desc}</p>
                                </div>
                            </ScrollAnimation>
                        ))}
                    </div>
                </div>
            </section>

            {/* For colleges */}
            <section className="py-16 md:py-24 px-6 bg-[#002855]/40 border-y border-white/10">
                <ScrollAnimation>
                    <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-10 items-center">
                        <div>
                            <div className="inline-block px-3 py-1 rounded-full bg-[#8bc34a]/15 border border-[#8bc34a]/30 text-[#8bc34a] text-xs font-semibold tracking-wide uppercase mb-4">
                                For Colleges & Institutions
                            </div>
                            <h2 className="text-3xl md:text-4xl font-bold mb-4">Bring These Internships to Your Campus</h2>
                            <p className="text-blue-100 leading-relaxed mb-8">
                                We work with colleges to run industry-aligned internship cohorts that complement academic learning,
                                customised to your departments, students and academic calendar.
                            </p>
                            <Button
                                asChild
                                size="lg"
                                className="h-12 px-8 rounded-full bg-white text-[#003676] hover:bg-blue-50 font-bold"
                            >
                                <Link href="/partner">
                                    Partner With Us <ArrowRight className="ml-2 h-5 w-5" />
                                </Link>
                            </Button>
                        </div>
                        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="bg-[#002855]/50 p-3 rounded-2xl text-[#8bc34a]">
                                    <Building2 className="w-6 h-6" />
                                </div>
                                <h3 className="text-xl font-bold">Built around your institution</h3>
                            </div>
                            <ul className="space-y-4">
                                {COLLEGE_POINTS.map((point) => (
                                    <li key={point} className="flex items-center gap-3 text-blue-100">
                                        <CheckCircle className="w-5 h-5 text-[#8bc34a] shrink-0" /> {point}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </ScrollAnimation>
            </section>

            {/* FAQ */}
            <section className="py-16 md:py-24 px-6">
                <div className="max-w-4xl mx-auto">
                    <ScrollAnimation>
                        <div className="text-center mb-12">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#8bc34a]/15 border border-[#8bc34a]/30 text-[#8bc34a] text-xs font-semibold tracking-wide uppercase mb-4">
                                <HelpCircle className="w-3 h-3" /> Common Questions
                            </div>
                            <h2 className="text-3xl md:text-4xl font-bold">Frequently Asked Questions</h2>
                        </div>
                    </ScrollAnimation>
                    <Accordion type="single" collapsible className="w-full">
                        {FAQS.map((faq, i) => (
                            <AccordionItem key={faq.q} value={`faq-${i}`} className="border-b border-white/15">
                                <AccordionTrigger className="text-left text-lg font-semibold hover:no-underline py-6">{faq.q}</AccordionTrigger>
                                <AccordionContent className="text-blue-100 text-base leading-relaxed pb-6">{faq.a}</AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                </div>
            </section>

            {/* Registration */}
            <section id="register" className="scroll-mt-28 py-16 md:py-24 px-6 bg-[#002855]/40 border-t border-white/10">
                <div className="max-w-7xl mx-auto">
                    <SectionHeading
                        eyebrow="Register"
                        title="Secure Your Internship Seat"
                        subtitle="Fill in your details, choose a program and pay securely. Your seat is confirmed instantly."
                    />
                    <div className="grid lg:grid-cols-5 gap-10 items-start">
                        <div className="lg:col-span-2 space-y-6">
                            <div className="bg-white/5 backdrop-blur-xl border border-[#8bc34a]/30 rounded-3xl p-8">
                                <div className="text-xs font-semibold uppercase tracking-wider text-[#8bc34a] mb-2">Internship program fee</div>
                                <div className="text-4xl font-bold mb-1">{fee}</div>
                                <p className="text-sm text-blue-200 mb-6">per program, one-time and all-inclusive</p>
                                <ul className="space-y-3">
                                    {FEE_INCLUDES.map((item) => (
                                        <li key={item} className="flex items-start gap-3 text-sm text-blue-100">
                                            <CheckCircle className="w-4 h-4 text-[#8bc34a] mt-0.5 shrink-0" /> {item}
                                        </li>
                                    ))}
                                </ul>
                                <div className="mt-6 pt-6 border-t border-white/10 flex items-start gap-3 text-sm text-blue-100">
                                    <ShieldCheck className="w-5 h-5 text-[#8bc34a] shrink-0" />
                                    <span>Payments are processed by Razorpay: UPI (GPay, PhonePe, Paytm), cards and netbanking.</span>
                                </div>
                            </div>
                            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 space-y-4">
                                <h3 className="text-lg font-bold">Questions before you register?</h3>
                                <a href="mailto:founder@hayagreevaskillspheree.com" className="flex items-center gap-3 text-sm text-blue-100 hover:text-white transition-colors break-all">
                                    <Mail className="w-4 h-4 text-[#8bc34a] shrink-0" /> founder@hayagreevaskillspheree.com
                                </a>
                                <a href="tel:+919071160399" className="flex items-center gap-3 text-sm text-blue-100 hover:text-white transition-colors">
                                    <Phone className="w-4 h-4 text-[#8bc34a] shrink-0" /> +91 9071160399
                                </a>
                            </div>
                        </div>

                        <div
                            id="registration-form"
                            className="scroll-mt-28 lg:col-span-3 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-xl"
                        >
                            <h3 className="text-2xl font-bold mb-2">Internship Registration</h3>
                            <p className="text-sm text-blue-200 mb-6">* Indicates required field.</p>
                            <RegistrationForm program={program} onProgramChange={setProgram} nameRef={nameRef} />
                        </div>
                    </div>
                </div>
            </section>
        </div>
    )
}

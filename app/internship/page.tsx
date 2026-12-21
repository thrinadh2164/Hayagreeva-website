import type { Metadata } from 'next'
import { InternshipPage } from '@/components/internship/internship-page'

export const metadata: Metadata = {
    title: 'Internship Programs | Hayagreeva Skillspheree',
    description:
        'Mentor-led, project-based internships in web, AI, data, hardware, EV design and digital marketing. Register online and pay securely with Razorpay.',
}

export default function Page() {
    return <InternshipPage />
}

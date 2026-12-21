'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import Image from 'next/image'
import { Button } from './button'
import { Menu } from 'lucide-react'
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from './sheet'
import { useState } from 'react'

export function Navbar() {
    const [isOpen, setIsOpen] = useState(false)

    const navLinks = [
        { name: 'Home', href: '/' },
        { name: 'Our Courses', href: '/courses' },
        { name: 'VTU Internship', href: '/internship' },
        { name: 'Mentors', href: '/team' },
        { name: 'About', href: '/about' },
    ]

    return (
        <motion.nav
            initial={{ y: -100, x: '-50%' }}
            animate={{ y: 0, x: '-50%' }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-5xl"
        >
            <div className="flex items-center justify-between px-6 py-3 rounded-full bg-white/5 backdrop-blur-xl border border-white/10 shadow-lg ring-1 ring-white/5">
                <Link
                    href="/"
                    className="flex items-center gap-2 bg-white px-2 py-1 rounded-[25px] shrink-0"
                    onClick={() => {
                        window.scrollTo({ top: 0, behavior: 'smooth' })
                        setIsOpen(false)
                    }}
                >
                    <Image
                        src="/logo.png"
                        alt="Hayagreeva Logo"
                        width={180}
                        height={50}
                        className="h-8 md:h-10 w-auto object-contain"
                        priority
                    />
                </Link>

                {/* Desktop Navigation */}
                <div className="hidden md:flex items-center gap-6 lg:gap-8">
                    {navLinks.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors relative group whitespace-nowrap"
                        >
                            {item.name}
                            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all group-hover:w-full" />
                        </Link>
                    ))}
                </div>

                <div className="hidden md:block">
                    <Button size="sm" className="h-10 rounded-full px-6 text-sm bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm transition-all font-semibold" asChild>
                        <Link href="/partner">Partner</Link>
                    </Button>
                </div>

                {/* Mobile Navigation */}
                <div className="md:hidden flex items-center">
                    <Sheet open={isOpen} onOpenChange={setIsOpen}>
                        <SheetTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-white hover:bg-white/10 shrink-0">
                                <Menu className="h-6 w-6" />
                                <span className="sr-only">Toggle menu</span>
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="right" className="w-[300px] sm:w-[400px] bg-[#003676]/95 border-l-white/10 backdrop-blur-xl pt-16">
                            <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                            <nav className="flex flex-col gap-6 mt-8">
                                {navLinks.map((item) => (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setIsOpen(false)}
                                        className="text-lg font-medium text-white/80 hover:text-white transition-colors border-b border-white/10 pb-4"
                                    >
                                        {item.name}
                                    </Link>
                                ))}
                                <Button size="lg" className="mt-4 rounded-full w-full bg-white hover:bg-blue-50 text-[#003676] font-bold" asChild onClick={() => setIsOpen(false)}>
                                    <Link href="/partner">Partner With Us</Link>
                                </Button>
                            </nav>
                        </SheetContent>
                    </Sheet>
                </div>
            </div>
        </motion.nav>
    )
}

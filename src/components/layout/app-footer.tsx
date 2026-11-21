'use client'

import { useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { Typography } from '@/components/ui/typography'
import { Button } from '@/components/ui/button'
import { SocialLinks } from '@/components/ui/social-links'
import ArtworkImage from '@/assets/images/bizzy_scribble.png'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { siteConfig, routes } from '@/config'
import styles from './app-footer.module.css'

gsap.registerPlugin(useGSAP, ScrollTrigger)

const COLLAPSED_FOOTER_BOX_STYLE = {
    width: '120px',
    height: '60px',
    borderRadius: '100px',
} as const

const EXPANDED_FOOTER_BOX_VARS: gsap.TweenVars = {
    width: '100%',
    height: '100%',
    borderRadius: '0px 0px 0px 0px',
    marginBottom: '0px',
    ease: 'none',
}

const FOOTER_CONTENT_HIDDEN_VARS: gsap.TweenVars = {
    opacity: 0,
    y: 30,
}

const FOOTER_CONTENT_VISIBLE_VARS: gsap.TweenVars = {
    opacity: 1,
    y: 0,
    ease: 'power2.out',
}

const FOOTER_SCROLL_SCRUB_SECONDS = 1
const FOOTER_CONTENT_TIMELINE_OFFSET = '-=0.4'

export function AppFooter() {
    const pathname = usePathname()
    const sectionRef = useRef<HTMLDivElement>(null)
    const boxRef = useRef<HTMLDivElement>(null)
    const contentRef = useRef<HTMLDivElement>(null)

    const { name } = siteConfig

    useGSAP(
        () => {
            const section = sectionRef.current
            const box = boxRef.current
            if (!section || !box) return

            ScrollTrigger.refresh()

            const timeline = gsap.timeline({
                scrollTrigger: {
                    trigger: section,
                    start: 'top bottom',
                    end: 'bottom bottom',
                    scrub: FOOTER_SCROLL_SCRUB_SECONDS,
                },
            })

            timeline.fromTo(
                box,
                { ...COLLAPSED_FOOTER_BOX_STYLE },
                EXPANDED_FOOTER_BOX_VARS
            )

            if (contentRef.current) {
                timeline.fromTo(
                    contentRef.current,
                    FOOTER_CONTENT_HIDDEN_VARS,
                    FOOTER_CONTENT_VISIBLE_VARS,
                    FOOTER_CONTENT_TIMELINE_OFFSET
                )
            }
        },
        { scope: sectionRef, dependencies: [pathname] }
    )

    return (
        <section
            ref={sectionRef}
            data-app-footer
            className="w-full relative h-dvh bg-background"
        >
            <div className="sticky top-0 h-full w-full flex items-start justify-center overflow-hidden">
                <div
                    ref={boxRef}
                    className={`footer-box flex flex-col items-center justify-between relative overflow-hidden ${styles.footerBox}`}
                    style={COLLAPSED_FOOTER_BOX_STYLE}
                >
                    <div
                        ref={contentRef}
                        className="footer-content w-full h-full flex flex-col justify-between items-center opacity-0 px-4 md:px-12 py-8"
                    >
                        <div className="flex flex-col items-center gap-6 py-6 flex-1 justify-center max-w-2xl mx-auto w-full">
                            <div className="relative overflow-hidden size-56 md:size-72 shrink-0">
                                <Image
                                    src={ArtworkImage}
                                    alt="artwork"
                                    fill
                                    className="object-cover dark:invert"
                                />
                            </div>
                            <Typography
                                as="h2"
                                variant="h4"
                                className="font-semibold text-white text-center px-4 leading-tight tracking-tight"
                            >
                                Ready to move forward? Let’s work together.
                            </Typography>
                            <Button asChild variant="editorial" size="pill">
                                <Link href={routes.contact}>
                                    Start a conversation
                                </Link>
                            </Button>
                        </div>

                        <div className="w-full text-center pt-6 text-xs font-normal tracking-[0.04em] text-white/45 border-t border-white/10">
                            © {new Date().getFullYear()} {name}. All rights
                            reserved.
                        </div>
                        <SocialLinks className={styles.socialLinks} />
                    </div>
                </div>
            </div>
        </section>
    )
}

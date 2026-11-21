import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { MOTION_ALLOWED_QUERY } from '@/lib/motion'

if (typeof window !== 'undefined') {
    gsap.registerPlugin(useGSAP, ScrollTrigger)
    ScrollTrigger.config({ ignoreMobileResize: true })
}

const WORK_CARD_SELECTOR = '[data-work-card]'
const WORK_IMAGE_SELECTOR = '[data-work-image]'
const STACK_CARD_HEIGHT_PROPERTY = '--stack-card-height'
const STACK_HEIGHT_EPSILON_PX = 1
const IMAGE_PARALLAX_SHIFT_PERCENT = 3

export function useWorkOverviewAnimation() {
    const sectionRef = useRef<HTMLElement>(null)

    useGSAP(
        () => {
            const section = sectionRef.current
            if (!section) return

            const cards = Array.from(
                section.querySelectorAll<HTMLElement>(WORK_CARD_SELECTOR)
            )
            const cleanupStackHeight = observeStackCardHeight(section, cards)
            const media = gsap.matchMedia()

            media.add(MOTION_ALLOWED_QUERY, () => {
                cards.forEach(attachCardImageParallax)
            })

            return () => {
                cleanupStackHeight()
                media.revert()
            }
        },
        { scope: sectionRef }
    )

    return sectionRef
}

function observeStackCardHeight(
    section: HTMLElement,
    cards: ReadonlyArray<HTMLElement>
): () => void {
    let lastTallestHeight = 0

    const syncTallestCardHeight = () => {
        const tallestHeight = measureTallestCardHeight(cards)
        if (
            Math.abs(tallestHeight - lastTallestHeight) <=
            STACK_HEIGHT_EPSILON_PX
        ) {
            return
        }

        lastTallestHeight = tallestHeight
        section.style.setProperty(
            STACK_CARD_HEIGHT_PROPERTY,
            `${tallestHeight}px`
        )
    }

    const observer = new ResizeObserver(syncTallestCardHeight)
    cards.forEach((card) => observer.observe(card))
    window.addEventListener('resize', syncTallestCardHeight, { passive: true })
    syncTallestCardHeight()

    return () => {
        observer.disconnect()
        window.removeEventListener('resize', syncTallestCardHeight)
        section.style.removeProperty(STACK_CARD_HEIGHT_PROPERTY)
    }
}

function measureTallestCardHeight(cards: ReadonlyArray<HTMLElement>): number {
    return Math.max(0, ...cards.map((card) => card.offsetHeight))
}

function attachCardImageParallax(card: HTMLElement): void {
    const image = card.querySelector<HTMLElement>(WORK_IMAGE_SELECTOR)
    if (!image) return

    gsap.set(image, { yPercent: -IMAGE_PARALLAX_SHIFT_PERCENT, force3D: true })

    gsap.fromTo(
        image,
        { yPercent: -IMAGE_PARALLAX_SHIFT_PERCENT },
        {
            yPercent: IMAGE_PARALLAX_SHIFT_PERCENT,
            force3D: true,
            ease: 'none',
            scrollTrigger: {
                trigger: card,
                start: 'top bottom',
                end: () => `+=${window.innerHeight + card.offsetHeight}`,
                scrub: true,
            },
        }
    )
}

import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

if (typeof window !== 'undefined') {
    gsap.registerPlugin(useGSAP, ScrollTrigger)
}

const VIEWPORT_VERTICAL_PADDING_PX = 48
const SCROLL_TRIGGER_START = 'top 80%'
const SCROLL_TRIGGER_END = 'bottom 20%'

export function useCompletionStepsScroll() {
    const sectionRef = useRef<HTMLElement>(null)
    const viewportRef = useRef<HTMLDivElement>(null)
    const listRef = useRef<HTMLDivElement>(null)

    useGSAP(
        () => {
            const viewport = viewportRef.current
            const list = listRef.current
            if (!viewport || !list) return

            gsap.to(list, {
                y: () => calculateVerticalOverflowOffset(list, viewport),
                ease: 'none',
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: SCROLL_TRIGGER_START,
                    end: SCROLL_TRIGGER_END,
                    scrub: true,
                    invalidateOnRefresh: true,
                },
            })
        },
        { scope: sectionRef }
    )

    return {
        listRef,
        sectionRef,
        viewportRef,
    }
}

function calculateVerticalOverflowOffset(
    list: HTMLElement,
    viewport: HTMLElement
): number {
    const availableHeight = viewport.clientHeight - VIEWPORT_VERTICAL_PADDING_PX
    const overflow = list.scrollHeight - availableHeight
    return overflow > 0 ? -overflow : 0
}

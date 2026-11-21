'use client'

import {
    type MouseEvent,
    type RefObject,
    useCallback,
    useEffect,
    useState,
} from 'react'
import { useLenis } from 'lenis/react'
import { scrollToTarget } from '@/lib/scroll'

const DEFAULT_HEADER_HEIGHT_PX = 96
const MAX_HASH_SCROLL_ATTEMPTS = 20
const PRIMARY_MOUSE_BUTTON = 0
const SECTION_HEADING_SELECTOR = 'h1, h2, h3'

export interface HashNavigationOptions {
    headerRef: RefObject<HTMLElement | null>
    pathname: string
    onNavigate: () => void
}

export function useHashNavigation({
    headerRef,
    pathname,
    onNavigate,
}: HashNavigationOptions) {
    const [currentHash, setCurrentHash] = useState('')
    const lenis = useLenis()

    const scrollToSection = useCallback(
        (hash: string) => {
            const targetId = decodeHashTarget(hash)
            if (!targetId) return false

            const target = document.getElementById(targetId)
            if (!target) return false

            const headerHeight =
                headerRef.current?.offsetHeight ?? DEFAULT_HEADER_HEIGHT_PX

            scrollToTarget(target, {
                lenis,
                offset: -headerHeight,
                onComplete: () => focusSectionHeading(target),
            })

            return true
        },
        [headerRef, lenis]
    )

    useEffect(() => {
        let animationFrame = 0

        const syncHash = () => {
            window.cancelAnimationFrame(animationFrame)
            const hash = window.location.hash
            setCurrentHash(hash)
            if (!lenis || !hash) return

            let attempts = 0
            const scrollWhenReady = () => {
                if (
                    scrollToSection(hash) ||
                    attempts++ >= MAX_HASH_SCROLL_ATTEMPTS
                ) {
                    return
                }
                animationFrame = window.requestAnimationFrame(scrollWhenReady)
            }
            animationFrame = window.requestAnimationFrame(scrollWhenReady)
        }

        syncHash()
        window.addEventListener('hashchange', syncHash)

        return () => {
            window.cancelAnimationFrame(animationFrame)
            window.removeEventListener('hashchange', syncHash)
        }
    }, [pathname, lenis, scrollToSection])

    const handleNavigationClick = (
        event: MouseEvent<HTMLAnchorElement>,
        href: string
    ) => {
        if (!isPlainPrimaryClick(event)) return

        onNavigate()

        const destination = new URL(href, window.location.href)
        if (!isSamePageDestination(destination)) return

        if (!destination.hash) {
            event.preventDefault()
            if (window.location.hash) {
                window.history.pushState(null, '', destination)
            }
            setCurrentHash('')
            scrollToTarget(0, { lenis })
            return
        }

        const targetId = decodeHashTarget(destination.hash)
        if (!targetId || !document.getElementById(targetId)) return

        event.preventDefault()
        if (window.location.hash !== destination.hash) {
            window.history.pushState(null, '', destination)
        }
        setCurrentHash(destination.hash)
        scrollToSection(destination.hash)
    }

    return { currentHash, handleNavigationClick }
}

function decodeHashTarget(hash: string): string | null {
    const encodedId = hash.slice(1)
    if (!encodedId) return null

    try {
        return decodeURIComponent(encodedId)
    } catch (error) {
        console.warn('Ignored malformed navigation hash:', hash, error)
        return null
    }
}

function focusSectionHeading(target: HTMLElement): void {
    target.querySelector<HTMLElement>(SECTION_HEADING_SELECTOR)?.focus({
        preventScroll: true,
    })
}

function isPlainPrimaryClick(event: MouseEvent<HTMLAnchorElement>): boolean {
    return (
        !event.defaultPrevented &&
        event.button === PRIMARY_MOUSE_BUTTON &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.shiftKey &&
        !event.altKey
    )
}

function isSamePageDestination(destination: URL): boolean {
    return (
        destination.origin === window.location.origin &&
        destination.pathname === window.location.pathname
    )
}

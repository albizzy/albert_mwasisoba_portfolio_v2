'use client'

import { type RefObject, useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP)

const LABEL_SHOWN_VARS: gsap.TweenVars = {
    x: 0,
    y: 0,
    opacity: 1,
    duration: 0.4,
    ease: 'power3.out',
}

// Menu label hides upward on the home page and slides right on interior pages.
const HOME_LABEL_HIDDEN_VARS: gsap.TweenVars = {
    x: 0,
    y: -10,
    opacity: 0,
    duration: 0.3,
    ease: 'power3.inOut',
}

const PAGE_LABEL_HIDDEN_VARS: gsap.TweenVars = {
    x: 15,
    y: 0,
    opacity: 0,
    duration: 0.3,
    ease: 'power3.inOut',
}

const MENU_OPEN_LABEL_DURATION_SECONDS = 0.2
const OVERLAY_CLOSED_CLIP_PATH = 'circle(0% at calc(100% - 40px) 40px)'
const OVERLAY_OPEN_CLIP_PATH = 'circle(150% at calc(100% - 40px) 40px)'
const OVERLAY_OPEN_DURATION_SECONDS = 0.6
const OVERLAY_CLOSE_DURATION_SECONDS = 0.4
const ICON_OPEN_ROTATION_DEG = 45
const ICON_CLOSED_ROTATION_DEG = 0
const ICON_OPEN_DURATION_SECONDS = 0.4
const ICON_CLOSE_DURATION_SECONDS = 0.3

export interface HeaderMenuAnimationOptions {
    containerRef: RefObject<HTMLDivElement | null>
    menuRef: RefObject<HTMLSpanElement | null>
    iconRef: RefObject<HTMLButtonElement | null>
    overlayRef: RefObject<HTMLDivElement | null>
    isOpen: boolean
    isHome: boolean
    isScrolled: boolean
    shouldRevealLabelOnHover: boolean
}

export function useHeaderMenuAnimation({
    containerRef,
    menuRef,
    iconRef,
    overlayRef,
    isOpen,
    isHome,
    isScrolled,
    shouldRevealLabelOnHover,
}: HeaderMenuAnimationOptions) {
    const isFirstRenderRef = useRef(true)
    const { contextSafe } = useGSAP({ scope: containerRef })

    const hiddenLabelVars = isHome
        ? HOME_LABEL_HIDDEN_VARS
        : PAGE_LABEL_HIDDEN_VARS

    useGSAP(
        () => {
            if (isFirstRenderRef.current) {
                isFirstRenderRef.current = false
                return
            }

            const elements = {
                menuElement: menuRef.current,
                overlayElement: overlayRef.current,
                iconElement: iconRef.current,
            }

            if (isOpen) {
                animateMenuOpen({ ...elements, hiddenLabelVars })
                return
            }

            const restingLabelVars = shouldRevealLabelOnHover
                ? hiddenLabelVars
                : LABEL_SHOWN_VARS

            animateMenuClose({ ...elements, restingLabelVars })
        },
        { dependencies: [isOpen, isHome, isScrolled], scope: containerRef }
    )

    const handleMenuMouseEnter = () => {
        contextSafe(() => {
            if (isOpen || !shouldRevealLabelOnHover) return
            gsap.to(menuRef.current, { ...LABEL_SHOWN_VARS })
        })()
    }

    const handleMenuMouseLeave = () => {
        contextSafe(() => {
            if (isOpen || !shouldRevealLabelOnHover) return
            gsap.to(menuRef.current, { ...hiddenLabelVars })
        })()
    }

    return { handleMenuMouseEnter, handleMenuMouseLeave }
}

interface MenuAnimationElements {
    menuElement: HTMLSpanElement | null
    overlayElement: HTMLDivElement | null
    iconElement: HTMLButtonElement | null
}

interface MenuOpenAnimationOptions extends MenuAnimationElements {
    hiddenLabelVars: gsap.TweenVars
}

function animateMenuOpen({
    menuElement,
    overlayElement,
    iconElement,
    hiddenLabelVars,
}: MenuOpenAnimationOptions): void {
    gsap.to(menuElement, {
        ...hiddenLabelVars,
        duration: MENU_OPEN_LABEL_DURATION_SECONDS,
    })

    gsap.set(overlayElement, { display: 'flex' })
    gsap.fromTo(
        overlayElement,
        {
            clipPath: OVERLAY_CLOSED_CLIP_PATH,
            opacity: 0,
        },
        {
            clipPath: OVERLAY_OPEN_CLIP_PATH,
            opacity: 1,
            duration: OVERLAY_OPEN_DURATION_SECONDS,
            ease: 'power4.out',
        }
    )

    gsap.to(iconElement, {
        rotate: ICON_OPEN_ROTATION_DEG,
        duration: ICON_OPEN_DURATION_SECONDS,
        ease: 'power3.out',
    })
}

interface MenuCloseAnimationOptions extends MenuAnimationElements {
    restingLabelVars: gsap.TweenVars
}

function animateMenuClose({
    menuElement,
    overlayElement,
    iconElement,
    restingLabelVars,
}: MenuCloseAnimationOptions): void {
    gsap.to(menuElement, { ...restingLabelVars })

    gsap.to(overlayElement, {
        clipPath: OVERLAY_CLOSED_CLIP_PATH,
        opacity: 0,
        duration: OVERLAY_CLOSE_DURATION_SECONDS,
        ease: 'power3.inOut',
        onComplete: () => {
            gsap.set(overlayElement, { display: 'none' })
        },
    })

    gsap.to(iconElement, {
        rotate: ICON_CLOSED_ROTATION_DEG,
        duration: ICON_CLOSE_DURATION_SECONDS,
        ease: 'power3.inOut',
    })
}

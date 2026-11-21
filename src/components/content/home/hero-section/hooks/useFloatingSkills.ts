'use client'

import { type RefObject, useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { MOTION_ALLOWED_QUERY } from '@/lib/motion'

gsap.registerPlugin(useGSAP)

const SKILL_BUBBLE_SELECTOR = '[data-skill-bubble]'
const SKILL_FLOAT_SELECTOR = '[data-skill-float]'
const DESKTOP_MOTION_QUERY = `(min-width: 768px) and ${MOTION_ALLOWED_QUERY}`
const MOBILE_MOTION_QUERY = `(max-width: 767px) and ${MOTION_ALLOWED_QUERY}`
const FINE_HOVER_QUERY = '(hover: hover) and (pointer: fine)'

const DESKTOP_AMPLITUDE_SCALE = 1
const MOBILE_AMPLITUDE_SCALE = 0.45

const INTRO_FROM_VARS: gsap.TweenVars = {
    autoAlpha: 0,
    scale: 0.82,
    y: 16,
}

const INTRO_TO_VARS: gsap.TweenVars = {
    autoAlpha: 1,
    scale: 1,
    y: 0,
    duration: 0.65,
    stagger: 0.09,
    ease: 'back.out(2)',
    clearProps: 'scale',
}

const DEFAULT_SKILL_MOTION: Omit<FloatingSkillMotion, 'delay'> = {
    floatX: 4,
    floatY: -8,
    floatRotate: 2,
    duration: 3,
    parallaxDepth: 16,
}

const FALLBACK_DELAY_STEP_SECONDS = 0.2

const PARALLAX_QUICK_TO_VARS: gsap.TweenVars = {
    duration: 0.65,
    ease: 'power3.out',
}

const VIEWPORT_CENTER_RATIO = 0.5
const EVEN_PARALLAX_DIRECTION = 1
const ODD_PARALLAX_DIRECTION = -0.85

export interface FloatingSkillMotion {
    floatX: number
    floatY: number
    floatRotate: number
    duration: number
    delay: number
    parallaxDepth: number
}

export function useFloatingSkills(
    sectionRef: RefObject<HTMLElement | null>,
    motions: ReadonlyArray<FloatingSkillMotion>
) {
    const inViewRef = useRef(true)

    useGSAP(
        () => {
            const section = sectionRef.current
            if (!section) return

            const media = gsap.matchMedia()

            media.add(
                {
                    isDesktop: DESKTOP_MOTION_QUERY,
                    isMobile: MOBILE_MOTION_QUERY,
                },
                (context) => {
                    const isMobile = Boolean(context.conditions?.isMobile)
                    const bubbles = Array.from(
                        section.querySelectorAll<HTMLElement>(
                            SKILL_BUBBLE_SELECTOR
                        )
                    )
                    const floaters = Array.from(
                        section.querySelectorAll<HTMLElement>(
                            SKILL_FLOAT_SELECTOR
                        )
                    )

                    if (!bubbles.length || !floaters.length) return

                    const amplitudeScale = isMobile
                        ? MOBILE_AMPLITUDE_SCALE
                        : DESKTOP_AMPLITUDE_SCALE
                    const introTween = createIntroTween(bubbles)
                    const floatTweens = createFloatTweens({
                        floaters,
                        motions,
                        amplitudeScale,
                    })
                    const cleanupPlayback = observeFloatingPlayback({
                        section,
                        floatTweens,
                        inViewRef,
                    })

                    const canUseDesktopParallax =
                        !isMobile && window.matchMedia(FINE_HOVER_QUERY).matches
                    const cleanupPointer = canUseDesktopParallax
                        ? attachPointerParallax({
                              section,
                              bubbles,
                              motions,
                              inViewRef,
                          })
                        : undefined

                    return () => {
                        introTween.kill()
                        floatTweens.forEach((tween) => tween.kill())
                        cleanupPlayback()
                        cleanupPointer?.()
                    }
                }
            )

            return () => media.revert()
        },
        { scope: sectionRef }
    )
}

function createIntroTween(
    bubbles: ReadonlyArray<HTMLElement>
): gsap.core.Tween {
    return gsap.fromTo(bubbles, INTRO_FROM_VARS, INTRO_TO_VARS)
}

interface FloatTweenOptions {
    floaters: ReadonlyArray<HTMLElement>
    motions: ReadonlyArray<FloatingSkillMotion>
    amplitudeScale: number
}

function createFloatTweens({
    floaters,
    motions,
    amplitudeScale,
}: FloatTweenOptions): gsap.core.Tween[] {
    return floaters.map((floater, index) => {
        const motion = resolveSkillMotion(motions, index)

        return gsap.to(floater, {
            x: motion.floatX * amplitudeScale,
            y: motion.floatY * amplitudeScale,
            rotation: motion.floatRotate * amplitudeScale,
            duration: motion.duration,
            delay: motion.delay,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
        })
    })
}

function resolveSkillMotion(
    motions: ReadonlyArray<FloatingSkillMotion>,
    index: number
): FloatingSkillMotion {
    return (
        motions[index] ?? {
            ...DEFAULT_SKILL_MOTION,
            delay: index * FALLBACK_DELAY_STEP_SECONDS,
        }
    )
}

interface PlaybackObserverOptions {
    section: HTMLElement
    floatTweens: ReadonlyArray<gsap.core.Tween>
    inViewRef: RefObject<boolean>
}

function observeFloatingPlayback({
    section,
    floatTweens,
    inViewRef,
}: PlaybackObserverOptions): () => void {
    const syncPlayback = () => {
        const shouldPause = !inViewRef.current || document.hidden
        floatTweens.forEach((tween) => tween.paused(shouldPause))
    }

    const observer = new IntersectionObserver(([entry]) => {
        inViewRef.current = entry.isIntersecting
        syncPlayback()
    })
    observer.observe(section)
    document.addEventListener('visibilitychange', syncPlayback)

    return () => {
        observer.disconnect()
        document.removeEventListener('visibilitychange', syncPlayback)
    }
}

interface PointerParallaxOptions {
    section: HTMLElement
    bubbles: ReadonlyArray<HTMLElement>
    motions: ReadonlyArray<FloatingSkillMotion>
    inViewRef: RefObject<boolean>
}

function attachPointerParallax({
    section,
    bubbles,
    motions,
    inViewRef,
}: PointerParallaxOptions): () => void {
    const xSetters = bubbles.map((bubble) =>
        gsap.quickTo(bubble, 'x', PARALLAX_QUICK_TO_VARS)
    )
    const ySetters = bubbles.map((bubble) =>
        gsap.quickTo(bubble, 'y', PARALLAX_QUICK_TO_VARS)
    )

    const handlePointerMove = (event: PointerEvent) => {
        if (!inViewRef.current) return

        const rect = section.getBoundingClientRect()
        const normalizedX =
            (event.clientX - rect.left) / rect.width - VIEWPORT_CENTER_RATIO
        const normalizedY =
            (event.clientY - rect.top) / rect.height - VIEWPORT_CENTER_RATIO

        bubbles.forEach((_, index) => {
            const depth =
                motions[index]?.parallaxDepth ??
                DEFAULT_SKILL_MOTION.parallaxDepth
            const direction =
                index % 2 === 0
                    ? EVEN_PARALLAX_DIRECTION
                    : ODD_PARALLAX_DIRECTION

            xSetters[index](normalizedX * depth * direction)
            ySetters[index](normalizedY * depth * direction)
        })
    }

    const handlePointerLeave = () => {
        bubbles.forEach((_, index) => {
            xSetters[index](0)
            ySetters[index](0)
        })
    }

    section.addEventListener('pointermove', handlePointerMove, {
        passive: true,
    })
    section.addEventListener('pointerleave', handlePointerLeave, {
        passive: true,
    })

    return () => {
        section.removeEventListener('pointermove', handlePointerMove)
        section.removeEventListener('pointerleave', handlePointerLeave)
    }
}

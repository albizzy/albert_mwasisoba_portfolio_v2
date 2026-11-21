'use client'

import { type RefObject, useEffect } from 'react'
import gsap from 'gsap'
import { REDUCED_MOTION_QUERY } from '@/lib/motion'
import {
    DEFAULT_CURSOR_TARGET,
    DEFAULT_CURSOR_TONE,
    resolveCursorTarget,
    type CursorTarget,
} from './custom-cursor.rules'

export { DEFAULT_CURSOR_TONE }

const ACTIVE_CLASS = 'custom-cursor-active'
const SUPPORT_QUERY = '(any-pointer: fine) and (forced-colors: none)'
const LABEL_TRAIL_TWEEN_VARS: gsap.TweenVars = {
    duration: 0.35,
    ease: 'power3.out',
}

interface CursorPoint {
    x: number
    y: number
}

export interface CustomCursorRefs {
    rootRef: RefObject<HTMLDivElement | null>
    arrowRef: RefObject<HTMLDivElement | null>
    labelTrackRef: RefObject<HTMLDivElement | null>
    labelTextRef: RefObject<HTMLSpanElement | null>
}

interface CursorElements {
    root: HTMLDivElement
    arrow: HTMLDivElement
    labelTrack: HTMLDivElement
    labelText: HTMLSpanElement
}

export function useCustomCursor({
    rootRef,
    arrowRef,
    labelTrackRef,
    labelTextRef,
}: CustomCursorRefs) {
    useEffect(() => {
        const elements = resolveCursorElements({
            rootRef,
            arrowRef,
            labelTrackRef,
            labelTextRef,
        })
        if (!elements) return

        const supportQuery = window.matchMedia(SUPPORT_QUERY)
        const reducedMotionQuery = window.matchMedia(REDUCED_MOTION_QUERY)
        const controller = createCursorController(elements, reducedMotionQuery)

        const syncSupport = () => {
            if (supportQuery.matches) {
                controller.startListening()
            } else {
                controller.stopListening()
            }
        }

        syncSupport()
        supportQuery.addEventListener('change', syncSupport)

        return () => {
            supportQuery.removeEventListener('change', syncSupport)
            controller.dispose()
        }
    }, [rootRef, arrowRef, labelTrackRef, labelTextRef])
}

function resolveCursorElements(refs: CustomCursorRefs): CursorElements | null {
    const root = refs.rootRef.current
    const arrow = refs.arrowRef.current
    const labelTrack = refs.labelTrackRef.current
    const labelText = refs.labelTextRef.current

    if (!root || !arrow || !labelTrack || !labelText) return null

    return { root, arrow, labelTrack, labelText }
}

function createCursorController(
    elements: CursorElements,
    reducedMotionQuery: MediaQueryList
) {
    const { root, arrow, labelTrack, labelText } = elements
    const html = document.documentElement

    // The arrow tracks the pointer 1:1; only the label trails behind.
    const setArrowX = gsap.quickSetter(arrow, 'x', 'px')
    const setArrowY = gsap.quickSetter(arrow, 'y', 'px')
    const moveLabelX = gsap.quickTo(labelTrack, 'x', LABEL_TRAIL_TWEEN_VARS)
    const moveLabelY = gsap.quickTo(labelTrack, 'y', LABEL_TRAIL_TWEEN_VARS)

    let isListening = false
    let isActive = false
    let isVisible = false
    let pointerPosition: CursorPoint = { x: 0, y: 0 }
    let lastTarget: EventTarget | null = null
    let scrollFrame = 0
    let currentTarget: CursorTarget = DEFAULT_CURSOR_TARGET

    const applyTarget = (nextTarget: CursorTarget) => {
        if (nextTarget.state !== currentTarget.state) {
            root.dataset.state = nextTarget.state
        }
        if (nextTarget.tone !== currentTarget.tone) {
            root.dataset.tone = nextTarget.tone
        }
        if (nextTarget.label !== currentTarget.label) {
            labelText.textContent = nextTarget.label
            root.dataset.hasLabel = String(Boolean(nextTarget.label))
        }
        currentTarget = nextTarget
    }

    const syncTargetFromElement = (element: Element | null) => {
        if (element === lastTarget) return
        lastTarget = element
        applyTarget(resolveCursorTarget(element))
    }

    const showCursor = () => {
        if (isVisible) return
        isVisible = true
        root.dataset.visible = 'true'
    }

    const hideCursor = () => {
        if (!isVisible) return
        isVisible = false
        root.dataset.visible = 'false'
        root.dataset.pressed = 'false'
    }

    const activateCursor = () => {
        if (isActive) return
        isActive = true
        html.classList.add(ACTIVE_CLASS)
    }

    const deactivateCursor = () => {
        if (!isActive) return
        isActive = false
        hideCursor()
        html.classList.remove(ACTIVE_CLASS)
    }

    const snapCursorTo = ({ x, y }: CursorPoint) => {
        setArrowX(x)
        setArrowY(y)
        // Passing a start value equal to the end value snaps instantly.
        moveLabelX(x, x)
        moveLabelY(y, y)
    }

    const moveCursorTo = ({ x, y }: CursorPoint) => {
        if (reducedMotionQuery.matches) {
            snapCursorTo({ x, y })
            return
        }

        setArrowX(x)
        setArrowY(y)
        moveLabelX(x)
        moveLabelY(y)
    }

    const handlePointerMove = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') {
            deactivateCursor()
            return
        }

        activateCursor()
        pointerPosition = { x: event.clientX, y: event.clientY }

        if (isVisible) {
            moveCursorTo(pointerPosition)
        } else {
            snapCursorTo(pointerPosition)
            showCursor()
        }

        syncTargetFromElement(event.target as Element)
    }

    const handlePointerDown = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') {
            deactivateCursor()
            return
        }
        root.dataset.pressed = 'true'
    }

    const handlePointerUp = () => {
        root.dataset.pressed = 'false'
    }

    const handleScroll = () => {
        if (!isVisible || scrollFrame) return

        scrollFrame = requestAnimationFrame(() => {
            scrollFrame = 0
            const element = document.elementFromPoint(
                pointerPosition.x,
                pointerPosition.y
            )
            syncTargetFromElement(element)
        })
    }

    const startListening = () => {
        if (isListening) return
        isListening = true
        window.addEventListener('pointermove', handlePointerMove, {
            passive: true,
        })
        window.addEventListener('pointerdown', handlePointerDown, {
            passive: true,
        })
        window.addEventListener('pointerup', handlePointerUp, { passive: true })
        window.addEventListener('scroll', handleScroll, { passive: true })
        window.addEventListener('blur', hideCursor)
        html.addEventListener('mouseleave', hideCursor)
    }

    const stopListening = () => {
        if (!isListening) return
        isListening = false
        window.removeEventListener('pointermove', handlePointerMove)
        window.removeEventListener('pointerdown', handlePointerDown)
        window.removeEventListener('pointerup', handlePointerUp)
        window.removeEventListener('scroll', handleScroll)
        window.removeEventListener('blur', hideCursor)
        html.removeEventListener('mouseleave', hideCursor)
        cancelAnimationFrame(scrollFrame)
        scrollFrame = 0
        deactivateCursor()
    }

    const dispose = () => {
        stopListening()
        gsap.killTweensOf(labelTrack)
    }

    return { startListening, stopListening, dispose }
}

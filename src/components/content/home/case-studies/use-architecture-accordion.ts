'use client'

import { useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { prefersReducedMotion } from '@/lib/motion'

gsap.registerPlugin(useGSAP)

export const INITIAL_ACTIVE_INDEX = 0

const TOGGLE_CLOSED_ROTATION_DEG = 0
const TOGGLE_OPEN_ROTATION_DEG = 45
const BODY_ENTER_OFFSET_Y = 8
const TOGGLE_DURATION_SECONDS = 0.25
const BODY_REVEAL_OFFSET_SECONDS = 0.08

const PANEL_CLOSE_VARS: gsap.TweenVars = {
    height: 0,
    duration: 0.3,
    ease: 'power2.inOut',
}

const PANEL_OPEN_VARS: gsap.TweenVars = {
    height: 'auto',
    duration: 0.36,
    ease: 'power2.inOut',
}

const BODY_REVEAL_VARS: gsap.TweenVars = {
    autoAlpha: 1,
    y: 0,
    duration: 0.26,
}

interface AccordionRefs {
    panels: (HTMLDivElement | null)[]
    bodies: (HTMLDivElement | null)[]
    toggles: (SVGSVGElement | null)[]
}

interface AccordionTransitionTargets {
    previousPanel: HTMLDivElement
    nextPanel: HTMLDivElement
    nextBody: HTMLDivElement
    previousToggle: SVGSVGElement
    nextToggle: SVGSVGElement
}

interface TransitionIndexOptions {
    refs: AccordionRefs
    previousIndex: number
    nextIndex: number
}

export function useArchitectureAccordion() {
    const rootRef = useRef<HTMLDivElement>(null)
    const panelsRef = useRef<(HTMLDivElement | null)[]>([])
    const bodiesRef = useRef<(HTMLDivElement | null)[]>([])
    const togglesRef = useRef<(SVGSVGElement | null)[]>([])
    const timelineRef = useRef<gsap.core.Timeline | null>(null)
    const activeRef = useRef(INITIAL_ACTIVE_INDEX)
    const [activeIndex, setActiveIndex] = useState(INITIAL_ACTIVE_INDEX)
    const { contextSafe } = useGSAP({ scope: rootRef })

    const selectNote = (nextIndex: number) => {
        const previousIndex = activeRef.current
        if (nextIndex === previousIndex) return

        const refs: AccordionRefs = {
            panels: panelsRef.current,
            bodies: bodiesRef.current,
            toggles: togglesRef.current,
        }
        const targets = resolveTransitionTargets({
            refs,
            previousIndex,
            nextIndex,
        })
        if (!targets) return

        timelineRef.current?.kill()
        killActiveTweens(refs)
        resetInactivePanels({ refs, previousIndex, nextIndex })

        activeRef.current = nextIndex
        setActiveIndex(nextIndex)

        if (prefersReducedMotion()) {
            applyInstantTransition(targets)
            return
        }

        timelineRef.current = createTransitionTimeline(targets)
    }

    const handleNoteSelect = (index: number) => {
        contextSafe(() => selectNote(index))()
    }

    const setPanelRef = (index: number, element: HTMLDivElement | null) => {
        panelsRef.current[index] = element
    }

    const setBodyRef = (index: number, element: HTMLDivElement | null) => {
        bodiesRef.current[index] = element
    }

    const setToggleRef = (index: number, element: SVGSVGElement | null) => {
        togglesRef.current[index] = element
    }

    return {
        rootRef,
        activeIndex,
        handleNoteSelect,
        setPanelRef,
        setBodyRef,
        setToggleRef,
    }
}

function resolveTransitionTargets({
    refs,
    previousIndex,
    nextIndex,
}: TransitionIndexOptions): AccordionTransitionTargets | null {
    const previousPanel = refs.panels[previousIndex]
    const nextPanel = refs.panels[nextIndex]
    const nextBody = refs.bodies[nextIndex]
    const previousToggle = refs.toggles[previousIndex]
    const nextToggle = refs.toggles[nextIndex]

    if (
        !previousPanel ||
        !nextPanel ||
        !nextBody ||
        !previousToggle ||
        !nextToggle
    ) {
        return null
    }

    return {
        previousPanel,
        nextPanel,
        nextBody,
        previousToggle,
        nextToggle,
    }
}

function killActiveTweens(refs: AccordionRefs): void {
    const elements = [...refs.panels, ...refs.bodies, ...refs.toggles].filter(
        (element): element is HTMLDivElement | SVGSVGElement => element !== null
    )
    gsap.killTweensOf(elements)
}

function resetInactivePanels({
    refs,
    previousIndex,
    nextIndex,
}: TransitionIndexOptions): void {
    refs.panels.forEach((panel, index) => {
        if (!panel || index === previousIndex || index === nextIndex) return

        gsap.set(panel, { height: 0 })
        const toggle = refs.toggles[index]
        if (toggle) {
            gsap.set(toggle, { rotation: TOGGLE_CLOSED_ROTATION_DEG })
        }
    })
}

function applyInstantTransition(targets: AccordionTransitionTargets): void {
    gsap.set(targets.previousPanel, { height: 0 })
    gsap.set(targets.nextPanel, { height: 'auto' })
    gsap.set(targets.previousToggle, { rotation: TOGGLE_CLOSED_ROTATION_DEG })
    gsap.set(targets.nextToggle, { rotation: TOGGLE_OPEN_ROTATION_DEG })
    gsap.set(targets.nextBody, { clearProps: 'opacity,visibility,transform' })
}

function createTransitionTimeline(
    targets: AccordionTransitionTargets
): gsap.core.Timeline {
    const previousHeight = targets.previousPanel.getBoundingClientRect().height
    const nextHeight = targets.nextPanel.getBoundingClientRect().height

    gsap.set(targets.previousPanel, { height: previousHeight })
    gsap.set(targets.nextPanel, { height: nextHeight })
    gsap.set(targets.previousToggle, { rotation: TOGGLE_OPEN_ROTATION_DEG })
    gsap.set(targets.nextToggle, { rotation: TOGGLE_CLOSED_ROTATION_DEG })
    gsap.set(targets.nextBody, { autoAlpha: 0, y: BODY_ENTER_OFFSET_Y })

    return gsap
        .timeline()
        .to(targets.previousPanel, PANEL_CLOSE_VARS, 0)
        .to(targets.nextPanel, PANEL_OPEN_VARS, 0)
        .to(
            targets.previousToggle,
            {
                rotation: TOGGLE_CLOSED_ROTATION_DEG,
                duration: TOGGLE_DURATION_SECONDS,
            },
            0
        )
        .to(
            targets.nextToggle,
            {
                rotation: TOGGLE_OPEN_ROTATION_DEG,
                duration: TOGGLE_DURATION_SECONDS,
            },
            0
        )
        .to(targets.nextBody, BODY_REVEAL_VARS, BODY_REVEAL_OFFSET_SECONDS)
}

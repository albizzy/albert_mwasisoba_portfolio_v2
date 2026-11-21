import { useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'

if (typeof window !== 'undefined') {
    gsap.registerPlugin(useGSAP)
}

const CHAT_SELECTORS = {
    all: '.chat-subtitle, .problem-item, .solution-bubble, .chat-footer',
    footer: '.chat-footer',
    problem: (index: number) => `.problem-item-${index}`,
    otherProblems: (index: number) =>
        `.problem-item:not(.problem-item-${index})`,
    solutions: '.solution-bubble',
    subtitle: '.chat-subtitle',
} as const

const SELECTED_BUBBLE_MAX_WIDTH = '85%'
const PROBLEM_RESIZE_DURATION_SECONDS = 0.5
const SOLUTION_REVEAL_OFFSET = '+=1'
const FOOTER_REVEAL_OFFSET = '+=0.4'

const HIDE_ELEMENTS_VARS: gsap.TweenVars = {
    opacity: 0,
    height: 0,
    paddingTop: 0,
    paddingBottom: 0,
    marginTop: 0,
    marginBottom: 0,
    gap: 0,
    duration: 0,
    ease: 'power3.out',
    display: 'none',
}

const SOLUTION_REVEAL_VARS: gsap.TweenVars = {
    opacity: 1,
    y: 0,
    display: 'block',
    duration: 0.6,
    ease: 'power3.out',
}

const FOOTER_REVEAL_VARS: gsap.TweenVars = {
    opacity: 1,
    y: 0,
    display: 'flex',
    duration: 0.6,
    ease: 'power3.out',
}

export function useProblemSolutionChat() {
    const containerRef = useRef<HTMLDivElement>(null)
    const timelineRef = useRef<gsap.core.Timeline | null>(null)
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
    const [isTransitioning, setIsTransitioning] = useState(false)

    useGSAP(
        () => {
            const container = containerRef.current
            if (!container) return

            if (selectedIndex === null) {
                resetChatElements(container)
                setIsTransitioning(false)
                return
            }

            setIsTransitioning(true)
            timelineRef.current = playSelectionTimeline({
                container,
                selectedIndex,
                onComplete: () => setIsTransitioning(false),
            })
        },
        {
            dependencies: [selectedIndex],
            scope: containerRef,
        }
    )

    const selectProblem = (index: number) => {
        if (isTransitioning || selectedIndex !== null) return
        setSelectedIndex(index)
    }

    const resetChat = () => {
        timelineRef.current?.kill()
        timelineRef.current = null
        setSelectedIndex(null)
        setIsTransitioning(false)
    }

    return {
        containerRef,
        resetChat,
        selectProblem,
        selectedIndex,
    }
}

function resetChatElements(container: HTMLElement): void {
    const animatedElements = container.querySelectorAll<HTMLElement>(
        CHAT_SELECTORS.all
    )

    gsap.killTweensOf(animatedElements)
    gsap.set(animatedElements, { clearProps: 'all' })
    gsap.killTweensOf(container)
    gsap.set(container, { clearProps: 'height' })
}

interface SelectionTimelineOptions {
    container: HTMLElement
    selectedIndex: number
    onComplete: () => void
}

function playSelectionTimeline({
    container,
    selectedIndex,
    onComplete,
}: SelectionTimelineOptions): gsap.core.Timeline {
    gsap.set(container, {
        height: container.getBoundingClientRect().height,
    })

    const { elementsToHide, selectedProblem, solutions, footer } =
        queryChatElements(container, selectedIndex)
    const timeline = gsap.timeline({ onComplete })

    timeline.to(elementsToHide, HIDE_ELEMENTS_VARS)

    if (selectedProblem) {
        animateSelectedProblem(timeline, selectedProblem)
    }

    solutions.forEach((solution) => {
        timeline.to(solution, SOLUTION_REVEAL_VARS, SOLUTION_REVEAL_OFFSET)
    })

    if (footer) {
        timeline.to(footer, FOOTER_REVEAL_VARS, FOOTER_REVEAL_OFFSET)
    }

    return timeline
}

function queryChatElements(container: HTMLElement, selectedIndex: number) {
    const subtitle = container.querySelector<HTMLElement>(
        CHAT_SELECTORS.subtitle
    )
    const otherProblems = Array.from(
        container.querySelectorAll<HTMLElement>(
            CHAT_SELECTORS.otherProblems(selectedIndex)
        )
    )
    const selectedProblem = container.querySelector<HTMLElement>(
        CHAT_SELECTORS.problem(selectedIndex)
    )
    const solutions = container.querySelectorAll<HTMLElement>(
        CHAT_SELECTORS.solutions
    )
    const footer = container.querySelector<HTMLElement>(CHAT_SELECTORS.footer)
    const elementsToHide = [...(subtitle ? [subtitle] : []), ...otherProblems]

    return { elementsToHide, selectedProblem, solutions, footer }
}

function animateSelectedProblem(
    timeline: gsap.core.Timeline,
    selectedProblem: HTMLElement
): void {
    const startWidth = selectedProblem.getBoundingClientRect().width
    const endWidth = measureFitContentWidth(selectedProblem)

    gsap.set(selectedProblem, {
        alignSelf: 'flex-start',
        maxWidth: SELECTED_BUBBLE_MAX_WIDTH,
        width: startWidth,
    })

    timeline.to(
        selectedProblem,
        {
            width: endWidth,
            duration: PROBLEM_RESIZE_DURATION_SECONDS,
            ease: 'power3.out',
            onComplete: () => {
                gsap.set(selectedProblem, { width: 'fit-content' })
            },
        },
        '<'
    )
}

function measureFitContentWidth(element: HTMLElement): number {
    const originalStyle = element.style.cssText

    try {
        gsap.set(element, {
            alignSelf: 'flex-start',
            maxWidth: SELECTED_BUBBLE_MAX_WIDTH,
            width: 'fit-content',
        })
        return element.getBoundingClientRect().width
    } finally {
        element.style.cssText = originalStyle
    }
}

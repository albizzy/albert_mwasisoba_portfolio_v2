import gsap from 'gsap'

const WORD_STACK_SELECTOR = '[data-word-stack]'
const ROTATING_WORD_SELECTOR = '[data-rotating-word]'
const CHARACTER_SELECTOR = '[data-character]'

const STACK_WIDTH_TWEEN_VARS: gsap.TweenVars = {
    duration: 0.5,
    ease: 'power3.out',
}

const CHARACTER_ENTER_FROM_VARS: gsap.TweenVars = {
    yPercent: 25,
    opacity: 0,
}

const CHARACTER_ENTER_TO_VARS: gsap.TweenVars = {
    yPercent: 0,
    opacity: 1,
    stagger: { each: 0.025, from: 'start' },
    ease: 'back.out(2.5)',
    duration: 0.4,
}

const CHARACTER_EXIT_VARS: gsap.TweenVars = {
    yPercent: 25,
    opacity: 0,
    stagger: 0.01,
    ease: 'back.in(1.5)',
    duration: 0.3,
}

export interface WordLanes {
    stacks: HTMLElement[]
    lanes: HTMLElement[][]
}

export interface SyncStackWidthsOptions extends WordLanes {
    activeIndex: number
}

export interface BuildRotationTimelineOptions extends WordLanes {
    itemCount: number
    holdDuration: number
    onItemActivate: (index: number) => void
}

interface AppendItemSequenceOptions extends WordLanes {
    timeline: gsap.core.Timeline
    index: number
    holdDuration: number
    onItemActivate: (index: number) => void
}

export function queryWordLanes(container: HTMLElement): WordLanes {
    const stacks = Array.from(
        container.querySelectorAll<HTMLElement>(WORD_STACK_SELECTOR)
    )
    const lanes = stacks.map((stack) =>
        Array.from(stack.querySelectorAll<HTMLElement>(ROTATING_WORD_SELECTOR))
    )

    return { stacks, lanes }
}

export function syncStackWidths({
    stacks,
    lanes,
    activeIndex,
}: SyncStackWidthsOptions): void {
    stacks.forEach((stack, laneIndex) => {
        const word = lanes[laneIndex]?.[activeIndex]
        if (word) {
            gsap.set(stack, { width: word.offsetWidth })
        }
    })
}

export function buildRotationTimeline({
    itemCount,
    stacks,
    lanes,
    holdDuration,
    onItemActivate,
}: BuildRotationTimelineOptions): gsap.core.Timeline {
    const timeline = gsap.timeline({
        repeat: -1,
        repeatRefresh: true,
        paused: true,
    })

    for (let index = 0; index < itemCount; index += 1) {
        appendItemSequence({
            timeline,
            index,
            stacks,
            lanes,
            holdDuration,
            onItemActivate,
        })
    }

    return timeline
}

export function resetLaneStyles(
    stacks: HTMLElement[],
    lanes: HTMLElement[][]
): void {
    stacks.forEach((stack) => stack.style.removeProperty('width'))
    lanes.flat().forEach((word) => {
        word.removeAttribute('style')
        word.querySelectorAll(CHARACTER_SELECTOR).forEach((character) =>
            character.removeAttribute('style')
        )
    })
}

function appendItemSequence({
    timeline,
    index,
    stacks,
    lanes,
    holdDuration,
    onItemActivate,
}: AppendItemSequenceOptions): void {
    const words = lanes.map((lane) => lane[index])
    const characters = words.flatMap((word) =>
        Array.from(word.querySelectorAll(CHARACTER_SELECTOR))
    )
    const label = `item-${index}`

    timeline
        .addLabel(label)
        .call(() => onItemActivate(index), [], label)
        .set(words, { autoAlpha: 1 }, label)

    stacks.forEach((stack, laneIndex) => {
        timeline.to(
            stack,
            {
                ...STACK_WIDTH_TWEEN_VARS,
                width: () => lanes[laneIndex][index].offsetWidth,
            },
            label
        )
    })

    timeline
        .fromTo(
            characters,
            CHARACTER_ENTER_FROM_VARS,
            CHARACTER_ENTER_TO_VARS,
            label
        )
        .to({}, { duration: holdDuration })
        .to(characters, CHARACTER_EXIT_VARS)
        .set(words, { autoAlpha: 0 })
}

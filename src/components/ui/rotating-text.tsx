'use client'

import { type ReactNode, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { cn } from '@/lib/utils'
import { AnimatedCharacters } from './animated-characters'
import {
    MIN_ROTATING_ITEMS,
    useRotatingTextTimeline,
} from './use-rotating-text-timeline'
import styles from './rotating-text.module.css'

const DEFAULT_HOLD_DURATION_SECONDS = 3

export interface RotatingTextItem {
    text: string
    companion?: string
}

interface RotatingTextProps {
    items: readonly RotatingTextItem[]
    className?: string
    textClassName?: string
    companionClassName?: string
    controlClassName?: string
    reducedClassName?: string
    decoration?: ReactNode
    accessibleText?: string
    reducedText?: string
    controlLabel?: string
    holdDuration?: number
    onActiveChange?: (index: number) => void
}

export function RotatingText({
    items,
    className,
    textClassName,
    companionClassName,
    controlClassName,
    reducedClassName,
    decoration,
    accessibleText,
    reducedText,
    controlLabel = 'text',
    holdDuration = DEFAULT_HOLD_DURATION_SECONDS,
    onActiveChange,
}: RotatingTextProps) {
    const containerRef = useRef<HTMLSpanElement>(null)
    const [isPaused, setIsPaused] = useState(false)

    useRotatingTextTimeline({
        containerRef,
        items,
        holdDuration,
        isPaused,
        onActiveChange,
    })

    if (!items.length) return null

    const primaryWords = items.map((item) => item.text)
    const hasCompanions = items.some((item) => Boolean(item.companion))
    const companionWords = items.map((item) => item.companion ?? '')

    return (
        <span
            ref={containerRef}
            className={cn(
                styles.root,
                reducedText && styles.hasReduced,
                className
            )}
        >
            <span className="sr-only">
                {accessibleText ?? buildAccessibleFallbackText(items)}
            </span>
            <span
                className={cn(styles.animated, textClassName)}
                aria-hidden="true"
            >
                {decoration}
                <WordStack words={primaryWords} />
            </span>
            {hasCompanions && (
                <span
                    className={cn(styles.animated, companionClassName)}
                    aria-hidden="true"
                >
                    <WordStack words={companionWords} />
                </span>
            )}
            {reducedText && (
                <span
                    className={cn(styles.reduced, reducedClassName)}
                    aria-hidden="true"
                >
                    {reducedText}
                </span>
            )}
            {items.length >= MIN_ROTATING_ITEMS && (
                <button
                    type="button"
                    className={cn(styles.control, controlClassName)}
                    aria-label={`${isPaused ? 'Resume' : 'Pause'} rotating ${controlLabel}`}
                    onClick={() => setIsPaused((previous) => !previous)}
                >
                    {isPaused ? (
                        <Play aria-hidden="true" />
                    ) : (
                        <Pause aria-hidden="true" />
                    )}
                </button>
            )}
        </span>
    )
}

function WordStack({ words }: { words: ReadonlyArray<string> }) {
    return (
        <span className={styles.stack} data-word-stack>
            {words.map((word, index) => (
                <span
                    className={styles.word}
                    data-rotating-word
                    key={`${word}-${index}`}
                >
                    <AnimatedCharacters text={word} />
                </span>
            ))}
        </span>
    )
}

function buildAccessibleFallbackText(
    items: readonly RotatingTextItem[]
): string {
    return items
        .map((item) => [item.text, item.companion].filter(Boolean).join(' '))
        .join(', ')
}

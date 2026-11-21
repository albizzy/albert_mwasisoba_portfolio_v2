'use client'

import { type RefObject, useEffect, useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { MOTION_ALLOWED_QUERY } from '@/lib/motion'
import {
    buildRotationTimeline,
    queryWordLanes,
    resetLaneStyles,
    syncStackWidths,
    type WordLanes,
} from './rotating-text.timeline'

gsap.registerPlugin(useGSAP)

export const MIN_ROTATING_ITEMS = 2

export interface RotatingTextTimelineOptions {
    containerRef: RefObject<HTMLSpanElement | null>
    items: readonly unknown[]
    holdDuration: number
    isPaused: boolean
    onActiveChange?: (index: number) => void
}

export function useRotatingTextTimeline({
    containerRef,
    items,
    holdDuration,
    isPaused,
    onActiveChange,
}: RotatingTextTimelineOptions) {
    const timelineRef = useRef<gsap.core.Timeline | null>(null)
    const isInViewRef = useRef(false)
    const isPausedRef = useRef(isPaused)
    const onChangeRef = useRef(onActiveChange)

    useEffect(() => {
        onChangeRef.current = onActiveChange
    }, [onActiveChange])

    useEffect(() => {
        isPausedRef.current = isPaused
        timelineRef.current?.paused(
            isPaused || !isInViewRef.current || document.hidden
        )
    }, [isPaused])

    useGSAP(
        () => {
            const container = containerRef.current
            if (!container || items.length < MIN_ROTATING_ITEMS) return

            const media = gsap.matchMedia()
            media.add(MOTION_ALLOWED_QUERY, () => {
                const { stacks, lanes } = queryWordLanes(container)
                let activeIndex = 0

                syncStackWidths({ stacks, lanes, activeIndex })

                const timeline = buildRotationTimeline({
                    itemCount: items.length,
                    stacks,
                    lanes,
                    holdDuration,
                    onItemActivate: (index) => {
                        activeIndex = index
                        onChangeRef.current?.(index)
                    },
                })
                timelineRef.current = timeline

                const cleanupPlayback = observePlayback({
                    container,
                    timeline,
                    isPausedRef,
                    isInViewRef,
                })
                const cleanupWidthSync = observeWidthSync({
                    timeline,
                    stacks,
                    lanes,
                    getActiveIndex: () => activeIndex,
                })

                return () => {
                    cleanupPlayback()
                    cleanupWidthSync()
                    resetLaneStyles(stacks, lanes)
                    timelineRef.current = null
                    onChangeRef.current?.(0)
                }
            })

            return () => media.revert()
        },
        {
            scope: containerRef,
            dependencies: [items, holdDuration],
            revertOnUpdate: true,
        }
    )
}

interface ObservePlaybackOptions {
    container: HTMLElement
    timeline: gsap.core.Timeline
    isPausedRef: RefObject<boolean>
    isInViewRef: RefObject<boolean>
}

function observePlayback({
    container,
    timeline,
    isPausedRef,
    isInViewRef,
}: ObservePlaybackOptions): () => void {
    const syncPlayback = () => {
        timeline.paused(
            isPausedRef.current || !isInViewRef.current || document.hidden
        )
    }

    const observer = new IntersectionObserver(([entry]) => {
        isInViewRef.current = entry.isIntersecting
        syncPlayback()
    })
    observer.observe(container)
    document.addEventListener('visibilitychange', syncPlayback)

    return () => {
        observer.disconnect()
        document.removeEventListener('visibilitychange', syncPlayback)
    }
}

interface ObserveWidthSyncOptions extends WordLanes {
    timeline: gsap.core.Timeline
    getActiveIndex: () => number
}

function observeWidthSync({
    timeline,
    stacks,
    lanes,
    getActiveIndex,
}: ObserveWidthSyncOptions): () => void {
    let isDisposed = false

    const syncWidth = () => {
        timeline.invalidate()
        syncStackWidths({ stacks, lanes, activeIndex: getActiveIndex() })
    }

    window.addEventListener('resize', syncWidth)
    void document.fonts.ready.then(() => {
        if (!isDisposed) syncWidth()
    })

    return () => {
        isDisposed = true
        window.removeEventListener('resize', syncWidth)
    }
}

'use client'

import { useRef } from 'react'
import { DEFAULT_CURSOR_TONE, useCustomCursor } from './use-custom-cursor'
import styles from './custom-cursor.module.css'

export function CustomCursor() {
    const rootRef = useRef<HTMLDivElement>(null)
    const arrowRef = useRef<HTMLDivElement>(null)
    const labelTrackRef = useRef<HTMLDivElement>(null)
    const labelTextRef = useRef<HTMLSpanElement>(null)

    useCustomCursor({ rootRef, arrowRef, labelTrackRef, labelTextRef })

    return (
        <div
            ref={rootRef}
            className={styles.root}
            aria-hidden="true"
            data-visible="false"
            data-state="default"
            data-tone={DEFAULT_CURSOR_TONE}
            data-has-label="false"
            data-pressed="false"
        >
            <div ref={labelTrackRef} className={styles.track}>
                <span ref={labelTextRef} className={styles.label} />
            </div>
            <div ref={arrowRef} className={styles.track}>
                <CursorArrowIcon />
                <CursorCaretIcon />
            </div>
        </div>
    )
}

function CursorArrowIcon() {
    return (
        <svg
            className={styles.arrow}
            width="24"
            height="24"
            viewBox="0 0 24 24"
            focusable="false"
        >
            <path
                className={styles.arrowShape}
                d="M4.5 3.2 19.6 10.4c.8.4.7 1.5-.1 1.8l-6.1 1.9c-.3.1-.5.3-.6.6l-2.2 5.9c-.3.8-1.4.8-1.7 0L3.4 4.3c-.3-.7.4-1.4 1.1-1.1Z"
            />
        </svg>
    )
}

function CursorCaretIcon() {
    return (
        <svg
            className={styles.caret}
            width="24"
            height="24"
            viewBox="0 0 24 24"
            focusable="false"
        >
            <path
                className={styles.caretShape}
                d="M8.5 4h7a1.25 1.25 0 0 1 0 2.5h-2.25v11h2.25a1.25 1.25 0 0 1 0 2.5h-7a1.25 1.25 0 0 1 0-2.5h2.25v-11H8.5a1.25 1.25 0 0 1 0-2.5Z"
            />
        </svg>
    )
}

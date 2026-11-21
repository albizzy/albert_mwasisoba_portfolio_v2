'use client'

import { useId } from 'react'
import { ArrowUpRight, Plus } from 'lucide-react'
import type { ArchitectureNote } from '@/config'
import { toSequenceLabel } from '@/helpers'
import {
    INITIAL_ACTIVE_INDEX,
    useArchitectureAccordion,
} from './use-architecture-accordion'
import styles from './case-studies.module.css'

const TOGGLE_ICON_SIZE_PX = 18
const LINK_ICON_SIZE_PX = 14

export function ArchitectureAccordion({
    notes,
}: {
    notes: readonly ArchitectureNote[]
}) {
    const id = useId()
    const {
        rootRef,
        activeIndex,
        handleNoteSelect,
        setPanelRef,
        setBodyRef,
        setToggleRef,
    } = useArchitectureAccordion()

    return (
        <div ref={rootRef}>
            {notes.map((note, index) => (
                <AccordionNoteItem
                    key={note.title}
                    note={note}
                    index={index}
                    idPrefix={id}
                    isActive={activeIndex === index}
                    onSelect={() => handleNoteSelect(index)}
                    onPanelRef={(element) => setPanelRef(index, element)}
                    onBodyRef={(element) => setBodyRef(index, element)}
                    onToggleRef={(element) => setToggleRef(index, element)}
                />
            ))}
        </div>
    )
}

interface AccordionNoteItemProps {
    note: ArchitectureNote
    index: number
    idPrefix: string
    isActive: boolean
    onSelect: () => void
    onPanelRef: (element: HTMLDivElement | null) => void
    onBodyRef: (element: HTMLDivElement | null) => void
    onToggleRef: (element: SVGSVGElement | null) => void
}

function AccordionNoteItem({
    note,
    index,
    idPrefix,
    isActive,
    onSelect,
    onPanelRef,
    onBodyRef,
    onToggleRef,
}: AccordionNoteItemProps) {
    const triggerId = `${idPrefix}-trigger-${index}`
    const panelId = `${idPrefix}-panel-${index}`

    return (
        <div className={styles.note} data-active={isActive}>
            <h3 className={styles.noteHeadingContainer}>
                <button
                    id={triggerId}
                    type="button"
                    className={styles.noteTrigger}
                    aria-expanded={isActive}
                    aria-controls={panelId}
                    onClick={onSelect}
                >
                    <span className={styles.number} aria-hidden="true">
                        {toSequenceLabel(index)}
                    </span>
                    <span className={styles.noteHeading}>
                        <span className={styles.noteTitle}>{note.title}</span>
                        <span className={styles.noteSummary}>
                            {note.summary}
                        </span>
                    </span>
                    <Plus
                        ref={onToggleRef}
                        className={styles.toggle}
                        size={TOGGLE_ICON_SIZE_PX}
                        aria-hidden="true"
                    />
                </button>
            </h3>
            <div
                id={panelId}
                ref={onPanelRef}
                className={styles.notePanel}
                role="region"
                aria-labelledby={triggerId}
                aria-hidden={!isActive}
                inert={!isActive}
                style={{
                    height: index === INITIAL_ACTIVE_INDEX ? 'auto' : 0,
                }}
            >
                <div ref={onBodyRef} className={styles.noteBody}>
                    <p>{note.description}</p>
                    <a
                        href={note.href}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        {note.link}{' '}
                        <ArrowUpRight
                            size={LINK_ICON_SIZE_PX}
                            aria-hidden="true"
                        />
                        <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                </div>
            </div>
        </div>
    )
}

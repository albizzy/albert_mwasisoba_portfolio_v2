'use client'

import { Typography } from '@/components/ui/typography'
import { Chip } from '@/components/ui/chip'
import { PageShell } from '@/components/layout'
import { works, type WorkItem } from '@/config'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { useState, useRef } from 'react'
import { WorkCard } from '../home/work-overview/work-card'
import { PageHeader } from '../sections'
import styles from './works.module.css'

gsap.registerPlugin(useGSAP)

const ALL_FILTER = 'All'
const ALL_FILTER_LABEL = 'All projects'

const TITLE_REVEAL_VARS: gsap.TweenVars = {
    y: 30,
    opacity: 0,
    duration: 0.8,
    ease: 'power3.out',
}

const FILTER_REVEAL_VARS: gsap.TweenVars = {
    y: 20,
    opacity: 0,
    duration: 0.6,
    ease: 'power3.out',
    delay: 0.15,
}

const CARD_REVEAL_FROM_VARS: gsap.TweenVars = {
    y: 30,
    opacity: 0,
}

const CARD_REVEAL_TO_VARS: gsap.TweenVars = {
    y: 0,
    opacity: 1,
    duration: 0.6,
    stagger: 0.08,
    ease: 'power2.out',
    overwrite: 'auto',
}

interface FilterGroup {
    id: string
    label: string
    select: (work: WorkItem) => ReadonlyArray<string>
}

interface FilterOptionGroup {
    id: string
    label: string
    options: ReadonlyArray<string>
}

// Each group adds a labelled row of filter chips drawn from the works
// config; a work matches when the selected value appears in any group.
const FILTER_GROUPS: ReadonlyArray<FilterGroup> = [
    { id: 'services', label: 'Tools & craft', select: (work) => work.services },
    { id: 'types', label: 'Role & sector', select: (work) => work.types },
]

const FILTER_OPTIONS = buildFilterOptions(works, FILTER_GROUPS)

export function WorksContent() {
    const [activeFilter, setActiveFilter] = useState(ALL_FILTER)
    const containerRef = useRef<HTMLDivElement>(null)

    const filteredWorks = works.filter((work) =>
        matchesFilter(work, activeFilter)
    )

    useGSAP(
        () => {
            gsap.from('.works-title', TITLE_REVEAL_VARS)
            gsap.from('.works-filter-container', FILTER_REVEAL_VARS)
        },
        { scope: containerRef }
    )

    useGSAP(
        () => {
            const cards = gsap.utils.toArray<HTMLElement>('.work-card')
            if (cards.length === 0) return

            gsap.fromTo(cards, CARD_REVEAL_FROM_VARS, CARD_REVEAL_TO_VARS)
        },
        { dependencies: [activeFilter], scope: containerRef }
    )

    return (
        <PageShell>
            <div ref={containerRef}>
                <PageHeader
                    className="works-title"
                    eyebrow="Selected archive"
                    title="Digital products engineered for clarity and scale."
                    lead="A curated index of frontend systems, design direction, and production web applications."
                />

                <div
                    className={`works-filter-container ${styles.filters}`}
                    role="group"
                    aria-label="Filter projects"
                >
                    <FilterChip
                        value={ALL_FILTER}
                        label={ALL_FILTER_LABEL}
                        isActive={activeFilter === ALL_FILTER}
                        onSelect={setActiveFilter}
                    />
                    {FILTER_OPTIONS.map(({ id, label, options }) => (
                        <div
                            key={id}
                            className={styles.filterGroup}
                            role="group"
                            aria-labelledby={`works-filter-${id}`}
                        >
                            <span
                                id={`works-filter-${id}`}
                                className={styles.filterLabel}
                            >
                                {label}
                            </span>
                            <div className={styles.filterOptions}>
                                {options.map((option) => (
                                    <FilterChip
                                        key={option}
                                        value={option}
                                        label={option}
                                        isActive={activeFilter === option}
                                        onSelect={setActiveFilter}
                                    />
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                <div className={styles.grid}>
                    {filteredWorks.length > 0 ? (
                        filteredWorks.map((work) => (
                            <WorkCard key={work.title} work={work} />
                        ))
                    ) : (
                        <div className={styles.empty}>
                            <Typography className="text-editorial-muted">
                                No works found matching the selected filter.
                            </Typography>
                        </div>
                    )}
                </div>
            </div>
        </PageShell>
    )
}

interface FilterChipProps {
    value: string
    label: string
    isActive: boolean
    onSelect: (value: string) => void
}

function FilterChip({ value, label, isActive, onSelect }: FilterChipProps) {
    return (
        <Chip
            active={isActive}
            aria-pressed={isActive}
            onClick={() => onSelect(value)}
        >
            {label}
        </Chip>
    )
}

// A value shared by several groups is offered once, in the first group.
function buildFilterOptions(
    items: ReadonlyArray<WorkItem>,
    groups: ReadonlyArray<FilterGroup>
): ReadonlyArray<FilterOptionGroup> {
    const seenOptions = new Set<string>()

    return groups
        .map(({ id, label, select }) => {
            const uniqueOptions = Array.from(
                new Set(items.flatMap(select))
            ).filter((option) => !seenOptions.has(option))

            uniqueOptions.forEach((option) => seenOptions.add(option))
            return { id, label, options: uniqueOptions }
        })
        .filter(({ options }) => options.length > 0)
}

function matchesFilter(work: WorkItem, filter: string): boolean {
    if (filter === ALL_FILTER) return true
    return FILTER_GROUPS.some(({ select }) => select(work).includes(filter))
}

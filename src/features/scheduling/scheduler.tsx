'use client'

import type { RefObject } from 'react'
import { useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { ArrowLeft, ArrowUpRight, Clock3 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ChipLabel } from '@/components/ui/chip'
import { TextLink } from '@/components/ui/text-link'
import { routes } from '@/config/routes'
import { cycle, toSequenceLabel } from '@/helpers'
import type { EditorialTone } from '@/lib/tones'
import styles from './scheduling.module.css'
import type { MeetingType } from './types'

const MEETING_TONES = [
    'yellow',
    'pink',
] as const satisfies ReadonlyArray<EditorialTone>

const BOOKING_STEPS = ['Conversation', 'Date, time & details'] as const
const DURATION_ICON_SIZE_PX = 16

const CalBooking = dynamic(
    () => import('./cal-booking').then((module) => module.CalBooking),
    {
        ssr: false,
        loading: () => (
            <div role="status" className={styles.calendarLoading}>
                Loading live availability…
            </div>
        ),
    }
)

export function Scheduler({ meetings }: { meetings: MeetingType[] }) {
    const [selectedMeeting, setSelectedMeeting] = useState<MeetingType | null>(
        null
    )
    const headingRef = useRef<HTMLHeadingElement>(null)
    const hadSelectionRef = useRef(false)
    const choicesRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (selectedMeeting) {
            headingRef.current?.focus()
        } else if (hadSelectionRef.current) {
            choicesRef.current
                ?.querySelector<HTMLButtonElement>('button:not(:disabled)')
                ?.focus()
        }

        hadSelectionRef.current = Boolean(selectedMeeting)
    }, [selectedMeeting])

    const activeStepIndex = selectedMeeting ? 1 : 0

    return (
        <div>
            <ol aria-label="Booking process" className={styles.steps}>
                {BOOKING_STEPS.map((step, index) => {
                    const isCurrentStep = index === activeStepIndex

                    return (
                        <li
                            key={step}
                            aria-current={isCurrentStep ? 'step' : undefined}
                        >
                            <ChipLabel active={isCurrentStep}>
                                {toSequenceLabel(index)} / {step}
                            </ChipLabel>
                        </li>
                    )
                })}
            </ol>

            {selectedMeeting ? (
                <CalendarStep
                    meeting={selectedMeeting}
                    headingRef={headingRef}
                    onBack={() => setSelectedMeeting(null)}
                />
            ) : (
                <MeetingPicker
                    meetings={meetings}
                    choicesRef={choicesRef}
                    onSelect={setSelectedMeeting}
                />
            )}
        </div>
    )
}

interface MeetingPickerProps {
    meetings: ReadonlyArray<MeetingType>
    choicesRef: RefObject<HTMLDivElement | null>
    onSelect: (meeting: MeetingType) => void
}

function MeetingPicker({ meetings, choicesRef, onSelect }: MeetingPickerProps) {
    const hasAvailableMeetings = meetings.some((meeting) =>
        Boolean(meeting.calLink)
    )

    return (
        <>
            <div ref={choicesRef} className={styles.meetingGrid}>
                {meetings.map((meeting, index) => (
                    <button
                        key={meeting.id}
                        type="button"
                        disabled={!meeting.calLink}
                        onClick={() => onSelect(meeting)}
                        className={styles.meetingCard}
                        data-tone={cycle(MEETING_TONES, index)}
                    >
                        <span className={styles.meetingTop}>
                            <span className={styles.meetingIndex}>
                                Conversation / {toSequenceLabel(index)}
                            </span>
                            <ArrowUpRight
                                className={styles.meetingArrow}
                                aria-hidden="true"
                            />
                        </span>
                        <span>
                            <span className={styles.meetingTitle}>
                                {meeting.title}
                            </span>
                            <span className={styles.meetingDescription}>
                                {meeting.description}
                            </span>
                        </span>
                        <span className={styles.meetingBottom}>
                            <span className={styles.duration}>
                                <Clock3
                                    size={DURATION_ICON_SIZE_PX}
                                    aria-hidden="true"
                                />
                                {meeting.duration}
                            </span>
                            <span className={styles.meetingIndex}>
                                {meeting.calLink
                                    ? 'Choose this call'
                                    : 'Unavailable'}
                            </span>
                        </span>
                    </button>
                ))}
            </div>
            <p className={styles.scheduleFootnote}>
                {hasAvailableMeetings ? (
                    'Available times are shown in your timezone. Cal.com handles the confirmation and calendar invitation.'
                ) : (
                    <>
                        Online booking is being prepared.{' '}
                        <TextLink href={routes.contact} tone="blue">
                            Send me a message
                        </TextLink>{' '}
                        to arrange a conversation.
                    </>
                )}
            </p>
        </>
    )
}

interface CalendarStepProps {
    meeting: MeetingType
    headingRef: RefObject<HTMLHeadingElement | null>
    onBack: () => void
}

function CalendarStep({ meeting, headingRef, onBack }: CalendarStepProps) {
    return (
        <>
            <div className={styles.calendarHeader}>
                <h2
                    ref={headingRef}
                    tabIndex={-1}
                    className={styles.calendarTitle}
                >
                    {meeting.title}{' '}
                    <span className={styles.calendarDuration}>
                        / {meeting.duration}
                    </span>
                </h2>
                <Button
                    variant="editorialOutline"
                    size="pill-sm"
                    onClick={onBack}
                >
                    <ArrowLeft aria-hidden="true" />
                    Change conversation
                </Button>
            </div>
            <p className={styles.calendarHint}>
                Choose a date and time, then add your details below. Your
                booking is complete when Cal.com shows its confirmation.
            </p>
            <CalBooking
                key={meeting.id}
                namespace={`portfolio-${meeting.id}`}
                calLink={meeting.calLink!}
            />
            <TextLink
                href={`https://cal.com/${meeting.calLink}`}
                variant="action"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.externalLink}
            >
                Open calendar in a new tab
                <ArrowUpRight aria-hidden="true" />
            </TextLink>
        </>
    )
}

'use client'

import type {
    CSSProperties,
    ElementType,
    HTMLAttributes,
    ReactNode,
} from 'react'
import { forwardRef } from 'react'
import Image, { type ImageProps } from 'next/image'
import { Container } from '@/components/layout'
import { cn } from '@/lib/utils'

const TONE_CLASSES = {
    default: 'bg-section-default text-section-default-foreground',
    paper: 'bg-editorial-paper text-editorial-ink',
    muted: 'bg-section-muted text-section-muted-foreground',
    accent: 'bg-section-accent text-section-accent-foreground',
    primary: 'bg-section-primary text-section-primary-foreground',
    secondary: 'bg-section-secondary text-section-secondary-foreground',
    card: 'bg-section-card text-section-card-foreground',
    dark: 'bg-section-dark text-section-dark-foreground',
    transparent: 'bg-transparent text-foreground',
} as const

export type SectionTone = keyof typeof TONE_CLASSES

export interface CustomSectionTone {
    backgroundColor?: CSSProperties['backgroundColor']
    foregroundColor?: CSSProperties['color']
    className?: string
}

export interface SectionBackgroundImage {
    src: ImageProps['src']
    alt?: string
    className?: string
    sizes?: string
    priority?: boolean
    quality?: number
}

export interface SectionOverlay {
    color?: CSSProperties['backgroundColor']
    opacity?: CSSProperties['opacity']
    className?: string
}

export interface SectionProps extends HTMLAttributes<HTMLElement> {
    tone?: SectionTone | CustomSectionTone
    bordered?: boolean
    withDefaultContainer?: boolean
    containerClassName?: string
    backgroundImage?: SectionBackgroundImage
    overlay?: boolean | string | SectionOverlay
    as?: ElementType
}

export const Section = forwardRef<HTMLElement, SectionProps>(
    function Section(props, ref) {
        const {
            tone = 'default',
            bordered = false,
            className,
            withDefaultContainer = true,
            containerClassName,
            children,
            backgroundImage,
            overlay,
            as: Component = 'section',
            style,
            ...rest
        } = props

        const resolvedTone = resolveToneStyles(tone)
        const resolvedOverlay = resolveOverlayConfig(overlay)
        const hasBackgroundLayers = Boolean(backgroundImage || resolvedOverlay)
        const content = wrapSectionContent({
            children,
            withDefaultContainer,
            hasBackgroundLayers,
            containerClassName,
        })

        return (
            <Component
                ref={ref}
                className={cn(
                    'relative isolate w-full overflow-hidden py-[var(--section-padding-y)]',
                    resolvedTone.className,
                    bordered && 'border-t border-editorial-line',
                    className
                )}
                style={{ ...resolvedTone.style, ...style }}
                {...rest}
            >
                {backgroundImage && (
                    <Image
                        src={backgroundImage.src}
                        alt={backgroundImage.alt ?? ''}
                        fill
                        sizes={backgroundImage.sizes ?? '100vw'}
                        priority={backgroundImage.priority}
                        quality={backgroundImage.quality}
                        aria-hidden={backgroundImage.alt ? undefined : 'true'}
                        className={cn(
                            'pointer-events-none absolute inset-0 z-0 size-full object-cover',
                            backgroundImage.className
                        )}
                    />
                )}
                {resolvedOverlay && (
                    <div
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute inset-0 z-0',
                            !resolvedOverlay.className && 'bg-section-overlay',
                            resolvedOverlay.className
                        )}
                        style={{
                            backgroundColor: resolvedOverlay.color,
                            opacity: resolvedOverlay.opacity,
                        }}
                    />
                )}
                {content}
            </Component>
        )
    }
)

function resolveToneStyles(tone: SectionTone | CustomSectionTone): {
    className?: string
    style?: CSSProperties
} {
    if (typeof tone === 'object') {
        return {
            className: tone.className,
            style: {
                backgroundColor: tone.backgroundColor,
                color: tone.foregroundColor,
            },
        }
    }

    return { className: TONE_CLASSES[tone] }
}

function resolveOverlayConfig(
    overlay?: boolean | string | SectionOverlay
): SectionOverlay | null {
    if (!overlay) return null
    if (overlay === true) return {}
    if (typeof overlay === 'string') return { className: overlay }
    return overlay
}

interface WrapSectionContentOptions {
    children: ReactNode
    withDefaultContainer: boolean
    hasBackgroundLayers: boolean
    containerClassName?: string
}

function wrapSectionContent({
    children,
    withDefaultContainer,
    hasBackgroundLayers,
    containerClassName,
}: WrapSectionContentOptions): ReactNode {
    if (withDefaultContainer) {
        return (
            <Container
                className={cn(
                    'relative z-10 flex flex-col gap-12 md:gap-16',
                    containerClassName
                )}
            >
                {children}
            </Container>
        )
    }

    if (hasBackgroundLayers) {
        return <div className="relative z-10">{children}</div>
    }

    return children
}

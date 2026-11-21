import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { cn } from '@/lib/utils'
import styles from './panel.module.css'

type PanelProps = Omit<ComponentPropsWithoutRef<'section'>, 'title'> & {
    as?: 'section' | 'div' | 'article'
    tab?: ReactNode
    title?: ReactNode
    titleId?: string
    hint?: ReactNode
    bodyClassName?: string
}

export function Panel({
    as: Component = 'section',
    tab,
    title,
    titleId,
    hint,
    className,
    bodyClassName,
    children,
    ...props
}: PanelProps) {
    const labelledBy = resolvePanelAriaLabelledBy({
        ariaLabel: props['aria-label'],
        ariaLabelledBy: props['aria-labelledby'],
        title,
        titleId,
    })

    return (
        <Component
            className={cn(styles.panel, className)}
            {...props}
            aria-labelledby={labelledBy}
        >
            {tab && <div className={styles.tab}>{tab}</div>}
            <div className={cn(styles.sheet, bodyClassName)}>
                {title && (
                    <div className={styles.header}>
                        <h2 id={titleId} className={styles.title}>
                            {title}
                        </h2>
                        {hint && <p className={styles.hint}>{hint}</p>}
                    </div>
                )}
                {children}
            </div>
        </Component>
    )
}

interface PanelLabelOptions {
    ariaLabel?: string
    ariaLabelledBy?: string
    title?: ReactNode
    titleId?: string
}

function resolvePanelAriaLabelledBy({
    ariaLabel,
    ariaLabelledBy,
    title,
    titleId,
}: PanelLabelOptions): string | undefined {
    if (ariaLabel || ariaLabelledBy) return ariaLabelledBy
    if (title) return titleId
    return undefined
}

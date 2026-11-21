import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import styles from './page-shell.module.css'

interface PageShellProps {
    as?: 'div' | 'main'
    width?: 'wide' | 'narrow'
    fullHeight?: boolean
    className?: string
    children: ReactNode
}

export function PageShell({
    as: Component = 'div',
    width = 'wide',
    fullHeight = false,
    className,
    children,
}: PageShellProps) {
    return (
        <Component
            className={cn(styles.shell, className)}
            data-full-height={fullHeight || undefined}
        >
            <div className={styles.inner} data-width={width}>
                {children}
            </div>
        </Component>
    )
}

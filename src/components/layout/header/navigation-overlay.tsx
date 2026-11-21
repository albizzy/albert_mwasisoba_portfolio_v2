'use client'

import type { MouseEvent, RefObject } from 'react'
import Link from 'next/link'
import { mainNavigation, routes } from '@/config'
import { Button } from '@/components/ui/button'
import { SocialLinks } from '@/components/ui/social-links'
import { getNavigationCurrent } from '@/helpers'
import { NavItem } from '../nav-item'

export interface NavigationOverlayProps {
    overlayRef: RefObject<HTMLDivElement | null>
    isOpen: boolean
    pathname: string
    currentHash: string
    panelClassName: string
    onNavigationClick: (
        event: MouseEvent<HTMLAnchorElement>,
        href: string
    ) => void
    onClose: () => void
}

export function NavigationOverlay({
    overlayRef,
    isOpen,
    pathname,
    currentHash,
    panelClassName,
    onNavigationClick,
    onClose,
}: NavigationOverlayProps) {
    return (
        <div
            ref={overlayRef}
            id="main-navigation"
            role="navigation"
            aria-label="Main navigation"
            inert={!isOpen}
            data-lenis-prevent
            style={{ display: 'none' }}
            className={`absolute -top-2 -right-2 overflow-y-auto p-8 pt-24 pb-6 z-40 shadow-2xl flex flex-col justify-between gap-2 ${panelClassName}`}
        >
            <div className="flex flex-col gap-0 text-left pl-2">
                {mainNavigation.map((navigationItem) => (
                    <NavItem
                        key={navigationItem.href}
                        href={navigationItem.href}
                        scroll={
                            navigationItem.href.includes('#')
                                ? false
                                : undefined
                        }
                        aria-current={getNavigationCurrent(
                            navigationItem.href,
                            { pathname, hash: currentHash },
                            mainNavigation
                        )}
                        onClick={(event) =>
                            onNavigationClick(event, navigationItem.href)
                        }
                    >
                        {navigationItem.labelKey}
                    </NavItem>
                ))}
            </div>

            <div className="flex flex-col gap-5 pl-3 pt-4 border-t border-white/10">
                <Button asChild variant="editorial" size="pill">
                    <Link href={routes.schedule} onClick={onClose}>
                        Book a call
                    </Link>
                </Button>

                <div className="flex flex-row items-center justify-between gap-4 text-white/60 pr-2 pb-1">
                    <span className="text-xs font-medium uppercase tracking-[0.12em] text-white/45">
                        Elsewhere
                    </span>
                    <SocialLinks className="flex flex-row gap-4" />
                </div>
            </div>
        </div>
    )
}

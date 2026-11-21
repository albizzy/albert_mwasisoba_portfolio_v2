'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { usePathname } from 'next/navigation'
import { Plus } from 'lucide-react'
import { siteConfig } from '@/config'
import { AppLogo } from '@/components/layout/app-logo'
import { Typography } from '@/components/ui/typography'
import { NavigationOverlay } from './header/navigation-overlay'
import { useFooterOverlap } from './header/use-footer-overlap'
import { useHashNavigation } from './header/use-hash-navigation'
import { useHeaderMenuAnimation } from './header/use-header-menu-animation'
import styles from './app-header.module.css'

const DEFAULT_MENU_LABEL = 'Menu'
const ESCAPE_KEY = 'Escape'
const MENU_ICON_SIZE_PX = 28
const MENU_ICON_STROKE_WIDTH = 2.5

const INITIAL_HOME_LABEL_STYLE = {
    transform: 'translateY(-10px)',
    opacity: 0,
} as const

const INITIAL_PAGE_LABEL_STYLE = {
    transform: 'translateX(0px)',
    opacity: 1,
} as const

export function AppHeader() {
    const headerRef = useRef<HTMLElement>(null)
    const containerRef = useRef<HTMLDivElement>(null)
    const menuRef = useRef<HTMLSpanElement>(null)
    const iconRef = useRef<HTMLButtonElement>(null)
    const overlayRef = useRef<HTMLDivElement>(null)

    const [isOpen, setIsOpen] = useState(false)
    const pathname = usePathname()
    const hasScrolled = useSyncExternalStore(
        subscribeToScroll,
        getScrolledSnapshot,
        getServerScrolledSnapshot
    )

    const isHome = pathname === '/'
    const isScrolled = !isHome && hasScrolled
    // The label rests hidden on the home page and once other pages scroll.
    const shouldRevealLabelOnHover = isHome || isScrolled

    const closeMenu = () => setIsOpen(false)
    const toggleMenu = () => setIsOpen((previous) => !previous)

    const isOverFooter = useFooterOverlap(headerRef, pathname)
    const { currentHash, handleNavigationClick } = useHashNavigation({
        headerRef,
        pathname,
        onNavigate: closeMenu,
    })
    const { handleMenuMouseEnter, handleMenuMouseLeave } =
        useHeaderMenuAnimation({
            containerRef,
            menuRef,
            iconRef,
            overlayRef,
            isOpen,
            isHome,
            isScrolled,
            shouldRevealLabelOnHover,
        })

    useEffect(() => {
        if (!isOpen) return

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key !== ESCAPE_KEY) return
            setIsOpen(false)
            iconRef.current?.focus()
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [isOpen])

    const { header } = siteConfig.defaultValues
    const dynamicLabel = resolveRouteLabel(pathname)

    return (
        <header
            ref={headerRef}
            className={`w-full ${header?.height} ${isOverFooter ? '' : styles.mobileBackdrop} flex flex-row items-center fixed top-0 left-0 z-50`}
        >
            <div className="page-container flex flex-row justify-between items-center">
                <AppLogo />
                <div
                    ref={containerRef}
                    className="relative flex flex-row gap-2 sm:gap-4 items-center"
                >
                    <span
                        ref={menuRef}
                        style={
                            isHome
                                ? INITIAL_HOME_LABEL_STYLE
                                : INITIAL_PAGE_LABEL_STYLE
                        }
                        className="hidden sm:inline-block pointer-events-none"
                    >
                        <Typography
                            as="span"
                            variant="caption"
                            className="uppercase tracking-[0.12em] font-medium text-editorial-muted"
                        >
                            {dynamicLabel}
                        </Typography>
                    </span>
                    <button
                        ref={iconRef}
                        type="button"
                        aria-label={
                            isOpen ? 'Close navigation' : 'Open navigation'
                        }
                        aria-expanded={isOpen}
                        aria-controls="main-navigation"
                        onMouseEnter={handleMenuMouseEnter}
                        onMouseLeave={handleMenuMouseLeave}
                        onClick={toggleMenu}
                        className={`p-4 size-14 sm:size-15 flex items-center justify-center cursor-pointer z-50 transition-colors duration-300 relative focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground ${styles.menuButton} ${isOpen ? styles.menuButtonOpen : ''}`}
                    >
                        <Plus
                            size={MENU_ICON_SIZE_PX}
                            strokeWidth={MENU_ICON_STROKE_WIDTH}
                        />
                    </button>

                    <NavigationOverlay
                        overlayRef={overlayRef}
                        isOpen={isOpen}
                        pathname={pathname}
                        currentHash={currentHash}
                        panelClassName={styles.navigationPanel}
                        onNavigationClick={handleNavigationClick}
                        onClose={closeMenu}
                    />
                </div>
            </div>
        </header>
    )
}

function resolveRouteLabel(pathname: string): string {
    if (pathname === '/') return DEFAULT_MENU_LABEL

    const firstSegment = pathname.split('/').filter(Boolean)[0]
    if (!firstSegment) return DEFAULT_MENU_LABEL

    return firstSegment.charAt(0).toUpperCase() + firstSegment.slice(1)
}

function subscribeToScroll(onChange: () => void): () => void {
    window.addEventListener('scroll', onChange, { passive: true })
    return () => window.removeEventListener('scroll', onChange)
}

function getScrolledSnapshot(): boolean {
    return window.scrollY > 0
}

function getServerScrolledSnapshot(): boolean {
    return false
}

'use client'

import { type RefObject, useEffect, useState } from 'react'

const FOOTER_SELECTOR = '[data-app-footer]'

export function useFooterOverlap(
    headerRef: RefObject<HTMLElement | null>,
    pathname: string
): boolean {
    const [isOverFooter, setIsOverFooter] = useState(false)

    useEffect(() => {
        const footer = document.querySelector<HTMLElement>(FOOTER_SELECTOR)
        const headerElement = headerRef.current

        const updateFooterOverlap = () => {
            if (!footer || !headerElement) {
                setIsOverFooter(false)
                return
            }

            setIsOverFooter(
                areRectsVerticallyOverlapping(
                    headerElement.getBoundingClientRect(),
                    footer.getBoundingClientRect()
                )
            )
        }

        updateFooterOverlap()
        window.addEventListener('scroll', updateFooterOverlap, {
            passive: true,
        })
        window.addEventListener('resize', updateFooterOverlap)

        return () => {
            window.removeEventListener('scroll', updateFooterOverlap)
            window.removeEventListener('resize', updateFooterOverlap)
        }
    }, [headerRef, pathname])

    return isOverFooter
}

function areRectsVerticallyOverlapping(
    headerBounds: DOMRect,
    footerBounds: DOMRect
): boolean {
    return (
        footerBounds.top < headerBounds.bottom &&
        footerBounds.bottom > headerBounds.top
    )
}

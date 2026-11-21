export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'
export const MOTION_ALLOWED_QUERY = '(prefers-reduced-motion: no-preference)'

export function prefersReducedMotion() {
    return (
        typeof window !== 'undefined' &&
        window.matchMedia(REDUCED_MOTION_QUERY).matches
    )
}

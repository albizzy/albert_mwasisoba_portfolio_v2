import { isEditorialTone, type EditorialTone } from '@/lib/tones'

export const DEFAULT_CURSOR_TONE: EditorialTone = 'yellow'

export type CursorState = 'default' | 'interactive' | 'text' | 'hidden'

export interface CursorTarget {
    state: CursorState
    label: string
    tone: EditorialTone
}

interface CursorRule {
    selector: string
    resolve: (match: HTMLElement) => CursorTarget
}

export const DEFAULT_CURSOR_TARGET: CursorTarget = {
    state: 'default',
    label: '',
    tone: DEFAULT_CURSOR_TONE,
}

const INTERACTIVE_SELECTOR = [
    'a[href]',
    'button:not(:disabled)',
    '[role="button"]',
    '[role="link"]',
    '[role="tab"]',
    '[role="menuitem"]',
    'label[for]',
    'summary',
    'select',
    '[data-cursor-label]',
].join(',')

const TEXT_SELECTOR = [
    'input:not([type="button"], [type="checkbox"], [type="color"], [type="file"], [type="hidden"], [type="image"], [type="radio"], [type="range"], [type="reset"], [type="submit"])',
    'textarea',
    '[contenteditable=""]',
    '[contenteditable="true"]',
].join(',')

const HIDDEN_SELECTOR = 'iframe, [data-cursor="none"]'

// Checked in order against the element under the pointer; the first rule
// with a matching ancestor wins. Add a cursor appearance by adding a rule.
const CURSOR_RULES: ReadonlyArray<CursorRule> = [
    {
        selector: HIDDEN_SELECTOR,
        resolve: () => ({ ...DEFAULT_CURSOR_TARGET, state: 'hidden' }),
    },
    {
        selector: TEXT_SELECTOR,
        resolve: (match) => ({
            ...DEFAULT_CURSOR_TARGET,
            state: 'text',
            tone:
                match.getAttribute('aria-invalid') === 'true' ? 'pink' : 'blue',
        }),
    },
    {
        selector: INTERACTIVE_SELECTOR,
        resolve: (match) => {
            const { cursorLabel, cursorTone } = match.dataset
            return {
                state: 'interactive',
                label: cursorLabel?.trim() ?? '',
                tone: isEditorialTone(cursorTone)
                    ? cursorTone
                    : DEFAULT_CURSOR_TONE,
            }
        },
    },
]

export function resolveCursorTarget(element: Element | null): CursorTarget {
    if (!element) return DEFAULT_CURSOR_TARGET

    for (const rule of CURSOR_RULES) {
        const match = element.closest<HTMLElement>(rule.selector)
        if (match) return rule.resolve(match)
    }

    return DEFAULT_CURSOR_TARGET
}

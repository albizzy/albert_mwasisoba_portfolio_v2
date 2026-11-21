'use client'

import { useActionState, useEffect, useRef, useState } from 'react'
import { getReplyRecipient, submitBrandedReply } from '../actions'
import { initialFormState, type FormState } from '../schema'

const CONNECTION_ERROR_STATE: FormState = {
    status: 'error',
    message: 'The connection was interrupted. Please try again.',
}

export interface ReplyContext {
    token: string
    name: string
    email: string
}

export function useReplyForm() {
    const [context, setContext] = useState<ReplyContext | null>(null)
    const [isLoaded, setIsLoaded] = useState(false)
    const [message, setMessage] = useState('')
    const feedbackRef = useRef<HTMLParagraphElement>(null)
    const tokenRef = useRef('')

    const [state, action, isPending] = useActionState(
        async (previous: FormState, form: FormData) => {
            form.set('token', context?.token || '')
            try {
                return await submitBrandedReply(previous, form)
            } catch (error) {
                console.error('Branded reply submission failed:', error)
                return CONNECTION_ERROR_STATE
            }
        },
        initialFormState
    )

    useEffect(() => {
        let isCancelled = false

        // Retain in memory before removing the fragment, including Strict Mode's
        // effect replay. Never put the capability in localStorage or a cookie.
        tokenRef.current ||= readReplyTokenFromHash()
        window.history.replaceState(null, '', window.location.pathname)

        getReplyRecipient(tokenRef.current)
            .then((recipient) => {
                if (isCancelled) return
                setContext(
                    recipient ? { ...recipient, token: tokenRef.current } : null
                )
            })
            .catch((error) => {
                console.error('Failed to verify reply link:', error)
                if (!isCancelled) setContext(null)
            })
            .finally(() => {
                if (!isCancelled) setIsLoaded(true)
            })

        return () => {
            isCancelled = true
        }
    }, [])

    useEffect(() => {
        if (state.status !== 'idle') feedbackRef.current?.focus()
    }, [state])

    return {
        context,
        isLoaded,
        message,
        feedbackRef,
        state,
        action,
        isPending,
        setMessage,
    }
}

function readReplyTokenFromHash(): string {
    return new URLSearchParams(window.location.hash.slice(1)).get('token') || ''
}

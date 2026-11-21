'use client'

import { useActionState, useEffect, useRef, useState } from 'react'
import { submitContact } from '../actions'
import {
    emptyContactValues,
    initialFormState,
    type ContactField,
    type ContactValues,
    type FormState,
} from '../schema'

const INVALID_FIELD_SELECTOR = '[aria-invalid="true"]'
const CONNECTION_ERROR_STATE: FormState = {
    status: 'error',
    message: 'The connection was interrupted. Please try again.',
}

interface SubmissionIdentity {
    id: string
    createdAt: number
}

export function useContactForm() {
    const formRef = useRef<HTMLFormElement>(null)
    const feedbackRef = useRef<HTMLDivElement>(null)
    const submissionRef = useRef<SubmissionIdentity | null>(null)
    const [values, setValues] = useState<ContactValues>(emptyContactValues)
    const [token, setToken] = useState('')
    const [attempt, setAttempt] = useState(0)

    const [state, action, isPending] = useActionState(
        async (previous: FormState, form: FormData) => {
            submissionRef.current ??= {
                id: crypto.randomUUID(),
                createdAt: Date.now(),
            }
            form.set('submissionId', submissionRef.current.id)
            form.set('createdAt', String(submissionRef.current.createdAt))
            form.set('cf-turnstile-response', token)

            try {
                return await submitContact(previous, form)
            } catch (error) {
                console.error('Contact submission request failed:', error)
                return CONNECTION_ERROR_STATE
            } finally {
                setToken('')
                setAttempt((previousAttempt) => previousAttempt + 1)
            }
        },
        initialFormState
    )

    useEffect(() => {
        if (state.status === 'idle') return

        const invalidField = formRef.current?.querySelector<HTMLElement>(
            INVALID_FIELD_SELECTOR
        )
        if (invalidField) {
            invalidField.focus()
            return
        }

        feedbackRef.current?.focus()
    }, [state])

    const updateFieldValue = (fieldName: ContactField, value: string) => {
        setValues((current) => ({ ...current, [fieldName]: value }))
    }

    return {
        formRef,
        feedbackRef,
        values,
        token,
        attempt,
        state,
        action,
        isPending,
        setToken,
        updateFieldValue,
    }
}

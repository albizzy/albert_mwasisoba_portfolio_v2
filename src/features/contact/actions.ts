'use server'

import {
    replyLimits,
    type FormState,
    readSubmission,
    validateContact,
} from './schema'
import { getEmailConfig } from './server/config'
import {
    createPayloadDigest,
    isValidReplyMessage,
    sendBrandedReplyEmail,
    sendOwnerNotification,
    sendVisitorAcknowledgement,
    type ContactEmailConfig,
} from './server/contact-delivery'
import { verifyReplyToken } from './server/reply-token'
import { verifyTurnstile } from './server/turnstile'

const INVALID_REPLY_LENGTH_MESSAGE = `Please write a reply between ${replyLimits.min} and ${replyLimits.max.toLocaleString('en-US')} characters.`

export async function submitContact(
    _previous: FormState,
    form: FormData
): Promise<FormState> {
    if (form.get('website')) {
        return createSuccessState('Thanks for reaching out.')
    }

    const { values, errors, valid } = validateContact(form)
    if (!valid) {
        return {
            status: 'error',
            message: 'Please check the highlighted fields.',
            errors,
            values,
        }
    }

    const submission = readSubmission(form)
    if (!submission) {
        return createErrorState('Please refresh the page and try again.')
    }

    const config = readEmailConfigOrNull()
    if (!config) {
        return createErrorState(
            'The form is temporarily unavailable. Please use the direct contact option.'
        )
    }

    const isHuman = await verifyTurnstile(
        form.get('cf-turnstile-response'),
        config.hostname
    )
    if (!isHuman) {
        return createErrorState(
            'Please complete the security check again, then resend your message.'
        )
    }

    const idempotencyKey = `${submission.id}-${createPayloadDigest(JSON.stringify(values))}`

    try {
        await sendOwnerNotification({
            config,
            values,
            submission,
            idempotencyKey,
        })
    } catch {
        console.error(
            'Contact notification could not be confirmed by the email provider.'
        )
        return createErrorState(
            'Your message could not be confirmed. Please try again or use the direct contact option.'
        )
    }

    // Once the owner notification is accepted, never tell the visitor to resend
    // just because the acknowledgement failed: that would duplicate inquiries.
    try {
        await sendVisitorAcknowledgement({
            config,
            values,
            idempotencyKey,
        })
        return createSuccessState(
            'Your message has been sent. A confirmation email is on its way, and I’ll get back to you soon.'
        )
    } catch {
        console.error(
            'Contact notification accepted; acknowledgement could not be confirmed.'
        )
        return createSuccessState(
            'Your message has been sent. The confirmation email couldn’t be sent, but I’ll still get back to you.'
        )
    }
}

export async function getReplyRecipient(token: string) {
    const config = readEmailConfigOrNull()
    if (!config) return null

    const claims = verifyReplyToken(token, config.replySecret)
    return claims ? { name: claims.name, email: claims.email } : null
}

export async function submitBrandedReply(
    _previous: FormState,
    form: FormData
): Promise<FormState> {
    const token = form.get('token')
    const message = form.get('message')

    if (typeof token !== 'string') {
        return createErrorState('This reply link is invalid or has expired.')
    }
    if (!isValidReplyMessage(message)) {
        return createErrorState(INVALID_REPLY_LENGTH_MESSAGE)
    }

    try {
        const config = getEmailConfig()
        // Authorization happens again on the mutation. The recipient can never
        // be overridden by a hidden field or client-supplied email address.
        const claims = verifyReplyToken(token, config.replySecret)
        if (!claims) {
            return createErrorState(
                'This reply link is invalid or has expired. Open a recent notification email.'
            )
        }

        await sendBrandedReplyEmail({ config, claims, token, message })
        return createSuccessState('Your branded reply has been sent.')
    } catch {
        console.error(
            'Branded reply could not be confirmed by the email provider.'
        )
        return createErrorState(
            'The reply could not be confirmed. Please try again.'
        )
    }
}

function readEmailConfigOrNull(): ContactEmailConfig | null {
    try {
        return getEmailConfig()
    } catch (error) {
        console.error('Contact email configuration is unavailable:', error)
        return null
    }
}

function createErrorState(message: string): FormState {
    return { status: 'error', message }
}

function createSuccessState(message: string): FormState {
    return { status: 'success', message }
}

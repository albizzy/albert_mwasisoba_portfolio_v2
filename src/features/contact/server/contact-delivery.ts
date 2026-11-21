import { createHash } from 'node:crypto'
import { routes } from '@/config/routes'
import { siteConfig } from '@/config/site'
import { brandedEmail } from '../email-template'
import { replyLimits, type ContactValues } from '../schema'
import type { getEmailConfig } from './config'
import { createReplyToken, type verifyReplyToken } from './reply-token'
import { sendEmail } from './resend'

export type ContactEmailConfig = ReturnType<typeof getEmailConfig>
type VerifiedReplyClaims = NonNullable<ReturnType<typeof verifyReplyToken>>

const DAYS_PER_REPLY_LINK = 7
const MS_PER_DAY = 24 * 60 * 60 * 1000
const REPLY_LINK_LIFETIME_MS = DAYS_PER_REPLY_LINK * MS_PER_DAY

export interface ContactSubmission {
    id: string
    createdAt: number
}

export interface OwnerNotificationOptions {
    config: ContactEmailConfig
    values: ContactValues
    submission: ContactSubmission
    idempotencyKey: string
}

export interface VisitorAcknowledgementOptions {
    config: ContactEmailConfig
    values: ContactValues
    idempotencyKey: string
}

export interface BrandedReplyEmailOptions {
    config: ContactEmailConfig
    claims: VerifiedReplyClaims
    token: string
    message: string
}

export function createPayloadDigest(value: string): string {
    return createHash('sha256').update(value).digest('hex')
}

export function isValidReplyMessage(value: unknown): value is string {
    return (
        typeof value === 'string' &&
        value.trim().length >= replyLimits.min &&
        value.length <= replyLimits.max &&
        !value.includes('\0')
    )
}

export async function sendOwnerNotification({
    config,
    values,
    submission,
    idempotencyKey,
}: OwnerNotificationOptions): Promise<void> {
    const token = createReplyToken(
        {
            inquiryId: submission.id,
            name: values.name,
            email: values.email,
            expiresAt: submission.createdAt + REPLY_LINK_LIFETIME_MS,
        },
        config.replySecret
    )
    const notification = brandedEmail({
        title: 'A new conversation.',
        intro: `${values.name} (${values.email}) reached out through your portfolio.`,
        message: values.message,
        action: {
            label: 'Reply with branding',
            url: `${config.origin}${routes.contactReply}#token=${token}`,
        },
        origin: config.origin,
    })

    await sendEmail(
        {
            ...notification,
            to: config.to,
            replyTo: values.email,
            subject: `Portfolio inquiry from ${values.name}`,
        },
        `contact-owner-${idempotencyKey}`
    )
}

export async function sendVisitorAcknowledgement({
    config,
    values,
    idempotencyKey,
}: VisitorAcknowledgementOptions): Promise<void> {
    const acknowledgement = brandedEmail({
        title: 'Thanks for reaching out.',
        intro: `Hi ${values.name}, your message is in my inbox. I’ll read it and get back to you.`,
        message: `Here’s a copy of your message:\n\n${values.message}`,
        action: {
            label: 'Book a conversation',
            url: `${config.origin}${routes.schedule}`,
        },
        origin: config.origin,
    })

    await sendEmail(
        {
            ...acknowledgement,
            to: values.email,
            replyTo: config.to,
            subject: `Thanks for reaching out — ${siteConfig.name}`,
        },
        `contact-receipt-${idempotencyKey}`
    )
}

export async function sendBrandedReplyEmail({
    config,
    claims,
    token,
    message,
}: BrandedReplyEmailOptions): Promise<void> {
    const trimmedMessage = message.trim()
    const email = brandedEmail({
        title: 'Let’s keep talking.',
        intro: `Hi ${claims.name},`,
        message: trimmedMessage,
        origin: config.origin,
    })

    await sendEmail(
        {
            ...email,
            to: claims.email,
            replyTo: config.to,
            subject: `Your portfolio inquiry — ${siteConfig.name}`,
        },
        `contact-reply-${createPayloadDigest(`${token}\n${trimmedMessage}`)}`
    )
}

'use client'

import { Button } from '@/components/ui/button'
import { TextLink } from '@/components/ui/text-link'
import { routes } from '@/config/routes'
import { siteConfig } from '@/config/site'
import { replyLimits } from '../schema'
import formStyles from '../styles/contact.module.css'
import replyStyles from '../styles/reply.module.css'
import { FormField } from './form-field'
import { useReplyForm } from './use-reply-form'

const REPLY_TEXTAREA_ROWS = 8

export function ReplyForm() {
    const {
        context,
        isLoaded,
        message,
        feedbackRef,
        state,
        action,
        isPending,
        setMessage,
    } = useReplyForm()

    if (!isLoaded) {
        return (
            <p role="status" className={formStyles.status}>
                Checking your private reply link…
            </p>
        )
    }

    if (!context) {
        return <ReplyUnavailableState />
    }

    return (
        <form action={action} aria-busy={isPending} className={formStyles.form}>
            <div className={replyStyles.recipient}>
                <p className={replyStyles.recipientLabel}>Replying to</p>
                <p className={replyStyles.recipientName}>{context.name}</p>
                <p className={replyStyles.recipientEmail}>{context.email}</p>
            </div>

            {state.status !== 'success' && (
                <>
                    <FormField
                        id="reply-message"
                        name="message"
                        label="Your reply"
                        multiline
                        rows={REPLY_TEXTAREA_ROWS}
                        required
                        minLength={replyLimits.min}
                        maxLength={replyLimits.max}
                        disabled={isPending}
                        value={message}
                        onChange={(event) => setMessage(event.target.value)}
                        placeholder="Write your reply. Your branding will be added automatically."
                    />
                    <ReplyPreview
                        recipientName={context.name}
                        message={message}
                    />
                    <Button
                        type="submit"
                        disabled={isPending}
                        variant="editorialDark"
                        size="pill"
                        className={formStyles.submit}
                    >
                        {isPending ? 'Sending reply…' : 'Send branded reply'}
                    </Button>
                </>
            )}

            {state.message && (
                <p
                    ref={feedbackRef}
                    tabIndex={-1}
                    role={state.status === 'error' ? 'alert' : 'status'}
                    className={`${formStyles.status} ${state.status === 'error' ? formStyles.errorStatus : ''}`}
                >
                    {state.message}
                </p>
            )}

            <p className={formStyles.finePrint}>
                This private link authorizes replies to this recipient. Keep it
                in your inbox. Their responses will go to your configured
                contact inbox.
            </p>
        </form>
    )
}

function ReplyUnavailableState() {
    return (
        <div className={replyStyles.emptyState}>
            <h2>This reply link is unavailable.</h2>
            <p className={formStyles.status}>
                Open the “Reply with branding” link in a recent notification
                email. Links expire after seven days. If a link has expired,
                reply directly from your inbox.
            </p>
            <TextLink href={routes.home}>Back to the portfolio</TextLink>
        </div>
    )
}

interface ReplyPreviewProps {
    recipientName: string
    message: string
}

function ReplyPreview({ recipientName, message }: ReplyPreviewProps) {
    return (
        <details className={replyStyles.preview}>
            <summary className={replyStyles.previewSummary}>
                Preview branded reply
            </summary>
            <div className={replyStyles.previewContent}>
                <div className={replyStyles.previewTop}>
                    <strong>{siteConfig.name}.</strong>
                    <p className={replyStyles.previewKicker}>
                        {siteConfig.tagline}
                    </p>
                </div>
                <div className={replyStyles.previewBody}>
                    <h2>Let’s keep talking.</h2>
                    <p>Hi {recipientName},</p>
                    <p>{message || 'Your reply will appear here.'}</p>
                </div>
            </div>
        </details>
    )
}

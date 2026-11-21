'use client'

import type { RefObject } from 'react'
import { ArrowUpRight, Check, LoaderCircle } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { TextLink } from '@/components/ui/text-link'
import { routes } from '@/config/routes'
import { contactFields } from '../schema'
import styles from '../styles/contact.module.css'
import { FormField } from './form-field'
import { Turnstile } from './turnstile'
import { useContactForm } from './use-contact-form'

export interface ContactFormProps {
    ready: boolean
    siteKey: string
    publicEmail: string | null
}

export function ContactForm({ ready, siteKey, publicEmail }: ContactFormProps) {
    const {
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
    } = useContactForm()

    if (state.status === 'success') {
        return (
            <ContactSuccessState
                feedbackRef={feedbackRef}
                message={state.message}
            />
        )
    }

    return (
        <form
            ref={formRef}
            action={action}
            aria-busy={isPending}
            className={styles.form}
        >
            <fieldset
                disabled={isPending || !ready}
                className={styles.formGrid}
            >
                <legend className="sr-only">
                    Tell me what you’re building
                </legend>
                {contactFields.map((field) => {
                    const control = (
                        <FormField
                            key={field.name}
                            id={`contact-${field.name}`}
                            name={field.name}
                            label={field.label}
                            type={field.type}
                            autoComplete={field.autoComplete}
                            multiline={field.multiline}
                            placeholder={field.placeholder}
                            required={field.required}
                            minLength={field.minLength}
                            maxLength={field.maxLength}
                            value={values[field.name]}
                            onChange={(event) =>
                                updateFieldValue(field.name, event.target.value)
                            }
                            error={state.errors?.[field.name]}
                        />
                    )

                    return field.fullWidth ? (
                        <div key={field.name} className={styles.fullWidth}>
                            {control}
                        </div>
                    ) : (
                        control
                    )
                })}
            </fieldset>

            <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Leave this field empty</label>
                <input
                    id="contact-website"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                />
            </div>

            <div className={styles.formFooter}>
                {ready ? (
                    <Turnstile
                        key={attempt}
                        siteKey={siteKey}
                        onToken={setToken}
                    />
                ) : (
                    <UnavailableNotice publicEmail={publicEmail} />
                )}

                {state.message && (
                    <div
                        ref={feedbackRef}
                        tabIndex={-1}
                        role="alert"
                        className={`${styles.status} ${styles.errorStatus}`}
                    >
                        {state.message}
                    </div>
                )}

                <Button
                    disabled={isPending || !ready || !token}
                    type="submit"
                    variant="editorialDark"
                    size="pill"
                >
                    {isPending ? (
                        <>
                            <LoaderCircle
                                className="animate-spin"
                                aria-hidden="true"
                            />{' '}
                            Sending…
                        </>
                    ) : (
                        <>
                            Send message <ArrowUpRight aria-hidden="true" />
                        </>
                    )}
                </Button>

                <p className={styles.finePrint}>
                    Your details are used to respond to your inquiry. This form
                    uses Resend for email delivery and Cloudflare Turnstile for
                    spam protection.
                </p>
            </div>
        </form>
    )
}

interface ContactSuccessStateProps {
    feedbackRef: RefObject<HTMLDivElement | null>
    message: string
}

function ContactSuccessState({
    feedbackRef,
    message,
}: ContactSuccessStateProps) {
    return (
        <div
            ref={feedbackRef}
            tabIndex={-1}
            role="status"
            className={styles.success}
        >
            <span className={styles.successIcon}>
                <Check aria-hidden="true" />
            </span>
            <h2 className={styles.successTitle}>A conversation started.</h2>
            <p className={styles.status}>{message}</p>
            <Button asChild variant="editorial" size="pill">
                <Link href={routes.schedule}>
                    Book a call <ArrowUpRight aria-hidden="true" />
                </Link>
            </Button>
        </div>
    )
}

function UnavailableNotice({ publicEmail }: { publicEmail: string | null }) {
    return (
        <p role="status" className={styles.status}>
            The message form is temporarily unavailable.{' '}
            {publicEmail ? (
                <TextLink href={`mailto:${publicEmail}`}>
                    Email me directly
                </TextLink>
            ) : (
                <TextLink href={routes.schedule}>
                    Check call availability
                </TextLink>
            )}
            .
        </p>
    )
}

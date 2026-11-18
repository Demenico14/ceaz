"use client"

import { useEffect } from "react"
import Link from "next/link"
import { CheckCircle2 } from "@/components/site/icons"
import { submitContact } from "@/app/actions/contact"
import { contactSchema, contactSubjects } from "@/lib/schemas/contact"
import { HONEYPOT_FIELD } from "@/lib/schemas/common"
import { Turnstile } from "./turnstile"
import { useValidatedForm } from "@/lib/use-validated-form"
import { CheckboxField, ErrorSummary, Honeypot, SelectField, SubmitButton, TextAreaField, TextField } from "./fields"

export function ContactForm() {
  const {
    state,
    errors,
    pending,
    formAction,
    onSubmit,
    onBlur,
    onInput,
    formRef,
    statusRef,
    values: v,
  } = useValidatedForm("contact", contactSchema, submitContact)

  // Links such as /contact?subject=labour-desk open with the right subject chosen.
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("subject")
    const select = formRef.current?.elements.namedItem("subject") as HTMLSelectElement | null
    if (wanted && select && !select.value && contactSubjects.some((s) => s.value === wanted)) select.value = wanted
  }, [formRef])

  if (state.status === "success") {
    return (
      <div ref={statusRef} tabIndex={-1} role="status" className="rounded-lg bg-success-soft p-8 outline-none">
        <CheckCircle2 aria-hidden className="mb-4 h-8 w-8 stroke-[1.25] text-success" />
        <h3 className="mb-3 font-semibold text-2xl">Thank you. Your message has been sent.</h3>
        {state.reference && (
          <p>
            Reference: <strong className="tabular-nums">{state.reference}</strong>
          </p>
        )}
      </div>
    )
  }

  const errorCount = Object.keys(errors).length

  return (
    <form
      ref={formRef}
      action={formAction}
      onSubmit={onSubmit}
      onBlur={onBlur}
      onInput={onInput}
      onChange={onInput}
      noValidate
      className="relative space-y-6"
    >
      <div ref={statusRef} tabIndex={-1} aria-live="assertive" className="outline-none">
        <ErrorSummary count={errorCount} message={state.status === "error" ? state.message : undefined} />
      </div>
      <Honeypot name={HONEYPOT_FIELD} />
      <div className="grid max-w-xl grid-cols-1 gap-6">
        <TextField
          name="name"
          label="Your name"
          required
          autoComplete="name"
          defaultValue={v.name}
          error={errors.name}
        />
        <TextField
          name="organisation"
          label="Organisation"
          autoComplete="organization"
          defaultValue={v.organisation}
          error={errors.organisation}
        />
        <TextField
          name="email"
          label="Email"
          type="email"
          required
          autoComplete="email"
          defaultValue={v.email}
          error={errors.email}
        />
        <TextField
          name="phone"
          label="Phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          defaultValue={v.phone}
          error={errors.phone}
          hint="+263 or 0, e.g. 077 123 4567"
        />
        <SelectField
          name="subject"
          label="Subject"
          required
          options={contactSubjects}
          defaultValue={v.subject}
          error={errors.subject}
        />
        <TextAreaField
          name="message"
          label="Message"
          required
          rows={6}
          defaultValue={v.message}
          error={errors.message}
          hint="Please don't include employees' personal details or disciplinary case papers. An adviser will ask for what they need."
        />
      </div>
      <CheckboxField
        name="consentPrivacy"
        required
        defaultChecked={v.consentPrivacy === "on"}
        error={errors.consentPrivacy}
      >
        I agree that CEAZ may use these details to reply to me, as explained in the{" "}
        <Link href="/privacy" className="text-primary underline underline-offset-4" target="_blank">
          privacy notice<span className="sr-only"> (opens in a new tab)</span>
        </Link>
        .
      </CheckboxField>
      <CheckboxField name="consentUpdates" defaultChecked={v.consentUpdates === "on"}>
        Send me CEAZ news and wage alerts by email. I can unsubscribe at any time. (Optional)
      </CheckboxField>
      {/* Spam check: invisible for almost everyone (components/forms/turnstile.tsx). */}
      <Turnstile action="contact" resetKey={state} />
      <SubmitButton pending={pending}>Send message</SubmitButton>
    </form>
  )
}

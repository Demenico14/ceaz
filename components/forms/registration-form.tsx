"use client"

import { useState } from "react"
import Link from "next/link"
import { CalendarCheck, CheckCircle2 } from "@/components/site/icons"
import { submitRegistration } from "@/app/actions/registration"
import { HONEYPOT_FIELD } from "@/lib/schemas/common"
import { extraPeople, memberOptions, registrationSchema } from "@/lib/schemas/registration"
import { useValidatedForm } from "@/lib/use-validated-form"
import { Turnstile } from "./turnstile"
import { CheckboxField, ErrorSummary, Honeypot, SelectField, SubmitButton, TextAreaField, TextField } from "./fields"

/**
 * Registration form on an event page (events set to "Website form" in the dashboard).
 * Validates in the browser with the server's rules; the server action does the real check.
 */
export function RegistrationForm({
  slug,
  title,
  hasDate,
  waitlist = false,
}: {
  slug: string
  title: string
  /** An "Add to calendar" link only makes sense once the date is fixed. */
  hasDate: boolean
  /** The event is full: the same form joins the waiting list. */
  waitlist?: boolean
}) {
  const { state, errors, pending, formAction, onSubmit, onBlur, onInput, formRef, statusRef, values: v } = useValidatedForm(
    "registration",
    registrationSchema,
    submitRegistration,
  )

  // Live count of name cards: everyone coming, minus the booker when they're attending.
  const [count, setCount] = useState(() => Number(v.attendees ?? 1) || 1)
  const [notAttending, setNotAttending] = useState(v.notAttending === "on")
  const cards = extraPeople(count, notAttending)
  const track = (e: React.FormEvent<HTMLFormElement>) => {
    const t = e.target as HTMLInputElement
    if (t.name === "attendees") setCount(Number(t.value) || 1)
    if (t.name === "notAttending") setNotAttending(t.checked)
  }

  if (state.status === "success") {
    return (
      <div ref={statusRef} tabIndex={-1} role="status" className="rounded-2xl bg-success-soft p-6 outline-none sm:p-8">
        <CheckCircle2 aria-hidden className="mb-4 h-8 w-8 stroke-[1.25] text-success" />
        <h3 className="mb-2 text-2xl font-semibold">{state.waitlisted ? "You\u2019re on the waiting list" : "You\u2019re registered"}</h3>
        <p className="text-[15px] leading-relaxed">
          {state.waitlisted
            ? `${title} is full, so we\u2019ve added you to the waiting list. If a place frees up, CEAZ will contact you to confirm it.`
            : `We\u2019ve saved your place for ${title}.`}
          {state.email ? (
            <>
              {" "}
              A confirmation is on its way to <strong>{state.email}</strong>.
            </>
          ) : null}
        </p>
        {state.reference && (
          <p className="mt-3 text-[15px]">
            Your reference: <strong className="tabular-nums">{state.reference}</strong>
          </p>
        )}
        {hasDate && !state.waitlisted && (
          <a
            href={`/events/${slug}/calendar.ics`}
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-primary/40 bg-card px-5 text-[15px] font-semibold text-primary hover:border-primary"
          >
            <CalendarCheck aria-hidden className="h-5 w-5" />
            Add to calendar
          </a>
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
      onInput={(e) => {
        track(e)
        onInput(e)
      }}
      onChange={(e) => {
        track(e)
        onInput(e)
      }}
      noValidate
      className="relative space-y-6"
    >
      <div ref={statusRef} tabIndex={-1} aria-live="polite" className="outline-none">
        <ErrorSummary count={errorCount} message={state.status === "error" ? state.message : undefined} />
      </div>
      <Honeypot name={HONEYPOT_FIELD} />
      <input type="hidden" name="event" value={slug} />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <TextField name="name" label="Your name" required autoComplete="name" defaultValue={v.name} error={errors.name} />
        <TextField name="jobTitle" label="Job title" autoComplete="organization-title" defaultValue={v.jobTitle} error={errors.jobTitle} />
        <TextField
          name="organisation"
          label="Organisation"
          required
          autoComplete="organization"
          defaultValue={v.organisation}
          error={errors.organisation}
          className="sm:col-span-2"
        />
        <TextField name="email" label="Email" type="email" required autoComplete="email" defaultValue={v.email} error={errors.email} hint="Your confirmation goes here." />
        <TextField
          name="phone"
          label="Phone or WhatsApp"
          type="tel"
          inputMode="tel"
          required
          autoComplete="tel"
          defaultValue={v.phone}
          error={errors.phone}
          hint="Start with +263 or 0, for example 077 123 4567"
        />
        <TextField
          name="attendees"
          label="How many people are coming"
          type="number"
          inputMode="numeric"
          required
          defaultValue={v.attendees ?? "1"}
          error={errors.attendees}
          hint="Including you, if you're attending. Up to 10 per form."
        />
        <SelectField
          name="member"
          label="Is your organisation a CEAZ member?"
          required
          options={memberOptions}
          defaultValue={v.member}
          error={errors.member}
        />
        <div className="sm:col-span-2">
          <CheckboxField name="notAttending" defaultChecked={v.notAttending === "on"}>
            I&rsquo;m registering other people and won&rsquo;t attend myself
          </CheckboxField>
        </div>
        {cards > 0 && (
          <div className="space-y-4 sm:col-span-2">
            <p className="text-[15px] text-muted-foreground">
              Add the name of {cards === 1 ? "the other person" : `each of the other ${cards} people`} attending, as it should appear on the sign-in sheet.
            </p>
            {Array.from({ length: cards }, (_, k) => {
              const i = k + 1
              const label = `Person ${i + (notAttending ? 0 : 1)}`
              return (
                <fieldset key={i} className="rounded-2xl border border-border p-4 sm:p-5">
                  <legend className="px-1 text-[15px] font-semibold">{label}</legend>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <TextField name={`person${i}Name`} label="Full name" required autoComplete="off" defaultValue={v[`person${i}Name`]} error={errors[`person${i}Name`]} className="sm:col-span-2" />
                    <TextField name={`person${i}JobTitle`} label="Job title" autoComplete="off" defaultValue={v[`person${i}JobTitle`]} error={errors[`person${i}JobTitle`]} />
                    <TextField name={`person${i}Email`} label="Email" type="email" autoComplete="off" defaultValue={v[`person${i}Email`]} error={errors[`person${i}Email`]} hint="So we can send them the details." />
                  </div>
                </fieldset>
              )
            })}
          </div>
        )}
        <TextAreaField
          name="needs"
          label="Dietary or access needs"
          rows={3}
          defaultValue={v.needs}
          error={errors.needs}
          hint="For anyone in your group. For example vegetarian meals, or step-free access."
          className="sm:col-span-2"
        />
      </div>
      <CheckboxField name="consentPrivacy" required defaultChecked={v.consentPrivacy === "on"} error={errors.consentPrivacy}>
        I agree that CEAZ may use these details to manage this registration and contact us about this event
        {cards > 0 && ", and the people I've named know I'm registering them"}, as explained in the{" "}
        <Link href="/privacy" className="text-primary underline underline-offset-4" target="_blank">
          privacy notice<span className="sr-only"> (opens in a new tab)</span>
        </Link>
        .
      </CheckboxField>
      <CheckboxField name="consentUpdates" defaultChecked={v.consentUpdates === "on"}>
        Send me CEAZ news and future event invitations by email. I can unsubscribe at any time. (Optional)
      </CheckboxField>
      <Turnstile action="registration" resetKey={state} />
      <SubmitButton pending={pending}>{waitlist ? "Join the waiting list" : "Register"}</SubmitButton>
    </form>
  )
}

"use client"

import { useCallback, useRef, useState, useSyncExternalStore } from "react"
import Link from "next/link"
import { ArrowLeft, ArrowRight, CheckCircle2 } from "@/components/site/icons"
import { submitMembership } from "@/app/actions/membership"
import { classOptions, heardAboutOptions, sectorOptions } from "@/content/membership"
import { site } from "@/content/site"
import { membershipSchema } from "@/lib/schemas/membership"
import { HONEYPOT_FIELD } from "@/lib/schemas/common"
import { useValidatedForm } from "@/lib/use-validated-form"
import { cn } from "@/lib/utils"
import {
  CheckboxField,
  ErrorSummary,
  Fieldset,
  Honeypot,
  NextButton,
  SecondaryButton,
  SelectField,
  SubmitButton,
  TextAreaField,
  TextField,
} from "./fields"

/**
 * The form is long (15 fields), so it is split into three short steps with a
 * progress bar (UI Design Principles: "break down a long form into small pieces").
 * Each step is checked before moving on. Without JavaScript, every step shows
 * on one page and the form still submits.
 */
const STEPS = [
  {
    title: "Your organisation",
    fields: [
      "organisationName",
      "tradingName",
      "sector",
      "establishmentClass",
      "employees",
      "necRegistration",
      "city",
      "physicalAddress",
    ],
  },
  { title: "Contact person", fields: ["contactName", "jobTitle", "email", "phone", "whatsapp", "heardAbout"] },
  { title: "Check and send", fields: ["consentPrivacy", "consentUpdates"] },
] as const

const subscribeNoop = () => () => {}

/** Optional answers are only listed on the review step when filled in. */
const OPTIONAL_REVIEW = ["Trading name", "NEC number", "WhatsApp", "Heard about CEAZ"]

function optionLabel(options: readonly { value: string; label: string }[], value?: string) {
  return options.find((o) => o.value === value)?.label ?? value
}

export function MembershipForm() {
  const [step, setStep] = useState(0)
  const [summary, setSummary] = useState<Record<string, string>>({})
  const progressRef = useRef<HTMLParagraphElement>(null)
  // True once JavaScript is running; before that, all steps show.
  const enhanced = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  )

  const jumpToFirstInvalid = useCallback((fields: string[]) => {
    const i = STEPS.findIndex((s) => s.fields.some((f) => fields.includes(f)))
    if (i >= 0) setStep(i)
  }, [])

  const {
    state,
    errors,
    pending,
    formAction,
    onSubmit,
    onBlur,
    onInput,
    validateFields,
    readValues,
    formRef,
    statusRef,
    values: v,
  } = useValidatedForm("membership", membershipSchema, submitMembership, { onInvalid: jumpToFirstInvalid })

  function goTo(next: number) {
    setStep(next)
    // Jump (not smooth-scroll) to the top of the new step: the step swap changes the page
    // height, which cancels smooth scrolling, especially on phones.
    requestAnimationFrame(() => {
      progressRef.current?.scrollIntoView({ behavior: "instant", block: "start" })
      progressRef.current?.focus({ preventScroll: true })
    })
  }

  function onContinue() {
    if (!validateFields([...STEPS[step].fields])) return
    if (step + 1 === STEPS.length - 1) setSummary(readValues())
    goTo(step + 1)
  }

  if (state.status === "success") {
    return (
      <div ref={statusRef} tabIndex={-1} role="status" className="rounded-lg bg-success-soft p-8 outline-none lg:p-12">
        <CheckCircle2 aria-hidden className="mb-6 h-10 w-10 text-success" />
        <h3 className="mb-4 text-2xl lg:text-3xl">Thank you. Your application has been sent.</h3>
        {state.reference && (
          <p className="mb-4">
            Your reference is <strong className="tabular-nums">{state.reference}</strong>. Please quote it if you
            contact us.
          </p>
        )}
        <p className="leading-relaxed text-foreground/85">
          CEAZ will review your details and contact you. For invoices and payment, email{" "}
          <a href={`mailto:${site.emails.accounts}`} className="text-primary underline underline-offset-4">
            {site.emails.accounts}
          </a>
          .
        </p>
      </div>
    )
  }

  const errorCount = Object.keys(errors).length
  const isLast = step === STEPS.length - 1
  const show = (i: number) => !enhanced || step === i

  return (
    <form
      ref={formRef}
      action={formAction}
      onSubmit={onSubmit}
      onBlur={onBlur}
      onInput={onInput}
      onChange={onInput}
      noValidate
      className="relative space-y-8"
      aria-describedby="membership-form-note"
    >
      {enhanced && (
        <div>
          <p
            ref={progressRef}
            tabIndex={-1}
            aria-live="polite"
            className="mb-3 scroll-mt-28 text-[15px] font-medium text-muted-foreground outline-none"
          >
            Step {step + 1} of {STEPS.length}: <span className="text-foreground">{STEPS[step].title}</span>
            {step + 1 < STEPS.length && (
              <span className="block text-sm font-normal sm:hidden">Next: {STEPS[step + 1].title}</span>
            )}
          </p>
          <ol className="grid grid-cols-3 gap-2" aria-label="Progress">
            {STEPS.map((s, i) => (
              <li key={s.title}>
                <span
                  aria-hidden
                  className={cn(
                    "block h-1.5 rounded-full transition-colors duration-300",
                    i <= step ? "bg-primary" : "bg-tint-strong",
                  )}
                />
                <span
                  className={cn("mt-2 hidden text-sm sm:block", i === step ? "font-medium" : "text-muted-foreground")}
                >
                  <span className="sr-only">{i < step ? "Completed: " : i === step ? "Current: " : "Next: "}</span>
                  {s.title}
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}

      <p id="membership-form-note" className="text-sm text-muted-foreground">
        All fields are required unless marked optional.
      </p>

      <div ref={statusRef} tabIndex={-1} aria-live="assertive" className="outline-none">
        <ErrorSummary count={errorCount} message={state.status === "error" ? state.message : undefined} />
      </div>

      <Honeypot name={HONEYPOT_FIELD} />

      <Fieldset legend="Your organisation" hidden={!show(0)} className="border-t-0 pt-0">
        <TextField
          name="organisationName"
          label="Organisation name"
          required
          autoComplete="organization"
          defaultValue={v.organisationName}
          error={errors.organisationName}
          hint="The registered company name."
        />
        <TextField
          name="tradingName"
          label="Trading name"
          defaultValue={v.tradingName}
          error={errors.tradingName}
          hint="If you trade under a different name."
        />
        <SelectField
          name="sector"
          label="Sector"
          required
          options={sectorOptions}
          defaultValue={v.sector}
          error={errors.sector}
        />
        <SelectField
          name="establishmentClass"
          label="Establishment class"
          required
          options={classOptions}
          defaultValue={v.establishmentClass}
          error={errors.establishmentClass}
          hint="Class 1A, 1 or 2 under the industry agreement. Choose “Not sure” if you don't know."
        />
        <TextField
          name="employees"
          label="Number of employees"
          type="number"
          inputMode="numeric"
          required
          defaultValue={v.employees}
          error={errors.employees}
          hint="We use this to suggest the right membership category."
        />
        <TextField
          name="necRegistration"
          label="NEC registration number"
          defaultValue={v.necRegistration}
          error={errors.necRegistration}
        />
        <TextField
          name="city"
          label="City or town"
          required
          autoComplete="address-level2"
          defaultValue={v.city}
          error={errors.city}
        />
        <TextAreaField
          name="physicalAddress"
          label="Physical address"
          required
          rows={3}
          defaultValue={v.physicalAddress}
          error={errors.physicalAddress}
        />
      </Fieldset>

      <Fieldset legend="Contact person" hidden={!show(1)} className={enhanced ? "border-t-0 pt-0" : undefined}>
        <TextField
          name="contactName"
          label="Full name"
          required
          autoComplete="name"
          defaultValue={v.contactName}
          error={errors.contactName}
        />
        <TextField
          name="jobTitle"
          label="Job title"
          required
          autoComplete="organization-title"
          defaultValue={v.jobTitle}
          error={errors.jobTitle}
        />
        <TextField
          name="email"
          label="Email"
          type="email"
          required
          autoComplete="email"
          defaultValue={v.email}
          error={errors.email}
          hint="We'll send your membership decision and invoice here."
        />
        <TextField
          name="phone"
          label="Phone"
          type="tel"
          required
          autoComplete="tel"
          inputMode="tel"
          defaultValue={v.phone}
          error={errors.phone}
          hint="So we can call about your application. Start with +263 or 0, e.g. 0242 704658."
        />
        <TextField
          name="whatsapp"
          label="WhatsApp number"
          type="tel"
          inputMode="tel"
          defaultValue={v.whatsapp}
          error={errors.whatsapp}
          hint="Only used for wage alerts if you opt in. A mobile number, e.g. 077 123 4567."
        />
        <SelectField
          name="heardAbout"
          label="How did you hear about CEAZ?"
          options={heardAboutOptions}
          defaultValue={v.heardAbout}
          error={errors.heardAbout}
        />
      </Fieldset>

      <Fieldset legend="Check and send" hidden={!show(2)} className={enhanced ? "border-t-0 pt-0" : undefined}>
        {enhanced && (
          <dl className="divide-y divide-border rounded-lg bg-muted px-5 text-[15px]">
            {(
              [
                ["Organisation", summary.organisationName, 0],
                ["Trading name", summary.tradingName, 0],
                ["Sector", optionLabel(sectorOptions, summary.sector), 0],
                ["Class", optionLabel(classOptions, summary.establishmentClass), 0],
                ["Employees", summary.employees, 0],
                ["NEC number", summary.necRegistration, 0],
                ["City or town", summary.city, 0],
                ["Address", summary.physicalAddress, 0],
                ["Contact", [summary.contactName, summary.jobTitle].filter(Boolean).join(", "), 1],
                ["Email", summary.email, 1],
                ["Phone", summary.phone, 1],
                ["WhatsApp", summary.whatsapp, 1],
                ["Heard about CEAZ", optionLabel(heardAboutOptions, summary.heardAbout), 1],
              ] as [string, string | undefined, number][]
            )
              .filter(([label, value]) => Boolean(value) || !OPTIONAL_REVIEW.includes(label))
              .map(([label, value, target]) => (
                <div key={label} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-3">
                  <dt className="w-36 shrink-0 text-muted-foreground">{label}</dt>
                  <dd className="min-w-0 flex-1 break-words font-medium">{value || "—"}</dd>
                  <dd>
                    <button
                      type="button"
                      onClick={() => goTo(target)}
                      className="inline-flex min-h-11 min-w-11 items-center justify-center px-2 text-sm font-medium text-primary underline underline-offset-4 hover:no-underline"
                    >
                      Edit<span className="sr-only"> {label}</span>
                    </button>
                  </dd>
                </div>
              ))}
          </dl>
        )}
        <CheckboxField
          name="consentPrivacy"
          required
          defaultChecked={v.consentPrivacy === "on"}
          error={errors.consentPrivacy}
        >
          I agree that CEAZ may use these details to process this application, as explained in the{" "}
          <Link href="/privacy" className="text-primary underline underline-offset-4" target="_blank">
            privacy notice<span className="sr-only"> (opens in a new tab)</span>
          </Link>
          .
        </CheckboxField>
        <CheckboxField name="consentUpdates" defaultChecked={v.consentUpdates === "on"}>
          Send me CEAZ news and wage alerts by email or WhatsApp. I can unsubscribe at any time. (Optional)
        </CheckboxField>
      </Fieldset>

      <div className="flex flex-col gap-4 border-t border-border pt-8">
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          {enhanced && step > 0 ? (
            <SecondaryButton onClick={() => goTo(step - 1)}>
              <ArrowLeft aria-hidden className="h-5 w-5" />
              Back
            </SecondaryButton>
          ) : (
            <span className="hidden sm:block" />
          )}
          {enhanced && !isLast ? (
            <NextButton onClick={onContinue}>
              Continue to {STEPS[step + 1].title.toLowerCase()}
              <ArrowRight aria-hidden className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
            </NextButton>
          ) : (
            <SubmitButton pending={pending}>Send application</SubmitButton>
          )}
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          After you send this, CEAZ reviews your application and contacts you about fees and an invoice. Your answers
          are not stored in your browser.
        </p>
      </div>
    </form>
  )
}

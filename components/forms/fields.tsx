"use client"

import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"
import { ELAPSED_FIELD } from "@/lib/schemas/common"
import { BreathingDot } from "@/components/site/breathing-loader"
import { ChevronDown } from "@/components/site/icons"

/**
 * Accessible form fields in the template's checkout style: small labels,
 * thin inputs, errors linked with aria-describedby.
 */

const inputCls =
  "mt-2 block min-h-12 w-full rounded-md border border-input bg-card px-4 py-2.5 text-base text-foreground placeholder:text-muted-foreground transition-[border-color,box-shadow] duration-150 hover:border-muted-foreground focus:border-primary focus:shadow-[0_0_0_3px_rgb(95_4_3/0.16)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary aria-[invalid=true]:border-destructive aria-[invalid=true]:shadow-[0_0_0_3px_rgb(194_65_12/0.14)]"

type Common = {
  name: string
  label: string
  error?: string
  hint?: string
  required?: boolean
  defaultValue?: string
  className?: string
}

function Label({ htmlFor, label, required }: { htmlFor: string; label: string; required?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="block text-[15px] font-medium">
      {label}
      {!required && <span className="font-normal text-muted-foreground"> (optional)</span>}
    </label>
  )
}

function Help({ id, hint, error }: { id: string; hint?: string; error?: string }) {
  return (
    <>
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-destructive">
          {error}
        </p>
      )}
    </>
  )
}

function describedBy(id: string, hint?: string, error?: string) {
  return [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined
}

export function TextField({
  name,
  label,
  error,
  hint,
  required,
  defaultValue,
  className,
  type = "text",
  autoComplete,
  inputMode,
}: Common & {
  type?: "text" | "email" | "tel" | "number"
  autoComplete?: string
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"]
}) {
  const id = `f-${name}`
  return (
    <div className={className}>
      <Label htmlFor={id} label={label} required={required} />
      <input
        id={id}
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
        autoComplete={autoComplete}
        inputMode={inputMode}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={inputCls}
        {...(type === "number" ? { min: 1, step: 1 } : {})}
      />
      <Help id={id} hint={hint} error={error} />
    </div>
  )
}

export function TextAreaField({
  name,
  label,
  error,
  hint,
  required,
  defaultValue,
  className,
  rows = 4,
}: Common & { rows?: number }) {
  const id = `f-${name}`
  return (
    <div className={className}>
      <Label htmlFor={id} label={label} required={required} />
      <textarea
        id={id}
        name={name}
        rows={rows}
        required={required}
        defaultValue={defaultValue}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={cn(inputCls, "min-h-28 resize-y")}
      />
      <Help id={id} hint={hint} error={error} />
    </div>
  )
}

export function SelectField({
  name,
  label,
  error,
  hint,
  required,
  defaultValue,
  className,
  options,
  placeholder = "Choose…",
}: Common & { options: readonly { value: string; label: string }[]; placeholder?: string }) {
  const id = `f-${name}`
  return (
    <div className={className}>
      <Label htmlFor={id} label={label} required={required} />
      <div className="relative">
        <select
          id={id}
          name={name}
          required={required}
          defaultValue={defaultValue ?? ""}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, hint, error)}
          className={cn(inputCls, "appearance-none pr-11")}
        >
          <option value="">{placeholder}</option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-4 mt-1 h-5 w-5 -translate-y-1/2 text-primary"
        />
      </div>
      <Help id={id} hint={hint} error={error} />
    </div>
  )
}

export function CheckboxField({
  name,
  children,
  error,
  required,
  defaultChecked,
}: {
  name: string
  children: React.ReactNode
  error?: string
  required?: boolean
  defaultChecked?: boolean
}) {
  const id = `f-${name}`
  return (
    <div>
      <div className="flex items-start gap-3">
        <input
          id={id}
          name={name}
          type="checkbox"
          required={required}
          defaultChecked={defaultChecked}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-0.5 h-5 w-5 shrink-0 rounded accent-[var(--primary)]"
        />
        <label htmlFor={id} className="text-[15px] leading-relaxed">
          {children}
        </label>
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 pl-8 text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}

/** Hidden from people and screen readers; bots tend to fill it in. */
export function Honeypot({ name }: { name: string }) {
  // Records how long the form was open; the server treats sub-2.5s submissions as bots.
  const elapsedRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const started = performance.now()
    const input = elapsedRef.current
    const form = input?.form
    if (!input || !form) return
    const stamp = () => {
      input.value = String(Math.round(performance.now() - started))
    }
    form.addEventListener("submit", stamp, true)
    form.addEventListener("formdata", stamp, true)
    return () => {
      form.removeEventListener("submit", stamp, true)
      form.removeEventListener("formdata", stamp, true)
    }
  }, [])
  return (
    <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label htmlFor={`f-${name}`}>Leave this field empty</label>
      <input id={`f-${name}`} name={name} type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      <input ref={elapsedRef} type="hidden" name={ELAPSED_FIELD} defaultValue="" />
    </div>
  )
}

export function Fieldset({
  legend,
  children,
  className,
  hidden,
  id,
}: {
  legend: string
  children: React.ReactNode
  className?: string
  /** Hidden fields still submit with the form; used for multi-step forms. */
  hidden?: boolean
  id?: string
}) {
  return (
    <fieldset id={id} hidden={hidden} className={cn("step-in border-t border-border pt-8", className)}>
      <legend className="float-left mb-6 w-full text-xl font-semibold">{legend}</legend>
      <div className="clear-both grid max-w-xl grid-cols-1 gap-6">{children}</div>
    </fieldset>
  )
}

/** Secondary action, e.g. "Back". Placed left of the primary button. */
export function SecondaryButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md border border-primary/40 px-6 text-base font-semibold text-primary transition-colors hover:border-primary hover:bg-tint sm:w-auto"
    >
      {children}
    </button>
  )
}

/** Primary non-submit action, e.g. "Continue". */
export function NextButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-primary px-8 text-base font-semibold text-primary-foreground shadow-button transition-colors hover:bg-primary-hover sm:w-auto"
    >
      {children}
    </button>
  )
}

export function SubmitButton({ pending, children }: { pending: boolean; children: React.ReactNode }) {
  return (
    <button
      type="submit"
      disabled={pending}
      aria-disabled={pending}
      className="inline-flex min-h-12 w-full items-center justify-center rounded-md bg-primary px-8 text-base font-semibold text-primary-foreground shadow-button transition-colors hover:bg-primary-hover disabled:opacity-60 sm:w-auto"
    >
      {pending ? (
        <>
          <BreathingDot className="mr-2.5" />
          Sending…
        </>
      ) : (
        children
      )}
    </button>
  )
}

/**
 * One error summary for every form, announced once by the parent's
 * aria-live region (so no role="alert" here, which would read it twice).
 */
export function ErrorSummary({ count, message }: { count: number; message?: string }) {
  if (count === 0 && !message) return null
  // The server's own explanation (e.g. "already registered", "join the waiting list") is shown
  // alongside the count, unless it only repeats "check the highlighted fields" (WCAG 3.3.3).
  const extra = count > 0 && message && !/check the highlighted fields/i.test(message) ? message : null
  return (
    <div className="rounded-md bg-error-soft p-4 text-[15px] text-destructive">
      <p>
        {count > 0
          ? `${count === 1 ? "One answer needs" : `${count} answers need`} your attention. Please check the highlighted ${
              count === 1 ? "field" : "fields"
            }.`
          : message}
      </p>
      {extra && <p className="mt-2">{extra}</p>}
    </div>
  )
}

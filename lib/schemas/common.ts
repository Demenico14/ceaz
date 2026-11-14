import { z } from "zod"

/** Removes spaces, dashes, dots and brackets, and turns a leading 00263 into +263. */
export function normalisePhone(value: string): string {
  const v = value.replace(/[\s\-().]/g, "")
  return v.startsWith("00263") ? "+" + v.slice(2) : v
}

/** Any Zimbabwe number: +263 or 0, then the area or mobile code. E.g. 0242 704658, +263 77 123 4567. */
export const ZW_PHONE = /^(?:\+263|0)[2-9]\d{7,9}$/
/** Zimbabwe mobile number: +263 7x… or 07x…, e.g. 0771 234 567. */
export const ZW_MOBILE = /^(?:\+263|0)7[1-9]\d{7}$/

export const phoneField = z
  .string()
  .trim()
  .min(1, "Enter a phone number")
  .transform(normalisePhone)
  .refine((v) => ZW_PHONE.test(v), "Enter a Zimbabwe number starting +263 or 0, e.g. 0242 704658 or 077 123 4567")

export const optionalMobileField = z
  .string()
  .trim()
  .transform(normalisePhone)
  .refine(
    (v) => v === "" || ZW_MOBILE.test(v),
    "Enter a Zimbabwe mobile number starting +263 7 or 07, e.g. 077 123 4567",
  )
  .transform((v) => v || undefined)

export function requiredText(label: string, min: number, max: number) {
  return z
    .string({ error: `Enter ${label}` })
    .trim()
    .min(min, min <= 1 ? `Enter ${label}` : `Enter ${label} (at least ${min} characters)`)
    .max(max, `Keep ${label} under ${max} characters`)
}

export function optionalText(label: string, max: number) {
  return z
    .string()
    .trim()
    .max(max, `Keep ${label} under ${max} characters`)
    .optional()
    .transform((v) => v || undefined)
}

export const emailField = z
  .string()
  .trim()
  .min(1, "Enter an email address")
  .email("Enter a valid email address, like name@company.co.zw")
  .max(200)

/** A checkbox that must be ticked. Browsers send "on" when ticked and nothing when not. */
export function requiredCheckbox(message: string) {
  return z.literal("on", { error: message }).transform(() => true as const)
}

export const optionalCheckbox = z
  .literal("on")
  .optional()
  .transform((v) => v === "on")

/** Field-name → first error message, for showing next to each input. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {}
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form")
    if (!out[key]) out[key] = issue.message
  }
  return out
}

/** Name of the hidden honeypot field. Real people never fill it in. */
export const HONEYPOT_FIELD = "company_website"

/** Hidden field: milliseconds the form was open before submitting (set in the browser). */
export const ELAPSED_FIELD = "form_elapsed_ms"

/** Real people take longer than this to fill in a form; bots usually don't. */
export const MIN_FILL_MS = 2500

/**
 * True when a submission looks automated: the honeypot is filled, or the form
 * was sent faster than a person could. An empty timing value (no JavaScript)
 * is allowed, so the forms still work without scripts.
 */
export function looksLikeBot(raw: Record<string, string>): boolean {
  if (raw[HONEYPOT_FIELD]) return true
  const value = raw[ELAPSED_FIELD]
  if (value === undefined || value === "") return false
  const elapsed = Number(value)
  return !Number.isFinite(elapsed) || elapsed < MIN_FILL_MS
}

export type FormState = {
  status: "idle" | "success" | "error"
  message?: string
  fieldErrors?: Record<string, string>
  /** Echoed back on error so the visitor does not lose what they typed. */
  values?: Record<string, string>
  reference?: string
}

export const initialFormState: FormState = { status: "idle" }

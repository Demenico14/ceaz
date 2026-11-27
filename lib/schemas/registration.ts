import { z } from "zod"
import { emailField, optionalCheckbox, optionalText, phoneField, requiredCheckbox, requiredText } from "./common.ts"

export const memberOptions = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
  { value: "unsure", label: "Not sure" },
] as const

/** Most people one form can book; a larger group sends a second form. */
export const MAX_ATTENDEES = 10

/** Fields for each extra person on a group booking: person1Name, person1JobTitle, person1Email … person10*. */
const personFields = Object.fromEntries(
  Array.from({ length: MAX_ATTENDEES }, (_, i) => [
    [`person${i + 1}Name`, z.string().trim().max(120, "Keep the name under 120 characters").optional()],
    [`person${i + 1}JobTitle`, z.string().trim().max(120, "Keep the job title under 120 characters").optional()],
    [`person${i + 1}Email`, z.string().trim().max(200).optional()],
  ]).flat(),
) as Record<string, z.ZodOptional<z.ZodString>>

/** How many name cards the form shows: everyone coming, minus the booker when they're attending. */
export function extraPeople(attendees: number, notAttending: boolean) {
  const n = Number.isFinite(attendees) ? Math.min(Math.max(Math.trunc(attendees), 1), MAX_ATTENDEES) : 1
  return notAttending ? n : n - 1
}

export type Person = { name: string; jobTitle?: string; email?: string }

/**
 * Event registration form. Shared by the browser (instant feedback) and the server action (the real check).
 * The booker's details come once; each other person attending needs a name (job title and email optional).
 */
const bookingSchema = z.object({
  event: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "This form is out of date. Reload the page."),
  name: requiredText("your name", 2, 120),
  organisation: requiredText("your organisation", 2, 160),
  jobTitle: optionalText("your job title", 120),
  email: emailField,
  phone: phoneField,
  attendees: z.coerce
    .number({ error: "Enter how many people are coming, as a number" })
    .int("Enter a whole number")
    .min(1, "At least 1 person")
    .max(MAX_ATTENDEES, `Up to ${MAX_ATTENDEES} people per form. For a larger group, send a second form for the others.`),
  member: z.enum(["yes", "no", "unsure"], { error: "Choose whether your organisation is a CEAZ member" }),
  needs: optionalText("dietary or access needs", 500),
  consentPrivacy: requiredCheckbox("You must agree to the privacy notice so we can register you"),
  consentUpdates: optionalCheckbox,
  /** Ticked when the booker is registering others and won't attend themselves. */
  notAttending: optionalCheckbox,
  ...personFields,
})

/**
 * Each other person's name (and optional email), checked on the raw form beside the booking
 * fields, so every missing name shows at the same time as any other error.
 */
const peopleCheck = z.looseObject({}).superRefine((raw, ctx) => {
  const rec = raw as Record<string, unknown>
  const notAttending = rec.notAttending === "on" || rec.notAttending === true
  const n = extraPeople(Number(rec.attendees) || 1, notAttending)
  for (let i = 1; i <= n; i++) {
    const name = String(rec[`person${i}Name`] ?? "").trim()
    if (name.length < 2) ctx.addIssue({ code: "custom", path: [`person${i}Name`], message: `Enter the full name of person ${i + (notAttending ? 0 : 1)}` })
    const email = String(rec[`person${i}Email`] ?? "").trim()
    if (email && !z.email().safeParse(email).success) ctx.addIssue({ code: "custom", path: [`person${i}Email`], message: "Enter a valid email address, or leave it empty" })
  }
})

/**
 * Both checks run on the raw form and their errors are reported together; the cleaned-up
 * values (numbers, true/false, normalised phone) come from the booking check alone.
 * Not z.intersection: that merges both checks' outputs and throws ("Unmergable intersection")
 * when one has converted a value the other left as typed, e.g. attendees "2" → 2.
 */
export const registrationSchema = z.unknown().transform((raw, ctx) => {
  const booking = bookingSchema.safeParse(raw)
  const people = peopleCheck.safeParse(raw)
  const issues = [...(booking.success ? [] : booking.error.issues), ...(people.success ? [] : people.error.issues)]
  for (const issue of issues) ctx.addIssue({ code: "custom", path: issue.path, message: issue.message })
  if (!booking.success || issues.length) return z.NEVER
  const r = booking.data
  const rec = r as unknown as Record<string, string | undefined>
  const others: Person[] = Array.from({ length: extraPeople(r.attendees, r.notAttending) }, (_, k) => ({
    name: rec[`person${k + 1}Name`]!,
    jobTitle: rec[`person${k + 1}JobTitle`] || undefined,
    email: rec[`person${k + 1}Email`]?.toLowerCase() || undefined,
  }))
  const booker: Person = { name: r.name, jobTitle: r.jobTitle, email: r.email.toLowerCase() }
  return { ...r, people: r.notAttending ? others : [booker, ...others] }
})

export type Registration = z.output<typeof registrationSchema>

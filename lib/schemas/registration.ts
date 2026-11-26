import { z } from "zod"
import { emailField, optionalCheckbox, optionalText, phoneField, requiredCheckbox, requiredText } from "./common"

export const memberOptions = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
  { value: "unsure", label: "Not sure" },
] as const

/** Most people one form can book; bigger groups email the office. */
export const MAX_ATTENDEES = 10

/** Event registration form. Shared by the browser (instant feedback) and the server action (the real check). */
export const registrationSchema = z.object({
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
    .max(MAX_ATTENDEES, `Up to ${MAX_ATTENDEES} people per form. For a larger group, email us.`),
  member: z.enum(["yes", "no", "unsure"], { error: "Choose whether your organisation is a CEAZ member" }),
  needs: optionalText("dietary or access needs", 500),
  consentPrivacy: requiredCheckbox("You must agree to the privacy notice so we can register you"),
  consentUpdates: optionalCheckbox,
})

export type Registration = z.output<typeof registrationSchema>

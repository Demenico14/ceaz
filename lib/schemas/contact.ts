import { z } from "zod"
import { emailField, normalisePhone, optionalCheckbox, optionalText, requiredCheckbox, requiredText, ZW_PHONE } from "./common"

export const contactSubjects = [
  { value: "general", label: "General enquiry" },
  { value: "membership", label: "Membership and fees" },
  { value: "labour-desk", label: "Labour Desk question" },
  { value: "events", label: "Events and training" },
  { value: "media", label: "Media" },
  { value: "other", label: "Other" },
] as const

export const contactSchema = z.object({
  name: requiredText("your name", 2, 100),
  organisation: optionalText("the organisation name", 150),
  email: emailField,
  phone: z
    .string()
    .trim()
    .transform(normalisePhone)
    .refine((v) => v === "" || ZW_PHONE.test(v), "Enter a Zimbabwe number starting +263 or 0, or leave blank")
    .transform((v) => v || undefined),
  subject: z.enum(contactSubjects.map((s) => s.value) as [string, ...string[]], {
    error: "Choose a subject",
  }),
  message: requiredText("your message", 10, 3000),
  consentPrivacy: requiredCheckbox("You must agree to the privacy notice so we can reply"),
  /** Optional, unticked by default: news and wage alerts by email. */
  consentUpdates: optionalCheckbox,
})

export type ContactMessage = z.infer<typeof contactSchema>

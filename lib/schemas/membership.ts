import { z } from "zod"
import { classOptions, heardAboutOptions, sectorOptions } from "@/content/membership"
import {
  emailField,
  optionalCheckbox,
  optionalMobileField,
  optionalText,
  phoneField,
  requiredCheckbox,
  requiredText,
} from "./common"

const values = <T extends readonly { value: string }[]>(opts: T) =>
  opts.map((o) => o.value) as unknown as [T[number]["value"], ...T[number]["value"][]]

/** Shared by the browser (instant feedback) and the server action (the real check). */
export const membershipSchema = z.object({
  organisationName: requiredText("the organisation's registered name", 2, 150),
  tradingName: optionalText("the trading name", 150),
  sector: z.enum(values(sectorOptions), { error: "Choose your sector" }),
  establishmentClass: z.enum(values(classOptions), { error: "Choose a class, or 'Not sure'" }),
  employees: z.coerce
    .number({ error: "Enter the number of employees as a number" })
    .int("Enter a whole number")
    .min(1, "Enter at least 1 employee")
    .max(100000, "Check the number of employees"),
  city: requiredText("the city or town", 2, 80),
  physicalAddress: requiredText("the physical address", 5, 300),
  contactName: requiredText("the contact person's name", 2, 100),
  jobTitle: requiredText("the contact person's job title", 2, 100),
  email: emailField,
  phone: phoneField,
  whatsapp: optionalMobileField,
  necRegistration: optionalText("the NEC registration number", 50),
  heardAbout: z
    .enum(values(heardAboutOptions))
    .optional()
    .or(z.literal("").transform(() => undefined)),
  consentPrivacy: requiredCheckbox("You must agree to the privacy notice before we can process your application"),
  consentUpdates: optionalCheckbox,
})

export type MembershipApplication = z.infer<typeof membershipSchema>

import { z } from "zod"
import { site } from "@/content/site"
import { conditions as defaultConditionGroups, conditionsSource } from "@/content/conditions"
import { compliance as defaultComplianceItems } from "@/content/compliance"

/**
 * Site settings edited by admins in the dashboard and read by the website:
 * contact details, the Labour Desk conditions summary and the compliance
 * guide. Each is stored as one validated record (table "settings"); the
 * values in content/*.ts are the starting text and the fallback.
 * Shared by the server (validation) and the dashboard editors, so no
 * server-only imports here.
 */

const text = (max: number) => z.string().trim().max(max)
const email = z.string().trim().email("Enter a valid email address")
const httpsUrl = z
  .string()
  .trim()
  .refine((v) => v === "" || /^https:\/\/[^\s]+$/.test(v), "Use a full web address starting https://")

/* ------------------------------------------------------------ contact details */

export const contactSchema = z.object({
  emails: z.object({ general: email, accounts: email }),
  phones: z.array(text(30)).transform((v) => v.filter(Boolean)).pipe(z.array(z.string()).min(1, "Add at least one phone number")),
  address: z.object({
    lines: z.array(text(80)).transform((v) => v.filter(Boolean)).pipe(z.array(z.string()).min(1, "Add the street address")),
    city: text(40).min(2, "Add the city"),
    country: text(40).min(2),
  }),
  officeHours: text(80).min(3, "Add the office hours"),
  openingHours: z.object({
    days: z.array(z.enum(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"])).min(1, "Choose at least one open day"),
    opens: z.string().regex(/^\d{2}:\d{2}$/, "Use the 24-hour clock, e.g. 08:00"),
    closes: z.string().regex(/^\d{2}:\d{2}$/, "Use the 24-hour clock, e.g. 16:30"),
  }),
  mapEmbedUrl: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || /^https:\/\/(www\.google\.com\/maps\/embed|maps\.google\.com\/maps\?)/.test(v),
      "Use a Google Maps embed address (Share → Embed a map → copy the src)",
    )
    .transform((v) => v || null),
  dpo: z.object({ name: text(80), email: z.union([z.literal(""), email]) }),
  potrazLicence: text(60),
})
export type Contact = z.output<typeof contactSchema>

export const defaultContact: Contact = {
  emails: { ...site.emails },
  phones: [...site.phones],
  address: { lines: [...site.address.lines], city: site.address.city, country: site.address.country },
  officeHours: site.officeHours,
  openingHours: {
    days: [...site.openingHours.days] as Contact["openingHours"]["days"],
    opens: site.openingHours.opens,
    closes: site.openingHours.closes,
  },
  mapEmbedUrl: site.mapEmbedUrl,
  // Empty until CEAZ supplies them; the website shows "[CEAZ to supply: …]" meanwhile.
  dpo: { name: "", email: "" },
  potrazLicence: "",
}

/* ------------------------------------------------------------ conditions summary */

export const conditionsSchema = z.object({
  source: text(200).min(3, "Name the Statutory Instrument the summary is based on"),
  groups: z
    .array(
      z.object({
        id: z.string().regex(/^[a-z0-9-]{1,40}$/),
        title: text(80).min(2, "Every group needs a heading"),
        intro: text(400),
        items: z.array(
          z.object({
            label: text(100).min(1, "Every row needs a label"),
            value: text(200).min(1, "Every row needs a value"),
            note: text(400),
          }),
        ),
      }),
    )
    .max(20),
})
export type Conditions = z.output<typeof conditionsSchema>

export const defaultConditions: Conditions = {
  source: conditionsSource,
  groups: defaultConditionGroups.map((g) => ({
    id: g.id,
    title: g.title,
    intro: g.intro ?? "",
    items: g.items.map((i) => ({ label: i.label, value: i.value, note: i.note ?? "" })),
  })),
}

/* ------------------------------------------------------------ compliance guide */

export const complianceGroupIds = ["labour", "tax", "licensing"] as const

export const complianceSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.string().regex(/^[a-z0-9-]{1,48}$/),
        group: z.enum(complianceGroupIds),
        title: text(120).min(2, "Every obligation needs a title"),
        body: text(600).min(2, "Add a short explanation"),
        points: z.array(text(300)).transform((v) => v.filter(Boolean)),
        rate: text(200),
        verified: z.boolean(),
        sourceLabel: text(150),
        sourceUrl: httpsUrl,
      }),
    )
    .max(40),
})
export type Compliance = z.output<typeof complianceSchema>

export const defaultCompliance: Compliance = {
  items: defaultComplianceItems.map((c) => ({
    id: c.id,
    group: c.group,
    title: c.title,
    body: c.body,
    points: c.points ?? [],
    rate: c.rate?.value ?? "",
    verified: c.rate?.verified ?? false,
    sourceLabel: c.source.label,
    sourceUrl: c.source.url ?? "",
  })),
}

export const siteSettings = {
  contact: { key: "site_contact", schema: contactSchema, fallback: defaultContact },
  conditions: { key: "labour_conditions", schema: conditionsSchema, fallback: defaultConditions },
  compliance: { key: "compliance_guide", schema: complianceSchema, fallback: defaultCompliance },
} as const
export type SiteSettingName = keyof typeof siteSettings

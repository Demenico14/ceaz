import { z } from "zod"

/**
 * CONTENT SCHEMA — the shape of everything CEAZ edits in the content editor
 * (/admin). The editor writes JSON files to content/data/; every file is
 * checked against these rules when the site builds. A file that breaks a rule
 * stops the build with a message naming the file, so the live site keeps the
 * last good version instead of showing broken content.
 *
 * This file has no server code, so client components may import its types and
 * constants. The data itself is read by content/news.ts, events.ts and so on.
 * Keep public/admin/config.yml in step with any change here.
 */

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use a date like 2026-11-15")
/** Optional text: the editor may save an empty string for a blank field. */
const optionalText = z
  .string()
  .nullish()
  .transform((v) => (v && v.trim() ? v.trim() : undefined))
const optionalUrl = z
  .string()
  .nullish()
  .transform((v) => (v && v.trim() ? v.trim() : null))
  .refine((v) => v === null || /^(https?:\/\/|\/(?!\/))/.test(v), "Use a full web address (https://…) or a path starting with /")

/* ---------- Article bodies (legal pages still use blocks) ---------- */

export type Block = { type: "p"; text: string } | { type: "h2"; text: string } | { type: "ul"; items: string[] }

/* ---------- News ---------- */

/** News categories, in the order the News page filter lists them. */
export const newsCategories = ["Wages and CBAs", "Notice", "Advocacy", "Press release", "Industry"] as const
export type NewsCategory = (typeof newsCategories)[number]

export const newsSchema = z.object({
  title: z.string().trim().min(5, "Add a title"),
  date: isoDate,
  category: z.enum(newsCategories),
  excerpt: z.string().trim().min(20, "Add a one- or two-sentence summary"),
  /** Markdown: paragraphs, ## headings, lists, bold, italics and links. */
  body: z.string().trim().min(1, "Add the story"),
  /** Optional lead photo: an uploaded image address, or /images/… */
  image: z.string().trim().min(1).nullish(),
  imageCaption: z.string().trim().nullish(),
  imageCredit: z.string().trim().nullish(),
  isSample: z.boolean().optional(),
})
export type NewsItem = z.output<typeof newsSchema> & { slug: string }

/* ---------- Events ---------- */

export const eventTypes = ["AGM", "Training", "Forum", "Briefing"] as const
export const registrationModes = ["form", "link", "none"] as const
export type RegistrationMode = (typeof registrationModes)[number]

export const eventSchema = z.object({
  title: z.string().trim().min(5, "Add a title"),
  /** ISO date, or empty while the date is not set (then `dateLabel` shows). */
  date: isoDate.nullish().or(z.literal("").transform(() => null)).transform((v) => v ?? null),
  dateLabel: optionalText,
  time: optionalText,
  location: z.string().trim().min(2, "Add the venue, or 'Online'"),
  type: z.enum(eventTypes),
  excerpt: z.string().trim().min(20, "Add a one- or two-sentence summary"),
  body: z.string().trim().min(1, "Add the details"),
  /** A partner's registration page, used when registrationMode is "link". */
  registrationUrl: optionalUrl,
  /**
   * How people register: CEAZ's own form on the event page (the default), a
   * partner's own page, or not needed. There is no email registration: older
   * entries saved as "email" are treated as the form.
   */
  registrationMode: z.preprocess((v) => (v === "email" ? "form" : v), z.enum(registrationModes).nullish()),
  /** Most people who can attend; empty for no limit. */
  capacity: z.number().int().positive().nullish(),
  /** Last day to register (inclusive); empty for "until the event". */
  registrationCloses: isoDate.nullish(),
  /** Optional promo photo: an uploaded image address, or /images/… */
  image: z.string().trim().min(1).nullish(),
  imageCaption: z.string().trim().nullish(),
  imageCredit: z.string().trim().nullish(),
  isSample: z.boolean().optional(),
})
export type EventItem = z.output<typeof eventSchema> & { slug: string }

/** How an event takes registrations: the website form unless it's set to a partner's link or none. */
export function registrationModeOf(e: Pick<EventItem, "registrationMode" | "registrationUrl">): RegistrationMode {
  return e.registrationMode ?? (e.registrationUrl ? "link" : "form")
}

/* ---------- CBA library ---------- */

export type DocumentType = "main-agreement" | "amendment" | "policy" | "circular"
export const documentTypes = ["main-agreement", "amendment", "policy", "circular"] as const

export const documentTypeLabels: Record<DocumentType, string> = {
  "main-agreement": "Main agreement",
  amendment: "Amendment",
  policy: "Policy",
  circular: "Circular",
}

export const documentSchema = z.object({
  title: z.string().trim().min(5, "Add the document's title"),
  /** e.g. "S.I. 25 of 2022". Null for circulars without an SI number. */
  siNumber: optionalText.transform((v) => v ?? null),
  type: z.enum(documentTypes),
  /** Year the instrument was gazetted or issued. */
  year: z.coerce.number().int().min(1980).max(2100),
  /** ISO date used only for newest-first sorting; never displayed. */
  sortDate: isoDate,
  /** Human-readable effective date, or a placeholder. */
  effectiveDate: z.string().trim().min(1, "Add the effective date, or a [CEAZ to confirm: …] note"),
  summary: z.string().trim().min(1, "Add a plain-language summary"),
  /** Longer notes shown on the detail page. */
  details: z
    .array(z.string())
    .nullish()
    .transform((v) => (v ?? []).map((d) => d.trim()).filter(Boolean)),
  /** Path under /public, e.g. "/documents/si-25-2022.pdf". Null shows "PDF to be added". */
  file: optionalUrl,
  /** Link to the public source copy (e.g. Veritas). */
  sourceUrl: optionalUrl,
  sourceLabel: optionalText,
  isCurrentMainAgreement: z.boolean().optional(),
  /** Set when the document's existence or status is not confirmed. */
  statusNote: optionalText,
})
export type CbaDocument = z.output<typeof documentSchema> & { slug: string }

/* ---------- Wages ---------- */

export type EstablishmentClass = "1A" | "1" | "2"
export const establishmentClasses: EstablishmentClass[] = ["1A", "1", "2"]

const rate = z
  .union([z.number(), z.string()])
  .nullish()
  .transform((v, ctx) => {
    if (v === null || v === undefined || v === "") return null
    const n = typeof v === "number" ? v : Number(v)
    if (!Number.isFinite(n) || n < 0) {
      ctx.addIssue({ code: "custom", message: "Rates must be numbers (no currency signs)" })
      return z.NEVER
    }
    return n
  })

export const wageScheduleSchema = z.object({
  id: z.string().trim().min(1),
  title: z.string().trim().min(5, "Add a title, e.g. Minimum wages from 1 July 2026"),
  effectiveFrom: isoDate,
  effectiveTo: isoDate.nullish().or(z.literal("").transform(() => undefined)).transform((v) => v ?? undefined),
  /** e.g. "S.I. 51 of 2023" or "NEC Circular NEC02/2025" */
  sourceInstrument: z.string().trim().min(2, "Name the instrument or circular the figures come from"),
  /** Slug of the matching CBA library entry, if any. */
  sourceDocumentSlug: optionalText,
  currency: z.enum(["USD", "ZiG"]),
  paymentNote: optionalText,
  rows: z
    .array(
      z.object({
        grade: z.string().trim().min(1, "Name the grade"),
        examples: optionalText,
        rates: z.object({ "1A": rate, "1": rate, "2": rate }),
      }),
    )
    .min(1, "Add at least one grade"),
  allowances: z
    .array(
      z.object({
        name: z.string().trim().min(1),
        amount: z.coerce.number().nonnegative(),
        unit: z.string().trim().min(1),
        note: optionalText,
      }),
    )
    .nullish()
    .transform((v) => v ?? []),
  notes: z
    .array(z.string())
    .nullish()
    .transform((v) => (v ?? []).map((n) => n.trim()).filter(Boolean)),
  /** Who at CEAZ or the NEC checked the typed figures against the source, and when. */
  verifiedBy: optionalText,
})

export const wagesFileSchema = z.object({
  /** The schedule in force now. Empty until typed, signed-off figures exist. */
  current: z
    .unknown()
    .nullish()
    .transform((v, ctx) => {
      // The editor saves an empty object when "current schedule" is left blank.
      if (!v || typeof v !== "object" || !("title" in v) || !(v as { title?: unknown }).title) return null
      const parsed = wageScheduleSchema.safeParse(v)
      if (!parsed.success) {
        for (const issue of parsed.error.issues) ctx.addIssue({ ...issue, path: ["current", ...issue.path] } as never)
        return z.NEVER
      }
      if (!parsed.data.verifiedBy) {
        ctx.addIssue({
          code: "custom",
          path: ["current", "verifiedBy"],
          message: "A current wage schedule must say who checked the figures against the source, and when",
        })
        return z.NEVER
      }
      return { ...parsed.data, status: "current" as const }
    }),
  /** Superseded schedules, shown only in the clearly labelled archive. */
  archived: z
    .array(wageScheduleSchema)
    .nullish()
    .transform((v) => (v ?? []).map((s) => ({ ...s, status: "superseded" as const }))),
})
export type WageSchedule = z.output<typeof wageScheduleSchema> & { status: "current" | "superseded" }
export type WageRow = WageSchedule["rows"][number]
export type Allowance = WageSchedule["allowances"][number]

/* ---------- FAQs ---------- */

export const faqsFileSchema = z.object({
  groups: z.array(
    z.object({
      title: z.string().trim().min(2),
      items: z.array(
        z.object({
          q: z.string().trim().min(5, "Add the question"),
          a: z.string().trim().min(5, "Add the answer"),
          links: z
            .array(z.object({ label: z.string().trim().min(1), href: z.string().trim().min(1) }))
            .nullish()
            .transform((v) => (v && v.length ? v : undefined)),
        }),
      ),
    }),
  ),
})
export type FaqGroup = z.output<typeof faqsFileSchema>["groups"][number]
export type Faq = FaqGroup["items"][number]

/* ---------- Leadership ---------- */

export const leaderSchema = z.object({
  name: z.string().trim().min(1),
  role: z.string().trim().min(1),
  /** Blank for Secretariat staff, who don't represent a member business. */
  organisation: z
    .string()
    .nullish()
    .transform((v) => v?.trim() ?? ""),
  bio: z
    .array(z.string())
    .nullish()
    .transform((v) => (v ?? []).map((p) => p.trim()).filter(Boolean)),
  /** Photo in /public/images/leadership/. Null shows initials. */
  photo: optionalUrl,
  /** Shown as a note until CEAZ approves the entry. */
  approvalNote: optionalText,
})

export const leadershipFileSchema = z.object({
  president: leaderSchema,
  presidentQuote: z.object({ text: z.string().trim().min(1), attribution: z.string().trim().min(1) }),
  executive: z.array(leaderSchema),
  secretariat: z.array(leaderSchema),
})
export type Leader = z.output<typeof leaderSchema>

import { z } from "zod"
import { documentTypes, eventTypes, newsCategories } from "@/content/schema"

/**
 * What the dashboard may save, column by column. Mirrors the database
 * constraints so staff see a clear message instead of a database error.
 */

const slug = z
  .string()
  .trim()
  .min(2, "Add a web address")
  .max(90, "Keep the web address under 90 characters")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens only, e.g. new-allowances-july-2026")
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date")
const optional = z
  .string()
  .nullish()
  .transform((v) => (v && v.trim() ? v.trim() : null))
const optionalUrl = optional.refine(
  (v) => v === null || /^(https?:\/\/|\/(?!\/))/.test(v),
  "Use a full web address starting https://",
)
/** A photo uploaded through the dashboard (images bucket), or one of the site's own images. */
const optionalPhoto = optional.refine((v) => {
  if (v === null) return true
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "")
  if (base && v.startsWith(`${base}/storage/v1/object/public/images/`)) return true
  return /^\/images\/[\w./-]+$/.test(v) && !v.includes("..")
}, "Upload the photo here; links to photos on other websites can't be used.")
const bool = z.union([z.boolean(), z.enum(["true", "false"]).transform((v) => v === "true")])
const title = z.string().trim().min(5, "Add a title of at least 5 characters").max(160, "Keep the title under 160 characters")

export const entrySchemas = {
  news: z.object({
    title,
    slug,
    date: isoDate,
    category: z.enum(newsCategories, { error: "Choose a category" }),
    excerpt: z.string().trim().min(20, "Add a one- or two-sentence summary (at least 20 characters)"),
    body: z.string().trim().min(1, "Write the story"),
    image_url: optionalPhoto,
    image_caption: optional.refine((v) => v === null || v.length <= 300, "Keep the caption under 300 characters"),
    image_credit: optional.refine((v) => v === null || v.length <= 120, "Keep the credit under 120 characters"),
    is_sample: bool.default(false),
  }),
  events: z.object({
    title,
    slug,
    type: z.enum(eventTypes, { error: "Choose a type" }),
    date: isoDate.nullish().or(z.literal("").transform(() => null)).transform((v) => v ?? null),
    date_label: optional,
    time: optional,
    location: z.string().trim().min(2, "Add the venue, or Online"),
    excerpt: z.string().trim().min(20, "Add a one- or two-sentence summary (at least 20 characters)"),
    body: z.string().trim().min(1, "Add the details"),
    registration_url: optionalUrl,
    // Empty for events saved before the setting existed: filled in below from the old behaviour.
    registration_mode: z
      .enum(["form", "link", "email", "none"], { error: "Choose how people register" })
      .nullish()
      .or(z.literal("").transform(() => null)),
    capacity: z
      .union([z.number(), z.string()])
      .nullish()
      .transform((v) => (v === null || v === undefined || String(v).trim() === "" ? null : Number(v)))
      .refine((v) => v === null || (Number.isInteger(v) && v >= 1 && v <= 5000), "Enter a whole number of places from 1 to 5000, or leave it empty"),
    registration_closes: isoDate.nullish().or(z.literal("").transform(() => null)).transform((v) => v ?? null),
    image_url: optionalPhoto,
    image_caption: optional.refine((v) => v === null || v.length <= 300, "Keep the caption under 300 characters"),
    image_credit: optional.refine((v) => v === null || v.length <= 120, "Keep the credit under 120 characters"),
    is_sample: bool.default(false),
  })
    .transform((e) => ({ ...e, registration_mode: e.registration_mode ?? (e.registration_url ? "link" : "email") }))
    .refine((e) => e.registration_mode !== "link" || e.registration_url !== null, {
      path: ["registration_url"],
      message: "Add the registration link, or choose another way to register",
    })
    .refine((e) => !e.registration_closes || !e.date || e.registration_closes <= e.date, {
      path: ["registration_closes"],
      message: "Registration should close on or before the event date",
    }),
  documents: z.object({
    title,
    slug,
    type: z.enum(documentTypes, { error: "Choose a type" }),
    si_number: optional,
    year: z.coerce.number({ error: "Add the year" }).int().min(1980, "Check the year").max(2100, "Check the year"),
    sort_date: isoDate,
    effective_date: z.string().trim().min(1, "Add the effective date, or [CEAZ to confirm: effective date]"),
    summary: z.string().trim().min(1, "Add a plain-language summary"),
    details: z
      .union([z.array(z.string()), z.string()])
      .nullish()
      .transform((v) =>
        (Array.isArray(v) ? v : (v ?? "").split("\n")).map((d) => d.trim()).filter(Boolean),
      ),
    file_url: optionalUrl,
    source_url: optionalUrl,
    source_label: optional,
    is_current_main_agreement: bool.default(false),
    status_note: optional,
  }),
}

/** Field name → first message, for showing next to each field. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {}
  for (const issue of error.issues) {
    const key = issue.path.map(String).join(".") || "form"
    out[key] ??= issue.message
  }
  return out
}

/** "New catering allowances: July 2026" → "new-catering-allowances-july-2026". */
export function slugify(text: string) {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "")
}

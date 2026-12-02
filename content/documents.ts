import "server-only"
import { keepValid } from "@/lib/content-guard"
import { readCollection } from "@/lib/content-store"
import { publicClient } from "@/lib/supabase/public"
import { supabaseConfigured } from "@/lib/supabase/env"
import { documentSchema, type CbaDocument } from "./schema"

/**
 * CBA LIBRARY — edited in the dashboard (/admin → CBA library), with the PDF
 * uploaded there. Read from Supabase (published only); without Supabase
 * settings, from content/data/documents/. Only one document may be the
 * current main agreement (the database enforces it).
 */
export { documentTypeLabels, type CbaDocument, type DocumentType } from "./schema"

async function load(): Promise<CbaDocument[]> {
  if (!supabaseConfigured()) return readCollection("documents", documentSchema)
  const { data, error } = await publicClient()
    .from("documents")
    .select(
      "slug, title, type, si_number, year, sort_date, effective_date, summary, details, file_url, source_url, source_label, is_current_main_agreement, status_note",
    )
    .eq("status", "published")
  if (error) throw new Error(`Could not load the CBA library from Supabase: ${error.message}`)
  return keepValid("/labour-desk/cba-library", data, (r) => `CBA library document "${r.title || r.slug}"`, (r) => ({
    ...documentSchema.parse({
      title: r.title,
      type: r.type,
      siNumber: r.si_number,
      year: r.year,
      sortDate: r.sort_date,
      effectiveDate: r.effective_date,
      summary: r.summary,
      details: r.details,
      file: r.file_url,
      sourceUrl: r.source_url,
      sourceLabel: r.source_label,
      isCurrentMainAgreement: r.is_current_main_agreement,
      statusNote: r.status_note,
    }),
    slug: r.slug,
  }))
}

/** Published documents, newest first. */
export async function getDocuments(): Promise<CbaDocument[]> {
  return (await load()).sort((a, b) => b.sortDate.localeCompare(a.sortDate))
}

export async function getDocument(slug: string): Promise<CbaDocument | undefined> {
  return (await getDocuments()).find((d) => d.slug === slug)
}

/** The one document marked "current main agreement", if any. */
export async function getCurrentMainAgreement(): Promise<CbaDocument | undefined> {
  return (await getDocuments()).find((d) => d.isCurrentMainAgreement)
}

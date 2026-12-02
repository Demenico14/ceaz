import "server-only"
import { keepValid } from "@/lib/content-guard"
import { readSingle } from "@/lib/content-store"
import { publicClient } from "@/lib/supabase/public"
import { supabaseConfigured } from "@/lib/supabase/env"
import { wageScheduleSchema, wagesFileSchema, type WageSchedule } from "./schema"

/**
 * WAGES AND ALLOWANCES — edited in the dashboard (/admin → Wages). Read from
 * Supabase; without Supabase settings, from content/data/wages.json.
 *
 * How a new schedule goes live:
 *  1. An editor types it in as a draft, every grade × class figure from the
 *     signed NEC instrument or circular.
 *  2. Someone with authority at CEAZ checks the figures against the source and
 *     their name and the date go in "Checked by".
 *  3. An admin makes it current; the previous current schedule moves to the
 *     archive as superseded. The database refuses a current schedule without
 *     a checker, and allows only one.
 *
 * NEVER show an old schedule as current. A wrong minimum wage published under
 * the employer party's name does more harm than no wage page at all.
 */

export {
  establishmentClasses,
  type Allowance,
  type EstablishmentClass,
  type WageRow,
  type WageSchedule,
} from "./schema"

type ScheduleRow = {
  code: string
  title: string
  status: "current" | "superseded"
  effective_from: string
  effective_to: string | null
  source_instrument: string
  source_document_slug: string | null
  currency: string
  payment_note: string | null
  rows: unknown
  allowances: unknown
  notes: string[] | null
  verified_by: string | null
}

async function load(): Promise<{ current: WageSchedule | null; archived: WageSchedule[] }> {
  if (!supabaseConfigured()) return readSingle("wages.json", wagesFileSchema)
  const { data, error } = await publicClient()
    .from("wage_schedules")
    .select(
      "code, title, status, effective_from, effective_to, source_instrument, source_document_slug, currency, payment_note, rows, allowances, notes, verified_by",
    )
    .in("status", ["current", "superseded"])
    .order("effective_from", { ascending: false })
  if (error) throw new Error(`Could not load wage schedules from Supabase: ${error.message}`)
  const toSchedule = (r: ScheduleRow): WageSchedule => ({
    ...wageScheduleSchema.parse({
      id: r.code,
      title: r.title,
      effectiveFrom: r.effective_from,
      effectiveTo: r.effective_to,
      sourceInstrument: r.source_instrument,
      sourceDocumentSlug: r.source_document_slug,
      currency: r.currency,
      paymentNote: r.payment_note,
      rows: r.rows,
      allowances: r.allowances,
      notes: r.notes,
      verifiedBy: r.verified_by,
    }),
    status: r.status,
  })
  const rows = data as ScheduleRow[]
  const current = rows.find((r) => r.status === "current")
  // A schedule that fails its checks is never shown: no figures beats wrong figures.
  const name = (r: ScheduleRow) => `Wage schedule "${r.title || r.code}"`
  return {
    current: current ? (keepValid("/labour-desk/wages", [current], name, toSchedule)[0] ?? null) : null,
    archived: keepValid("/labour-desk/wages", rows.filter((r) => r.status === "superseded"), name, toSchedule),
  }
}

/**
 * The schedule in force now, or null until CEAZ or the NEC supplies typed,
 * signed-off figures; the site then shows "to be published".
 */
export async function getCurrentWageSchedule(): Promise<WageSchedule | null> {
  return (await load()).current
}

/** Superseded schedules, newest first. Shown only in the clearly labelled archive. */
export async function getArchivedWageSchedules(): Promise<WageSchedule[]> {
  return (await load()).archived
}

export const wageSources = {
  necDownloads: "https://neccatering.co.zw/downloads/",
  note: "Since 2023 the NEC has issued wage changes as circulars, published as scanned documents on its downloads page.",
}

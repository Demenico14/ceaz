/**
 * WAGES AND ALLOWANCES
 *
 * How to publish a new wage schedule:
 *  1. Copy the example in README.md → "Update wages".
 *  2. Fill in every grade × class figure from the signed NEC instrument or circular.
 *  3. Set `currentWageSchedule` to the new schedule.
 *  4. Move the previous current schedule into `archivedWageSchedules` with status "superseded".
 *  5. Have someone with authority at CEAZ check the typed figures against the source
 *     document and record their name in `verifiedBy` before deploying.
 *
 * NEVER show an old schedule as current. A wrong minimum wage published under
 * the employer party's name does more harm than no wage page at all.
 */

export type EstablishmentClass = "1A" | "1" | "2"
export const establishmentClasses: EstablishmentClass[] = ["1A", "1", "2"]

export type WageRow = {
  /** e.g. "Grade 1" */
  grade: string
  /** Optional job examples for the grade, e.g. "General hand, cleaner". */
  examples?: string
  /** Monthly minimum per class. null = not reproduced here / not known. */
  rates: Record<EstablishmentClass, number | null>
}

export type Allowance = {
  name: string
  amount: number
  /** e.g. "per month" */
  unit: string
  note?: string
}

export type WageSchedule = {
  id: string
  title: string
  status: "current" | "superseded"
  /** ISO dates (YYYY-MM-DD). */
  effectiveFrom: string
  effectiveTo?: string
  /** e.g. "S.I. 51 of 2023" or "NEC Circular NEC02/2025" */
  sourceInstrument: string
  /** Slug of the matching entry in content/documents.ts, if any. */
  sourceDocumentSlug?: string
  currency: "USD" | "ZiG"
  paymentNote?: string
  rows: WageRow[]
  allowances: Allowance[]
  notes?: string[]
  /** Who at CEAZ/NEC checked the typed figures against the source, and when. */
  verifiedBy?: string
}

/**
 * The schedule in force now. Leave as null until CEAZ or the NEC supplies
 * typed, signed-off figures; the site then shows "to be published".
 */
export const currentWageSchedule: WageSchedule | null = null

/** Superseded schedules. Shown only in the clearly labelled archive. */
export const archivedWageSchedules: WageSchedule[] = [
  {
    id: "si-51-2023",
    title: "Minimum wages, 1 April to 31 December 2022",
    status: "superseded",
    effectiveFrom: "2022-04-01",
    effectiveTo: "2022-12-31",
    sourceInstrument: "S.I. 51 of 2023",
    sourceDocumentSlug: "si-51-2023",
    currency: "USD",
    paymentNote: "Payable in local currency at the prevailing interbank rate.",
    rows: [{ grade: "Grade 1", rates: { "1A": 237.62, "1": 218, "2": 200 } }],
    allowances: [
      { name: "Transport allowance", amount: 70, unit: "per month" },
      { name: "Accommodation allowance", amount: 25, unit: "per month" },
    ],
    notes: [
      "Only the Grade 1 figures are reproduced here. See the gazetted instrument for all grades.",
      "These figures are superseded. Do not use them to pay staff today.",
    ],
  },
]

export const wageSources = {
  necDownloads: "https://neccatering.co.zw/downloads/",
  note: "Since 2023 the NEC has issued wage changes as circulars, published as scanned documents on its downloads page.",
}

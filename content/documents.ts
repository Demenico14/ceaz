import { confirm, tbc } from "./placeholder"

/**
 * CBA LIBRARY
 *
 * To add a document:
 *  1. Put the PDF in /public/documents/ (e.g. /public/documents/si-25-2022.pdf).
 *  2. Add an entry below with `file: "/documents/si-25-2022.pdf"`.
 *  3. Only one entry should have `isCurrentMainAgreement: true`.
 * The library sorts newest first by `sortDate`.
 */

export type DocumentType = "main-agreement" | "amendment" | "policy" | "circular"

export const documentTypeLabels: Record<DocumentType, string> = {
  "main-agreement": "Main agreement",
  amendment: "Amendment",
  policy: "Policy",
  circular: "Circular",
}

export type CbaDocument = {
  slug: string
  title: string
  /** e.g. "S.I. 25 of 2022". Null for circulars without an SI number. */
  siNumber: string | null
  type: DocumentType
  /** Year the instrument was gazetted or issued. */
  year: number
  /**
   * ISO date used ONLY for newest-first sorting; it is never displayed.
   * Where the gazette date is unknown, entries use an approximate date that
   * keeps them in SI-number order. Replace with the real gazette date when known.
   */
  sortDate: string
  /** Human-readable effective date, or a placeholder. */
  effectiveDate: string
  summary: string
  /** Longer notes shown on the detail page. */
  details?: string[]
  /** Path under /public, e.g. "/documents/si-25-2022.pdf". Null shows "PDF to be added". */
  file: string | null
  /** Link to the public source copy (e.g. Veritas). */
  sourceUrl: string | null
  sourceLabel?: string
  isCurrentMainAgreement?: boolean
  /** Set when the document's existence or status is not confirmed. */
  statusNote?: string
}

export const documents: CbaDocument[] = [
  {
    slug: "cba-53-2026",
    title: "Collective Bargaining Agreement: Catering Industry (53 of 2026)",
    siNumber: "53 of 2026",
    type: "amendment",
    year: 2026,
    sortDate: "2026-01-01",
    effectiveDate: confirm("effective date"),
    summary: tbc("summary of CBA 53 of 2026"),
    file: null,
    sourceUrl: "https://neccatering.co.zw/downloads/",
    sourceLabel: "NEC Catering downloads (file listed but empty)",
    statusNote:
      "Status unconfirmed. The NEC lists this document, but its file is empty and no gazetted copy has been found. CEAZ to confirm whether it is in force.",
  },
  {
    slug: "si-123-2026",
    title: "Catering Industry HIV-AIDS and TB Policy",
    siNumber: "S.I. 123 of 2026",
    type: "policy",
    year: 2026,
    sortDate: "2026-01-02",
    effectiveDate: confirm("effective date"),
    summary:
      "The industry's workplace policy on HIV-AIDS and tuberculosis, agreed through the NEC for the Catering Industry.",
    file: null,
    sourceUrl: "https://www.veritaszim.net/node/8099",
    sourceLabel: "Veritas",
  },
  {
    slug: "nec-circular-july-2026-allowances",
    title: "New Circular July 2026 – New Allowances",
    siNumber: null,
    type: "circular",
    year: 2026,
    sortDate: "2026-09-10",
    effectiveDate: confirm("effective date (posted by the NEC on 10 September 2026)"),
    summary:
      "NEC circular on new allowances. Published by the NEC as a scanned document. CEAZ to supply the typed figures.",
    file: null,
    sourceUrl: "https://neccatering.co.zw/downloads/",
    sourceLabel: "NEC Catering downloads",
  },
  {
    slug: "nec-updated-wages-jan-mar-2026",
    title: "Updated Wages January to March 2026",
    siNumber: null,
    type: "circular",
    year: 2026,
    sortDate: "2026-01-01",
    effectiveDate: "January to March 2026",
    summary:
      "NEC circular updating minimum wages for January to March 2026. Published by the NEC as a scanned document. CEAZ to supply the typed figures.",
    file: null,
    sourceUrl: "https://neccatering.co.zw/downloads/",
    sourceLabel: "NEC Catering downloads",
  },
  {
    slug: "nec-circular-nec02-2025",
    title: "Circular NEC02/2025",
    siNumber: null,
    type: "circular",
    year: 2025,
    sortDate: "2025-01-01",
    effectiveDate: confirm("effective date"),
    summary: "NEC circular issued in 2025. Published by the NEC as a scanned document.",
    details: [tbc("one-line description of what Circular NEC02/2025 changes")],
    file: null,
    sourceUrl: "https://neccatering.co.zw/downloads/",
    sourceLabel: "NEC Catering downloads",
  },
  {
    slug: "si-51-2023",
    title: "Collective Bargaining Agreement: Catering Industry (wages, April–December 2022)",
    siNumber: "S.I. 51 of 2023",
    type: "amendment",
    year: 2023,
    sortDate: "2023-01-01",
    effectiveDate: "1 April to 31 December 2022",
    summary: "Sets minimum wages and allowances for 1 April to 31 December 2022. Superseded: see the wage archive.",
    details: [
      "Grade 1 minimums were US$200 (Class 2), US$218 (Class 1) and US$237.62 (Class 1A), payable in local currency at the interbank rate.",
      "Also set a US$70 transport allowance and a US$25 accommodation allowance.",
      "These figures are no longer current.",
    ],
    file: null,
    sourceUrl:
      "https://www.veritaszim.net/sites/veritas_d/files/SI%202023-051%20Collective%20Bargaining%20Agreement%20Catering%20Industry.pdf",
    sourceLabel: "Veritas (PDF)",
  },
  {
    slug: "si-119-2022",
    title: "Collective Bargaining Agreement: Catering Industry (amendment)",
    siNumber: "S.I. 119 of 2022",
    type: "amendment",
    year: 2022,
    sortDate: "2022-06-01",
    effectiveDate: confirm("effective date"),
    summary: "Amendment to the Catering Industry collective bargaining agreement.",
    details: [tbc("one-line description of what S.I. 119 of 2022 changes")],
    file: null,
    sourceUrl: null,
  },
  {
    slug: "si-109-2022",
    title: "Collective Bargaining Agreement: Catering Industry (Norm)",
    siNumber: "S.I. 109 of 2022",
    type: "amendment",
    year: 2022,
    sortDate: "2022-05-01",
    effectiveDate: confirm("effective date"),
    summary: "The Norm amendment to the Catering Industry collective bargaining agreement.",
    details: [tbc("one-line description of what the Norm covers")],
    file: null,
    sourceUrl: null,
  },
  {
    slug: "si-25-2022",
    title: "Collective Bargaining Agreement: Catering Industry (General Conditions)",
    siNumber: "S.I. 25 of 2022",
    type: "main-agreement",
    year: 2022,
    sortDate: "2022-02-01",
    effectiveDate: confirm("effective date"),
    summary:
      "The main agreement for the industry. Sets who is covered, establishment classes, working hours, overtime, leave, NEC fees and levies, and other conditions of employment.",
    details: [
      "Signed by the Catering Employers' Association of Zimbabwe as the employers' organisation and the Zimbabwe Catering and Hotel Workers' Union.",
      "Covers premises licensed under the Liquor Act or the Lotteries and Gaming Act, uniformed-forces canteens run under permit, and unlicensed hotels, boarding houses with five or more beds, cafés, takeaways and canteens.",
      "Grades establishments as Class 1A, 1 or 2.",
      "Read with the later amendments in this library.",
    ],
    file: null,
    sourceUrl:
      "https://www.veritaszim.net/sites/veritas_d/files/SI%202022-025%20Collective%20Bargaining%20Agreement%20Catering%20Industry%20(General%20Conditions).pdf",
    sourceLabel: "Veritas (PDF)",
    isCurrentMainAgreement: true,
  },
  {
    slug: "si-31-2021",
    title: "Collective Bargaining Agreement: Catering Industry (amendment)",
    siNumber: "S.I. 31 of 2021",
    type: "amendment",
    year: 2021,
    sortDate: "2021-01-01",
    effectiveDate: confirm("effective date"),
    summary: "Amendment to the Catering Industry collective bargaining agreement.",
    details: [tbc("one-line description of what S.I. 31 of 2021 changes")],
    file: null,
    sourceUrl: null,
  },
]

export function getDocuments(): CbaDocument[] {
  return [...documents].sort((a, b) => b.sortDate.localeCompare(a.sortDate))
}

export function getDocument(slug: string): CbaDocument | undefined {
  return documents.find((d) => d.slug === slug)
}

export const currentMainAgreement = documents.find((d) => d.isCurrentMainAgreement)

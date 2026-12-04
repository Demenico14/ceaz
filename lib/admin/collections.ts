/**
 * The page-like content types in the dashboard (news, events, CBA library):
 * their database table, the properties shown under the title, and the order
 * of the list. Shared by server and client code, so no server imports here.
 *
 * Every field maps to a database column. Validation happens on the server in
 * app/admin/actions.ts before anything is written.
 */

export type FieldKind = "text" | "textarea" | "date" | "select" | "number" | "url" | "boolean" | "list" | "file"

export type Field = {
  /** Database column. */
  name: string
  label: string
  kind: FieldKind
  options?: { value: string; label: string }[]
  required?: boolean
  hint?: string
  placeholder?: string
  /** For "file": which storage bucket and what to accept. */
  bucket?: "documents" | "images"
  accept?: string
  /** For "file" images: skip the small thumbnail when the page shows its own preview. */
  noThumbnail?: boolean
}

export type Collection = {
  key: "news" | "events" | "documents"
  table: "news" | "events" | "documents"
  label: string
  singular: string
  /** Public page for an entry, e.g. /news/<slug>. */
  publicPath: (slug: string) => string
  description: string
  /** Properties block under the title (the body, if any, follows). */
  fields: Field[]
  /** Column holding the long text, edited as the document body. */
  bodyField?: { name: string; placeholder: string }
  /** Summary shown under the title in lists. */
  dateColumn: string
  order: { column: string; ascending: boolean }
}

const yesNo = [
  { value: "false", label: "No" },
  { value: "true", label: "Yes" },
]

export const collections: Record<Collection["key"], Collection> = {
  news: {
    key: "news",
    table: "news",
    label: "News",
    singular: "story",
    publicPath: (slug) => `/news/${slug}`,
    description: "Stories, notices and press releases. Published stories show on the News page, newest first.",
    dateColumn: "date",
    order: { column: "date", ascending: false },
    fields: [
      { name: "date", label: "Date", kind: "date", required: true },
      {
        name: "category",
        label: "Category",
        kind: "select",
        required: true,
        options: ["Wages and CBAs", "Notice", "Advocacy", "Press release", "Industry"].map((v) => ({ value: v, label: v })),
      },
      {
        name: "excerpt",
        label: "Summary",
        kind: "textarea",
        required: true,
        hint: "One or two sentences for the news list and search results.",
      },
      {
        name: "image_url",
        label: "Photo",
        kind: "file",
        bucket: "images",
        accept: "image/jpeg,image/png,image/webp",
        hint: "Optional. Shown at the top of the story and in news lists. Landscape works best (at least 1600px wide).",
      },
      {
        name: "image_caption",
        label: "Photo caption",
        kind: "text",
        placeholder: "What the photo shows",
        hint: "Optional. Describe what is in the photo; also read out to people using screen readers.",
      },
      { name: "image_credit", label: "Photo credit", kind: "text", placeholder: "e.g. CEAZ, or the photographer's name" },
      {
        name: "is_sample",
        label: "Sample",
        kind: "boolean",
        options: yesNo,
        hint: "Layout examples only. Hidden from search engines; replace before launch.",
      },
    ],
    bodyField: { name: "body", placeholder: "Write the story. Use the toolbar for headings, lists and links." },
  },
  events: {
    key: "events",
    table: "events",
    label: "Events",
    singular: "event",
    publicPath: (slug) => `/events/${slug}`,
    description: "AGMs, trainings, forums and briefings. Published events show soonest first.",
    dateColumn: "date",
    order: { column: "date", ascending: true },
    fields: [
      {
        name: "type",
        label: "Type",
        kind: "select",
        required: true,
        options: ["AGM", "Training", "Forum", "Briefing"].map((v) => ({ value: v, label: v })),
      },
      { name: "date", label: "Date", kind: "date", hint: "Choose it once the date is fixed. Not fixed yet? Leave it empty and fill in the next line." },
      {
        name: "date_label",
        label: "Date not fixed yet",
        kind: "text",
        placeholder: "e.g. To be confirmed, or March 2027",
        hint: "What visitors read until a date is chosen above. Once a date is chosen, this is ignored.",
      },
      { name: "time", label: "Time", kind: "text", placeholder: "e.g. 9am to 1pm" },
      { name: "location", label: "Venue", kind: "text", required: true, placeholder: "Venue and town, or Online" },
      { name: "excerpt", label: "Summary", kind: "textarea", required: true, hint: "One or two sentences for the events list." },
      {
        name: "registration_mode",
        label: "Registration",
        kind: "select",
        required: true,
        options: [
          { value: "form", label: "Form on the website" },
          { value: "link", label: "A partner's own registration page" },
          { value: "none", label: "No registration needed" },
        ],
        hint: "How people sign up. The website form is the usual choice: registrations appear on this event's Registrations tab, and when it's full people join a waiting list.",
      },
      {
        name: "capacity",
        label: "Places",
        kind: "number",
        placeholder: "No limit",
        hint: "Website form only. The most people who can attend; once it's full, the form takes a waiting list. Leave empty for no limit.",
      },
      {
        name: "registration_closes",
        label: "Registration closes",
        kind: "date",
        hint: "Website form only. The last day to register. Leave empty to take registrations until the event.",
      },
      {
        name: "registration_url",
        label: "Registration link",
        kind: "url",
        placeholder: "https://…",
        hint: "Only for “A partner's own registration page”: the page where people register.",
      },
      {
        name: "image_url",
        label: "Photo",
        kind: "file",
        bucket: "images",
        accept: "image/jpeg,image/png,image/webp",
        hint: "Optional. The event's promo picture on the Events page. Landscape works best (at least 1600px wide).",
      },
      {
        name: "image_caption",
        label: "Photo caption",
        kind: "text",
        placeholder: "What the photo shows",
        hint: "Optional. Describe what is in the photo; also read out to people using screen readers.",
      },
      { name: "image_credit", label: "Photo credit", kind: "text", placeholder: "e.g. CEAZ, or the photographer's name" },
      { name: "is_sample", label: "Sample", kind: "boolean", options: yesNo, hint: "Layout examples only." },
    ],
    bodyField: { name: "body", placeholder: "Details: agenda, who should attend, what to bring." },
  },
  documents: {
    key: "documents",
    table: "documents",
    label: "CBA library",
    singular: "document",
    publicPath: (slug) => `/labour-desk/cba-library/${slug}`,
    description: "Agreements, amendments, policies and NEC circulars, each with its PDF.",
    dateColumn: "sort_date",
    order: { column: "sort_date", ascending: false },
    fields: [
      {
        name: "type",
        label: "Type",
        kind: "select",
        required: true,
        options: [
          { value: "main-agreement", label: "Main agreement" },
          { value: "amendment", label: "Amendment" },
          { value: "policy", label: "Policy" },
          { value: "circular", label: "Circular" },
        ],
      },
      { name: "si_number", label: "SI number", kind: "text", placeholder: "e.g. S.I. 25 of 2022", hint: "Empty for circulars without one." },
      { name: "year", label: "Year", kind: "number", required: true },
      {
        name: "sort_date",
        label: "Gazette date",
        kind: "date",
        required: true,
        hint: "Orders the library, newest first. Not shown on the site.",
      },
      { name: "effective_date", label: "Effective", kind: "text", required: true, placeholder: "e.g. 1 July 2026" },
      { name: "file_url", label: "PDF", kind: "file", bucket: "documents", accept: "application/pdf" },
      { name: "source_url", label: "Source link", kind: "url", placeholder: "https://… (e.g. Veritas)" },
      { name: "source_label", label: "Source link text", kind: "text", placeholder: "e.g. Veritas (PDF)" },
      {
        name: "is_current_main_agreement",
        label: "Current main agreement",
        kind: "boolean",
        options: yesNo,
        hint: "Only one document can be the current main agreement.",
      },
      {
        name: "summary",
        label: "Summary",
        kind: "textarea",
        required: true,
        hint: "Plain-language: what the document does and who it affects.",
      },
      { name: "details", label: "Key points", kind: "list", hint: "One point per line." },
      {
        name: "status_note",
        label: "Status note",
        kind: "textarea",
        hint: "Only if the document's status is unconfirmed. Shown as a warning.",
      },
    ],
  },
}

export const collectionKeys = Object.keys(collections) as Collection["key"][]

export function isCollectionKey(value: string): value is Collection["key"] {
  return value in collections
}

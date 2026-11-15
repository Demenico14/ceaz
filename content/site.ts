import { tbc } from "./placeholder"

/**
 * SITE SETTINGS — one place for the organisation's name and contact details.
 * Edit the values here; the header, footer, contact page, privacy notice
 * and SEO metadata all read from this file.
 */
export const site = {
  /** Always spelt exactly like this. Never "Employement". */
  name: "Catering Employers' Association of Zimbabwe",
  shortName: "CEAZ",
  domain: "ceaz.co.zw",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://ceaz.co.zw",
  tagline: "The employers' voice in the catering and hospitality industry",
  description:
    "The Catering Employers' Association of Zimbabwe (CEAZ) is the employer party to the National Employment Council for the Catering Industry. We represent hotels, restaurants, fast-food outlets, clubs and caterers in collective bargaining, and help employers comply with the industry agreement.",

  emails: {
    general: "admin@ceaz.co.zw",
    accounts: "accounts@ceaz.co.zw",
  },

  /** Phone numbers as shown to visitors (international format; links dial them). Supplied 15 November 2026. */
  phones: ["+263 242 250 246"] as string[],


  address: {
    // Supplied 15 November 2026.
    lines: ["No. 157 Paternoster Court", "J. Chinamano Ave / 7th Street"],
    city: "Harare",
    country: "Zimbabwe",
  },
  /**
   * Map embed URL (e.g. a Google Maps "Embed a map" src). Null shows a placeholder.
   * Pinned on the street corner: Google does not list Paternoster Court itself.
   */
  mapEmbedUrl: "https://maps.google.com/maps?q=Josiah+Chinamano+Ave+%26+7th+St,+Harare,+Zimbabwe&z=17&output=embed" as
    | string
    | null,

  /** As shown to visitors. Supplied 15 November 2026. */
  officeHours: "Monday to Friday, 8am to 4.30pm",
  /** The same hours for search engines (24-hour clock). */
  openingHours: { days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "08:00", closes: "16:30" },

  social: {
    /** Full URL of the CEAZ Facebook Page. Null until the Page exists. */
    facebook: null as string | null,
  },

  /** Data Protection Officer, required under the Cyber and Data Protection Act. */
  dataProtectionOfficer: {
    name: tbc("Data Protection Officer's name"),
    email: tbc("Data Protection Officer's email"),
  },
  potrazLicence: tbc("POTRAZ data controller licence number"),

  /** Default share image for link previews (Facebook, WhatsApp and others), 1200 × 630. */
  ogImage: "/og-default.jpg",
} as const

/** "tel:" link for a phone number as shown, e.g. "+263 242 250 246" → "tel:+263242250246". */
export function telHref(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`
}

/** NEC Catering is a separate body. We link to it; we do not provide its services. */
export const necCatering = {
  name: "National Employment Council for the Catering Industry",
  shortName: "NEC Catering",
  address: "87 Selous Avenue, Harare",
  phones: ["(0242) 704658", "(0242) 704095"],
  email: "admin@neccatering.co.zw",
  website: "https://neccatering.co.zw",
  downloads: "https://neccatering.co.zw/downloads/",
  portals: [
    {
      label: "Establishment registration portal",
      href: "https://necci.necmas.com",
      description: "Register your establishment with the NEC.",
    },
    {
      label: "Case registration portal",
      href: "https://neccatering.necmas.com",
      description: "Register a labour dispute or case with the NEC.",
    },
  ],
} as const

export const union = {
  name: "Zimbabwe Catering and Hotel Workers' Union",
  shortName: "ZCHWU",
} as const

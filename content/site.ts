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

  /** Phone numbers as shown to visitors. */
  phones: [tbc("main office phone number")] as string[],

  /**
   * WhatsApp number in international format, digits only, e.g. "2637XXXXXXXX".
   * Leave null until CEAZ supplies it; the WhatsApp buttons then show a placeholder.
   */
  whatsappNumber: null as string | null,
  whatsappDisplay: tbc("WhatsApp number for the Labour Desk"),

  address: {
    lines: [tbc("physical address")],
    city: "Harare",
    country: "Zimbabwe",
  },
  /** Map embed URL (e.g. a Google Maps "Embed a map" src). Null shows a placeholder. */
  mapEmbedUrl: null as string | null,

  officeHours: tbc("office hours"),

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

  /** Default share image for Facebook / WhatsApp previews (1200 × 630). */
  ogImage: "/og-default.png",
} as const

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

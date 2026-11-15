import { tbc } from "./placeholder"

export type Partner = {
  name: string
  shortName: string
  relationship: string
  /** Website, if CEAZ confirms it. */
  url: string | null
  /** The partner's page in TBCZ's directory of member associations (tbcz.co.zw/associations). */
  profile?: string
  /**
   * Logo in /public/partners/ (shown beside the name). Use the partner's official
   * file; null shows the name alone.
   */
  logo: string | null
}

/**
 * Bodies CEAZ works with. Do NOT add EMCOZ until CEAZ confirms an affiliation.
 * Ask each partner for permission before adding their logo.
 */
export const partners: Partner[] = [
  {
    name: "National Employment Council for the Catering Industry",
    shortName: "NEC Catering",
    relationship: "The bargaining council where CEAZ represents employers, opposite ZCHWU.",
    url: "https://neccatering.co.zw",
    // N.E.C.C.I emblem supplied 15 November 2026, cropped to the circle and banner.
    logo: "/partners/nec-catering.webp",
  },
  {
    name: "Hospitality Association of Zimbabwe",
    shortName: "HAZ",
    relationship: "Joint advocacy and industry forums.",
    url: null,
    profile: "https://tbcz.co.zw/associations/haz",
    // Official logo from tbcz.co.zw/associations, downloaded 15 November 2026.
    logo: "/partners/haz.webp",
  },
  {
    name: "Tourism Business Council of Zimbabwe",
    shortName: "TBCZ",
    // Formerly the Zimbabwe Council of Tourism (ZCT), renamed in 2018: one body, one entry.
    relationship: "Member of the council (formerly the Zimbabwe Council of Tourism). Joint advocacy and industry forums.",
    url: "https://tbcz.co.zw",
    // Official logo from tbcz.co.zw, downloaded 15 November 2026.
    logo: "/partners/tbcz.png",
  },
  {
    name: "Restaurant Operators' Association of Zimbabwe",
    shortName: "ROAZ",
    relationship: "Cooperation on issues affecting restaurant employers.",
    url: null,
    profile: "https://tbcz.co.zw/associations/roaz",
    // Official logo from tbcz.co.zw/associations, downloaded 15 November 2026.
    logo: "/partners/roaz.webp",
  },
]

export const partnersNote = tbc("confirmation of each partnership and permission to show logos")

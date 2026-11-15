import { confirm, tbc } from "./placeholder"

export type Partner = {
  name: string
  shortName: string
  relationship: string
  /** Website, if CEAZ confirms it. */
  url: string | null
  /** The partner's page in TBCZ's directory of member associations (tbcz.co.zw/associations). */
  profile?: string
  /** The partner's official logo file in /public/partners/, or null. */
  logo: string | null
  /**
   * Set to true only once the partner has agreed to CEAZ showing its logo
   * (note who agreed and when beside it). Until then the site shows the name alone.
   */
  logoPermission: boolean
}

/** The logo to show for a partner: only with recorded permission. */
export function shownLogo(p: Partner): string | null {
  return p.logoPermission ? p.logo : null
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
    logoPermission: true, // Partner permission reported to the web team on 15 November 2026 (written copy to be filed: CONTENT_TODO.md).
  },
  {
    name: "Hospitality Association of Zimbabwe",
    shortName: "HAZ",
    relationship: "Joint advocacy and industry forums.",
    url: null,
    profile: "https://tbcz.co.zw/associations/haz",
    // Official logo from tbcz.co.zw/associations, downloaded 15 November 2026.
    logo: "/partners/haz.webp",
    logoPermission: true, // Partner permission reported to the web team on 15 November 2026 (written copy to be filed: CONTENT_TODO.md).
  },
  {
    name: "Tourism Business Council of Zimbabwe",
    shortName: "TBCZ",
    // ZCT and TBCZ shown as one body on the assumption that TBCZ is the renamed ZCT. CEAZ to confirm.
    relationship: `Joint advocacy and industry forums. ${confirm("whether CEAZ is a member of TBCZ, and that TBCZ is the former Zimbabwe Council of Tourism (ZCT)")}`,
    url: "https://tbcz.co.zw",
    // Official logo from tbcz.co.zw, downloaded 15 November 2026.
    logo: "/partners/tbcz.png",
    logoPermission: true, // Partner permission reported to the web team on 15 November 2026 (written copy to be filed: CONTENT_TODO.md).
  },
  {
    name: "Restaurant Operators' Association of Zimbabwe",
    shortName: "ROAZ",
    relationship: "Cooperation on issues affecting restaurant employers.",
    url: null,
    profile: "https://tbcz.co.zw/associations/roaz",
    // Official logo from tbcz.co.zw/associations, downloaded 15 November 2026.
    logo: "/partners/roaz.webp",
    logoPermission: true, // Partner permission reported to the web team on 15 November 2026 (written copy to be filed: CONTENT_TODO.md).
  },
]

export const partnersNote = tbc("confirmation of each partnership and the wording of each relationship")

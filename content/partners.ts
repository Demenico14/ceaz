export type Partner = {
  name: string
  shortName: string
  relationship: string
  /** Website, if CEAZ confirms it. */
  url: string | null
  /** The partner's page in TBCZ's directory of member associations (tbcz.co.zw/associations). */
  profile?: string
  /** The partner's logo: an uploaded logo's address, or a file in /public/partners/ (offline copy), or null. */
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
 * OFFLINE COPY ONLY. The partners shown on the website live in Supabase
 * (table "partners") and are edited in the dashboard (Content → Partners);
 * see content/partners-data.ts. This list is used only when the site runs
 * without Supabase settings.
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
    name: "Catering Industry Pension Fund",
    shortName: "CIPF",
    relationship: "The industry's pension fund, which CEAZ helped establish. CEAZ represents employers on its Board of Trustees.",
    // Added at the Administrator's request, 25 November 2026.
    url: "https://cipf.co.zw",
    // Logo from cipf.co.zw, cropped to the emblem, added at CEAZ's request on 25 November 2026.
    logo: "/partners/cipf-emblem.png",
    logoPermission: true,
  },
  {
    name: "Hospitality Association of Zimbabwe",
    shortName: "HAZ",
    relationship: "CEAZ is the human resources arm of the industry and HAZ covers operations. The two work together on advocacy and industry forums.",
    url: null,
    profile: "https://tbcz.co.zw/associations/haz",
    // Official logo from tbcz.co.zw/associations, downloaded 15 November 2026.
    logo: "/partners/haz.webp",
    logoPermission: true, // Partner permission reported to the web team on 15 November 2026 (written copy to be filed: CONTENT_TODO.md).
  },
  {
    name: "Tourism Business Council of Zimbabwe",
    shortName: "TBCZ",
    relationship: "CEAZ is a sub-sector affiliated to TBCZ, and joins it in advocacy and industry forums.",
    url: "https://tbcz.co.zw",
    // Official logo from tbcz.co.zw, downloaded 15 November 2026.
    logo: "/partners/tbcz.png",
    logoPermission: true, // Partner permission reported to the web team on 15 November 2026 (written copy to be filed: CONTENT_TODO.md).
  },
  {
    name: "Restaurant Operators' Association of Zimbabwe",
    shortName: "ROAZ",
    relationship: "ROAZ is a member of CEAZ, with a seat on the Executive Committee representing restaurant owners.",
    url: null,
    profile: "https://tbcz.co.zw/associations/roaz",
    // Official logo from tbcz.co.zw/associations, downloaded 15 November 2026.
    logo: "/partners/roaz.webp",
    logoPermission: true, // Partner permission reported to the web team on 15 November 2026 (written copy to be filed: CONTENT_TODO.md).
  },
  {
    name: "Employers' Confederation of Zimbabwe",
    shortName: "EMCOZ",
    relationship: "CEAZ is a sub-sector affiliated to EMCOZ.",
    url: "https://www.emcoz.co.zw/",
    // Logo supplied by CEAZ on 16 November 2026, cropped to the emblem.
    logo: "/partners/emcoz-emblem.png",
    logoPermission: true, // Supplied by CEAZ for the website (written copy of EMCOZ's permission to be filed: CONTENT_TODO.md).
  },
]

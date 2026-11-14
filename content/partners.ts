import { tbc } from "./placeholder"

export type Partner = {
  name: string
  shortName: string
  relationship: string
  /** Website, if CEAZ confirms it. */
  url: string | null
  /** Logo in /public/partners/, only with the partner's permission. */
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
    logo: null,
  },
  {
    name: "Hospitality Association of Zimbabwe",
    shortName: "HAZ",
    relationship: "Joint advocacy and industry forums.",
    url: null,
    logo: null,
  },
  {
    name: "Tourism Business Council of Zimbabwe",
    shortName: "TBCZ",
    relationship: "Joint advocacy and industry forums.",
    url: null,
    logo: null,
  },
  {
    name: "Zimbabwe Council of Tourism",
    shortName: "ZCT",
    relationship: "Member of the council.",
    url: null,
    logo: null,
  },
  {
    name: "Restaurant Operators' Association of Zimbabwe",
    shortName: "ROAZ",
    relationship: "Cooperation on issues affecting restaurant employers.",
    url: null,
    logo: null,
  },
]

export const partnersNote = tbc("confirmation of each partnership and permission to show logos")

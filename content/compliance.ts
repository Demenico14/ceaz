import { confirm, tbc } from "./placeholder"

/**
 * COMPLIANCE HUB — short cards that link to the primary source.
 * Only put a rate in `rate` once it has been verified against the
 * primary body (ZIMRA, NSSA, ZIMDEF, ZTA, POTRAZ). Unverified → keep tbc().
 */
export type ComplianceGroup = "labour" | "tax" | "licensing"

export const complianceGroups: { id: ComplianceGroup; title: string }[] = [
  { id: "labour", title: "Labour law" },
  { id: "tax", title: "Tax and levies" },
  { id: "licensing", title: "Licensing and data" },
]

export type ComplianceItem = {
  id: string
  group: ComplianceGroup
  title: string
  body: string
  points?: string[]
  rate: { value: string; verified: boolean } | null
  source: { label: string; url: string | null }
  updated?: string
}

export const compliance: ComplianceItem[] = [
  {
    id: "labour-amendment-act",
    group: "labour",
    title: "Labour Amendment Act 11 of 2023",
    body: "Changes to the Labour Act that every employer should know.",
    points: [
      "Equal pay for work of equal value.",
      "Defines violence and harassment at work, including sexual harassment.",
      "Some breaches are criminal offences.",
    ],
    rate: null,
    source: { label: "Veritas: Labour Amendment Act", url: "https://veritaszim.net/node/6460" },
  },
  {
    id: "retrenchment",
    group: "labour",
    title: "Retrenchment Regulations: SI 191 of 2024",
    body: "The current rules on the procedure and package when retrenching employees.",
    rate: null,
    source: { label: tbc("link to the gazetted SI 191 of 2024"), url: null },
  },
  {
    id: "nssa",
    group: "tax",
    title: "NSSA contributions",
    body: "Employers must register with the National Social Security Authority and pay contributions for employees.",
    rate: { value: tbc("NSSA contribution rates and earnings ceiling, verified with NSSA"), verified: false },
    source: { label: "National Social Security Authority", url: "https://www.nssa.org.zw" },
  },
  {
    id: "paye",
    group: "tax",
    title: "ZIMRA PAYE",
    body: "Deduct Pay As You Earn and the AIDS levy from employees' pay and pay it to ZIMRA.",
    rate: { value: tbc("current PAYE bands and AIDS levy, verified with ZIMRA"), verified: false },
    source: { label: "Zimbabwe Revenue Authority", url: "https://www.zimra.co.zw" },
  },
  {
    id: "zimdef",
    group: "tax",
    title: "ZIMDEF levy",
    body: "The Zimbabwe Manpower Development Fund levy, paid by employers on the wage bill.",
    rate: { value: tbc("ZIMDEF levy rate, verified with ZIMDEF"), verified: false },
    source: { label: confirm("ZIMDEF website"), url: null },
  },
  {
    id: "vat-tourism",
    group: "tax",
    title: "15.5% VAT on tourism services",
    body: "From 1 January 2026, tourism services that were zero-rated are charged VAT at 15.5%.",
    rate: { value: "15.5% from 1 January 2026", verified: true },
    source: { label: "Zimbabwe Revenue Authority", url: "https://www.zimra.co.zw" },
  },
  {
    id: "zta",
    group: "licensing",
    title: "ZTA licensing and levies",
    body: "Tourism operators must be licensed by the Zimbabwe Tourism Authority and remit the tourism levy.",
    rate: { value: tbc("tourism levy rate, verified with ZTA"), verified: false },
    source: { label: "Zimbabwe Tourism Authority", url: "https://zimbabwetourism.net" },
  },
  {
    id: "potraz",
    group: "licensing",
    title: "POTRAZ data protection licence",
    body: "Businesses that process personal data, including staff and guest records, need a data controller licence from POTRAZ under the Cyber and Data Protection Act and SI 155 of 2024.",
    points: [
      "Appoint a Data Protection Officer.",
      "Report personal data breaches to POTRAZ within 24 hours.",
      "Licence fees depend on how many people's data you hold.",
    ],
    rate: { value: tbc("licence tiers and fees, verified with POTRAZ"), verified: false },
    source: { label: "POTRAZ", url: "https://www.potraz.gov.zw" },
  },
]

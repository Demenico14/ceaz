import { confirm, tbc } from "./placeholder"

/**
 * COMPLIANCE HUB — short cards that link to the primary source.
 * CEAZ is the HR arm of the industry (HAZ covers operations), so this covers
 * labour law and payroll obligations only, not business tax or licensing.
 * Only put a rate in `rate` once it has been verified against the
 * primary body (NSSA, ZIMRA, ZIMDEF). Unverified → keep tbc().
 */
export type ComplianceGroup = "labour" | "tax" | "licensing"

export const complianceGroups: { id: ComplianceGroup; title: string }[] = [
  { id: "labour", title: "Labour law" },
  { id: "tax", title: "Payroll taxes and levies" },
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
]

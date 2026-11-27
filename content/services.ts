import { confirm } from "./placeholder"

export type Service = {
  slug: string
  title: string
  summary: string
  points: string[]
  /** Lucide icon name used by the services grid. */
  icon: "Handshake" | "Scale" | "Store" | "Users" | "Landmark" | "GraduationCap"
  /** Set if CEAZ has not yet confirmed it offers this service in this form. */
  availability?: string
}

export const servicesIntro =
  "CEAZ exists to represent employers and help them run compliant, productive workplaces. These are the areas we work in."

export const services: Service[] = [
  {
    slug: "bargaining",
    title: "Collective bargaining representation",
    summary: "We represent employers when wages and conditions are negotiated in the NEC for the Catering Industry.",
    points: [
      "Negotiating the industry agreement and its amendments with ZCHWU",
      "Negotiating wages, housing allowances and conditions of employment",
      "Explaining new agreements to members when they are signed",
    ],
    icon: "Handshake",
  },
  {
    slug: "labour-relations",
    title: "Labour relations and disciplinary advice",
    summary: "Free advice for members on labour law and relations, and representation when a matter reaches the NEC.",
    points: [
      "Representing employers in disciplinary hearings at the NEC",
      "Settling disputes between employers and employees",
      "Advice and representation on exemptions, retrenchments and short time",
    ],
    icon: "Scale",
  },
  {
    slug: "sme-compliance",
    title: "Guidance on compliance",
    summary: "Guidance for employers on the industry's employment requirements and collective agreements, written in plain language for businesses of every size.",
    points: [
      "Registering with the NEC",
      "Contracts for permanent, part-time and casual staff",
      "Understanding NEC fees and levies",
    ],
    icon: "Store",
  },
  {
    slug: "workforce-pensions",
    title: "Workforce planning and pension guidance",
    summary: "Guidance on staffing structures, grading and the industry pension arrangements.",
    points: [
      "Grading jobs and establishments correctly",
      "Pension fund obligations",
      "Representation on the Board of Trustees of the Catering Industry Pension Fund",
    ],
    icon: "Users",
  },
  {
    slug: "advocacy",
    title: "Policy advocacy",
    summary:
      "We put employers' views to government and regulators, working with partner bodies in tourism and hospitality.",
    points: [
      "Lobbying on the policy decisions that affect the industry",
      "Tax and levy changes affecting hospitality",
      "Recognition of the sector's contribution to Zimbabwe's economy",
    ],
    icon: "Landmark",
  },
  {
    slug: "training",
    title: "Skills capacitation",
    summary: "Supporting skills development and capacity building in the catering and hospitality industry, through seminars, training and learning opportunities with industry partners.",
    points: [
      "Seminars on labour matters and productivity",
      "Labour-law training for members",
      "Mentorship, leadership development and soft-skills training",
    ],
    icon: "GraduationCap",
    availability: confirm("training calendar and formats"),
  },
]

/** CEAZ's strategic priority areas, from its strategy document (supplied 16 November 2026). */
export const priorities = [
  {
    title: "People advisory support",
    body: "Working with industry partners to give members exclusive learning opportunities.",
  },
  {
    title: "Labour law advisory support",
    body: "A labour-law knowledge base for easy reference, proactive training for members, and partnerships with key labour-law stakeholders.",
  },
  {
    title: "Government lobbying",
    body: "Influencing key policy changes through lobbying and advocacy, guided by a government relations strategy.",
  },
  {
    title: "Pension Fund oversight",
    body: "Compliance with pension fund regulations, a governance framework for the fund, and engagement and education for its members.",
  },
]

/** What CEAZ does for the industry, from its membership leaflet (supplied 16 November 2026). */
export const mandate = [
  "Negotiating wages, housing allowances and conditions of employment for the industry",
  "Settling disputes between employers and employees",
  "Advising and representing employers on exemptions, retrenchments and short time",
  "Representing employers in disciplinary hearings at the NEC",
  "Running seminars on labour matters and productivity",
  "Representing employers on the NEC and on the Board of Trustees of the Catering Industry Pension Fund",
]

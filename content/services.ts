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
      "Putting members' views on wage reviews and allowances",
      "Explaining new agreements to members when they are signed",
    ],
    icon: "Handshake",
  },
  {
    slug: "labour-relations",
    title: "Labour relations and disciplinary advice",
    summary: "Practical guidance on disputes, disciplinary cases and the correct procedure under the code.",
    points: [
      "Disciplinary procedure and hearings",
      "Handling disputes before they reach the NEC",
      "Retrenchment steps under the current regulations",
    ],
    icon: "Scale",
    availability: confirm("scope of advisory service and who can use it"),
  },
  {
    slug: "sme-compliance",
    title: "Compliance help for small businesses",
    summary: "Plain-language help for small and family businesses with the rules that apply to them.",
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
    points: ["Grading jobs and establishments correctly", "Planning for seasonal demand", "Pension fund obligations"],
    icon: "Users",
  },
  {
    slug: "advocacy",
    title: "Policy advocacy",
    summary:
      "We put employers' views to government and regulators, working with partner bodies in tourism and hospitality.",
    points: [
      "Regulatory reform with labour partners",
      "Tax and levy changes affecting hospitality",
      "A service-delivery code for the industry",
    ],
    icon: "Landmark",
  },
  {
    slug: "training",
    title: "Training and skills",
    summary: "Skills development to help employers keep and grow talent and slow skills migration.",
    points: ["HR and labour-law briefings", "Skills development initiatives", "Professional and ethical governance"],
    icon: "GraduationCap",
    availability: confirm("training calendar and formats"),
  },
]

/** The president's stated priorities for CEAZ. */
export const priorities = [
  { title: "Regulatory reform", body: "Working with labour partners on rules that fit the industry today." },
  { title: "Skills development", body: "Building skills at home to slow the loss of trained staff abroad." },
  { title: "Service-delivery code", body: "A standard code for service delivery across the industry." },
  { title: "ESG", body: "Environmental, social and governance standards for hospitality employers." },
]

/** CEAZ's mandate, as described by its president. */
export const mandate = [
  "Representing employers in labour negotiations",
  "Promoting job creation",
  "Advising small businesses on regulation and compliance",
  "Guidance on workforce planning and pension funds",
  "Policy input through the NEC",
  "Promoting professional and ethical governance",
]

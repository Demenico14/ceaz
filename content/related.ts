/**
 * RELATED PAGES — the short "Related" lists at the foot of Labour Desk pages,
 * articles and documents. They help readers find the next step and help
 * search engines understand how the pages fit together. Edit the wording here.
 */
export type RelatedPage = { href: string; title: string; description: string }

export const relatedPages = {
  wages: {
    href: "/labour-desk/wages",
    title: "Minimum wages and allowances",
    description: "Rates by grade and establishment class, with effective dates and sources.",
  },
  conditions: {
    href: "/labour-desk/conditions",
    title: "Conditions summary",
    description: "Working hours, overtime, leave, casual work, deductions and wage exemptions.",
  },
  cba: {
    href: "/labour-desk/cba-library",
    title: "CBA library",
    description: "The industry's agreements, amendments, policies and NEC circulars.",
  },
  compliance: {
    href: "/labour-desk/compliance",
    title: "Compliance guides",
    description: "Labour law, NSSA, PAYE, ZIMDEF, licensing and data protection.",
  },
  covered: {
    href: "/who-is-covered",
    title: "Who is covered?",
    description: "Check whether the catering industry agreement applies to your business.",
  },
  faqs: {
    href: "/faqs",
    title: "Frequently asked questions",
    description: "Quick answers on the NEC, levies, wages, overtime and membership.",
  },
  membership: {
    href: "/membership",
    title: "Join CEAZ",
    description: "Membership for hotels, restaurants, fast food, clubs and small businesses.",
  },
  contact: {
    href: "/contact",
    title: "Ask CEAZ",
    description: "Email or call the association with your question.",
  },
} satisfies Record<string, RelatedPage>

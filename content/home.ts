import { photos } from "./images"

/** HOME PAGE copy. */
export const home = {
  hero: {
    title: "The employers' voice in Zimbabwe's catering and hospitality industry",
    intro:
      "We represent employers in labour relations and collective bargaining, and support hotels, restaurants, fast-food outlets, clubs and caterers to meet the industry's employment requirements.",
    primaryCta: { label: "Become a member", href: "/membership#apply" },
    secondaryCta: { label: "View CBAs and wages", href: "/labour-desk/cba-library" },
    /** Short fact under the buttons. */
    note: "Employer party to the NEC for the Catering Industry. Established in the 1930s and registered in 1979.",
    photo: photos.heroChef,
  },
  quickLinks: [
    {
      title: "Labour Desk",
      description: "Agreements, wages, conditions and NEC portals in one place.",
      href: "/labour-desk",
      icon: "ClipboardText",
    },
    {
      title: "Who is covered?",
      description: "Check whether the catering industry agreement applies to your business.",
      href: "/who-is-covered",
      icon: "Signpost",
    },
    {
      title: "NEC portals",
      description: "Register your establishment or a case with the NEC for the Catering Industry.",
      href: "/labour-desk#nec-portals",
      icon: "Bank",
    },
    {
      title: "Contact",
      description: "Email or call CEAZ with a membership or labour question.",
      href: "/contact",
      icon: "Mail",
    },
  ] as const,
  /**
   * Wording follows the President's 2026 AGM report (Clause 3 mandates and 2026 work).
   * CEAZ is the employers' association; the workers' unions and the NEC are separate bodies.
   */
  role: {
    title: "At the bargaining table for employers",
    body: [
      "CEAZ represents employers in the National Employment Council for the Catering Industry (NEC). There, employers and the workers' unions negotiate the collective agreement that sets wages and conditions across the industry, and CEAZ speaks for the employers' side.",
      "Our work rests on two mandates in the CEAZ Constitution: representing and protecting employers' interests in labour relations, collective bargaining and dispute resolution; and developing the industry through skills, workplace standards and responsible employment practices. In 2026 this meant supporting the industry's wage settlements, taking part in NEC decisions on exemption applications and supporting the reopening of the NEC office in Kariba.",
    ],
    photo: photos.bargainingTable,
  },
}

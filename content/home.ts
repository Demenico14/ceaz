import { photos } from "./images"

/** HOME PAGE copy. */
export const home = {
  hero: {
    title: "The employers' voice in Zimbabwe's catering and hospitality industry",
    intro:
      "We negotiate the industry's collective agreements on behalf of employers, and help hotels, restaurants, fast-food outlets, clubs and caterers comply with them.",
    primaryCta: { label: "Become a member", href: "/membership#apply" },
    secondaryCta: { label: "View CBAs and wages", href: "/labour-desk/cba-library" },
    /** Short fact under the buttons. */
    note: "Employer party to the NEC for the Catering Industry, and party to industry agreements since at least 1980.",
    photo: photos.heroChef,
  },
  quickLinks: [
    {
      title: "Labour Desk",
      description: "Agreements, wages, conditions and compliance guides in one place.",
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
      description: "Email or WhatsApp CEAZ with a membership or labour question.",
      href: "/contact",
      icon: "Mail",
    },
  ] as const,
  role: {
    title: "At the bargaining table for employers",
    body: [
      "CEAZ sits opposite the Zimbabwe Catering and Hotel Workers' Union in the National Employment Council for the Catering Industry. Together we agree the wages and conditions that apply across the industry.",
      "We have been a party to the industry's agreements since at least 1980. The agreement grades every establishment as Class 1A, 1 or 2 and sets a standard 45-hour week.",
    ],
    photo: photos.kitchenTeam,
  },
}

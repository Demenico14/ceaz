export type NavLink = { label: string; href: string; description?: string }
export type NavGroup = { label: string; href: string; children?: NavLink[] }

/** Main menu. Order here is the order shown in the header. */
export const mainNav: NavGroup[] = [
  {
    label: "About",
    href: "/about",
    children: [
      { label: "Who we are", href: "/about", description: "Our role in the NEC and our history" },
      { label: "Leadership", href: "/about/leadership", description: "President and executive" },
      { label: "Partners", href: "/about/partners", description: "Bodies we work with" },
      { label: "Constitution", href: "/about/constitution", description: "A summary of our rules" },
    ],
  },
  { label: "Who is covered?", href: "/who-is-covered" },
  { label: "Services", href: "/services" },
  {
    label: "Labour Desk",
    href: "/labour-desk",
    children: [
      { label: "Labour Desk overview", href: "/labour-desk", description: "Everything for HR managers in one place" },
      { label: "CBA library", href: "/labour-desk/cba-library", description: "Agreements, amendments and circulars" },
      { label: "Wages and allowances", href: "/labour-desk/wages", description: "Minimum wages by grade and class" },
      { label: "Conditions summary", href: "/labour-desk/conditions", description: "Hours, leave, overtime, levies" },
      { label: "Compliance hub", href: "/labour-desk/compliance", description: "Labour law and payroll obligations" },
      { label: "FAQs", href: "/faqs", description: "Quick answers for HR managers" },
    ],
  },
  { label: "Membership", href: "/membership" },
  {
    label: "News",
    href: "/news",
    children: [
      { label: "News", href: "/news" },
      { label: "Events and training", href: "/events" },
    ],
  },
  { label: "Contact", href: "/contact" },
]

export const footerNav: { heading: string; links: NavLink[] }[] = [
  {
    heading: "About CEAZ",
    links: [
      { label: "Who we are", href: "/about" },
      { label: "Leadership", href: "/about/leadership" },
      { label: "Partners", href: "/about/partners" },
      { label: "Constitution", href: "/about/constitution" },
      { label: "Services", href: "/services" },
      { label: "Membership", href: "/membership" },
    ],
  },
  {
    heading: "Labour Desk",
    links: [
      { label: "CBA library", href: "/labour-desk/cba-library" },
      { label: "Wages and allowances", href: "/labour-desk/wages" },
      { label: "Conditions summary", href: "/labour-desk/conditions" },
      { label: "Compliance hub", href: "/labour-desk/compliance" },
      { label: "Who is covered?", href: "/who-is-covered" },
      { label: "FAQs", href: "/faqs" },
    ],
  },
  {
    heading: "Connect",
    links: [
      { label: "News", href: "/news" },
      { label: "Events and training", href: "/events" },
      { label: "Contact us", href: "/contact" },
    ],
  },
]

export const legalNav: NavLink[] = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Cookie Notice", href: "/cookies" },
  { label: "Terms of Use", href: "/terms" },
]

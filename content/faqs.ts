/**
 * FAQs — question and answer pairs. Answers are plain text; keep them short.
 * `links` are optional follow-on pages.
 */
export type Faq = { q: string; a: string; links?: { label: string; href: string }[] }
export type FaqGroup = { title: string; items: Faq[] }

export const faqs: FaqGroup[] = [
  {
    title: "About CEAZ and the NEC",
    items: [
      {
        q: "What is the difference between CEAZ and the NEC?",
        a: "CEAZ is the employers' association. The National Employment Council for the Catering Industry (NEC) is the bargaining council where CEAZ and the workers' union, ZCHWU, agree wages and conditions. The NEC registers establishments, handles cases and collects NEC levies.",
        links: [{ label: "NEC portals", href: "/labour-desk#nec-portals" }],
      },
      {
        q: "Are NEC levies the same as CEAZ membership fees?",
        a: "No. The NEC levy (1.5% from the employee plus 1.5% from the employer) and the NEC declaration fee are paid to the NEC. CEAZ membership fees are separate and paid to CEAZ.",
        links: [{ label: "Conditions summary", href: "/labour-desk/conditions#nec-charges" }],
      },
      {
        q: "Do I have to be a CEAZ member to follow the agreement?",
        a: "The industry agreement applies to all employers it covers, whether or not they are CEAZ members. Membership gives you a say in how it is negotiated and access to CEAZ advice.",
      },
    ],
  },
  {
    title: "Wages and conditions",
    items: [
      {
        q: "Where can I find the current minimum wages?",
        a: "On our wages page. If our typed tables are not yet published, use the latest circular on the NEC downloads page.",
        links: [{ label: "Wages and allowances", href: "/labour-desk/wages" }],
      },
      {
        q: "How do I know my establishment class?",
        a: "The agreement grades establishments as Class 1A, 1 or 2. If you are unsure, ask CEAZ or the NEC.",
        links: [{ label: "Who is covered?", href: "/who-is-covered#classes" }],
      },
      {
        q: "What overtime rate applies?",
        a: "Overtime is paid at 1.5 times the normal rate, and at 2 times on rest days and public holidays. Check the agreement for full details.",
        links: [
          { label: "Main agreement (S.I. 25 of 2022)", href: "/labour-desk/cba-library/si-25-2022" },
          { label: "Conditions summary", href: "/labour-desk/conditions#hours" },
        ],
      },
      {
        q: "Can I pay less than the minimum wage if the business is struggling?",
        a: "Only with an NEC wage exemption. Even then, employees must get at least 50% of current wages, and the signed exemption agreement must reach the NEC within 14 days.",
        links: [{ label: "Wage exemptions", href: "/labour-desk/conditions#exemptions" }],
      },
    ],
  },
  {
    title: "Membership",
    items: [
      {
        q: "How do I join?",
        a: "Complete the online application. CEAZ will review it and send an invoice from accounts@ceaz.co.zw.",
        links: [{ label: "Apply online", href: "/membership#apply" }],
      },
      {
        q: "Can small businesses join?",
        a: "Yes. CEAZ members include small and family businesses as well as hotel groups and franchises.",
      },
    ],
  },
]

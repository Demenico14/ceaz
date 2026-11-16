import { tbc } from "./placeholder"

/** ABOUT PAGE copy. Use only facts CEAZ has confirmed. */
export const about = {
  intro:
    "The Catering Employers' Association of Zimbabwe (CEAZ) represents employers in the catering and hospitality industry. It is a labour negotiating body registered with the Ministry of Labour as the employer party to the National Employment Council for the Catering Industry, where it sits opposite the Zimbabwe Catering and Hotel Workers' Union (ZCHWU), and to the Catering Industry Pension Fund.",
  role: [
    "CEAZ negotiates the industry's wages and conditions with ZCHWU through the NEC. The resulting agreements are published as Statutory Instruments and bind employers across the industry.",
    "CEAZ also represents employers on the Board of Trustees of the Catering Industry Pension Fund, and supports members with advice on labour law and relations.",
    "We represent over 3,000 businesses in the hospitality, tourism and catering sectors, from SMEs to large establishments and multinational businesses invested in Zimbabwe: hotel chains and international franchises, fast-food outlets, entertainment venues and small family businesses.",
    "CEAZ influences the policy decisions that affect the industry, and works to make sure the government and other stakeholders recognise the sector's significant contribution to Zimbabwe's economy.",
  ],
  /** Timeline. Only dated, verified events (founding and registration supplied by CEAZ, 16 November 2026). */
  timeline: [
    {
      year: "1930s",
      title: "CEAZ is founded",
      body: "The Catering Employers' Association is established in the 1930s.",
    },
    {
      year: "1979",
      title: "Officially registered",
      body: "The Catering Employers' Association is officially registered on 17 April 1979.",
    },
    {
      year: "1980",
      title: "Catering Industry Pension Fund",
      body: "CEAZ plays a pivotal role in establishing the Catering Industry Pension Fund, a self-administered pension scheme for people working in the industry. It is a party to the fund's agreement, S.I. 359 of 1980.",
    },
    {
      year: "2012",
      title: "Consolidated agreement",
      body: "A consolidated collective bargaining agreement between CEAZ and ZCHWU is signed in Harare.",
    },
    {
      year: "2022",
      title: "General Conditions",
      body: "S.I. 25 of 2022 sets the current General Conditions for the industry, later amended.",
    },
    {
      year: "2026",
      title: "HIV-AIDS and TB Policy",
      body: "S.I. 123 of 2026 sets the industry's HIV-AIDS and TB workplace policy.",
    },
  ],
  // From the CEAZ strategy document, supplied 16 November 2026.
  mission: "Championing employer success in tourism and hospitality through innovative human capital solutions and industry advocacy.",
  vision:
    "To be the most visible, coherent and world-class employer association, providing value-adding business and human capital solutions to the tourism and hospitality sector in Zimbabwe.",
  values: ["Credibility", "Professionalism", "Integrity", "Proactive", "Transparency"],
  governance: [
    { label: "Constitution", value: "Read a summary of the rules", href: "/about/constitution" },
    { label: "Code of conduct", value: tbc("code of conduct (PDF)") },
    { label: "Annual reports", value: tbc("latest annual report (PDF)") },
    { label: "Registration number", value: tbc("registration number") },
  ],
}

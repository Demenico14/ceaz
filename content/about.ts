import { tbc } from "./placeholder"

/** ABOUT PAGE copy. Use only facts CEAZ has confirmed. */
export const about = {
  intro:
    "The Catering Employers' Association of Zimbabwe (CEAZ) represents employers in the catering and hospitality industry. It is the employer party to the collective bargaining agreements of the National Employment Council for the Catering Industry, sitting opposite the Zimbabwe Catering and Hotel Workers' Union (ZCHWU).",
  role: [
    "CEAZ negotiates the industry's wages and conditions with ZCHWU through the NEC. The resulting agreements are published as Statutory Instruments and bind employers across the industry.",
    "Our members range from large hotel chains and international franchises to fast-food outlets, entertainment venues and small family businesses.",
  ],
  /**
   * Timeline. Only dated, verified events. CEAZ to add its founding date and
   * other milestones from its own records.
   */
  timeline: [
    {
      year: tbc("founding year"),
      title: "CEAZ is founded",
      body: tbc("short history of the association's founding"),
    },
    {
      year: "1980",
      title: "Catering Industry Pension Fund",
      body: "CEAZ is a party to the Catering Industry Pension Fund agreement, S.I. 359 of 1980. It has been a party to industry agreements since at least this date.",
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
  mission: tbc("mission statement"),
  vision: tbc("vision statement"),
  governance: [
    { label: "Constitution", value: tbc("constitution (PDF)") },
    { label: "Code of conduct", value: tbc("code of conduct (PDF)") },
    { label: "Annual reports", value: tbc("latest annual report (PDF)") },
    { label: "Registration number", value: tbc("registration number") },
  ],
}

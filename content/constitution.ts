/**
 * CONSTITUTION — a plain-language summary of CEAZ's constitution, taken from
 * the copy with amendments supplied on 16 November 2026. That copy is still
 * being amended and names the association the "Hospitality and Catering
 * Employers' Association of Zimbabwe". Update this file when the final text
 * is adopted; quote the constitution itself in any dispute.
 */
export const constitutionIntro =
  "CEAZ is governed by a constitution adopted by its members. This page sums up its main rules in plain language."

export const constitutionNote =
  "This is a summary, not the constitution itself. The constitution is being amended, and its text refers to the association as the Hospitality and Catering Employers' Association of Zimbabwe. For the full text, ask the CEAZ office."

export type ConstitutionSection = { id: string; title: string; intro?: string; points: string[] }

export const constitutionSections: ConstitutionSection[] = [
  {
    id: "objects",
    title: "What the association is for",
    points: [
      "To promote, protect and co-ordinate the interests of its members.",
      "To encourage members to co-operate fully, so they take a united approach on matters that affect their common interests.",
      "To encourage and promote just and honourable good practice, and to oppose malpractice, in the industry.",
      "To encourage and promote membership of the association.",
    ],
  },
  {
    id: "membership",
    title: "Who can join",
    points: [
      "Ordinary membership is open to any employer that is registered with the industry's National Employment Council, or holds a certificate of registration or operating licence as an establishment issued in Zimbabwe, or both.",
      "Associate membership is open to any individual, partnership, company or establishment that the Executive Committee considers to be engaged in activities of allied interest to the association.",
      "Applications are made on the association's form. The Executive Committee decides whether an applicant is eligible and may accept or reject an application.",
      "An applicant who is refused is given the reasons on request, and may appeal to the next General Meeting.",
    ],
  },
  {
    id: "obligations",
    title: "What members agree to",
    points: [
      "To abide by the constitution and by any other conditions of membership decided in a General Meeting.",
      "To give the office their physical, postal and email addresses, and to say when these change.",
      "To pay subscriptions, which are due from the date the Executive Committee accepts the member.",
      "A member may nominate a person working in the industry to represent it at the association.",
    ],
  },
  {
    id: "leaving",
    title: "Leaving, arrears and re-admission",
    points: [
      "A member may resign by giving one calendar month's notice in writing. Money owed to the association must still be paid.",
      "A member more than 12 months in arrears may have its membership suspended or ended by the Executive Committee, and loses the benefits of membership, including the right to vote, until the arrears are paid.",
      "The Executive Committee may require a member to withdraw, on 30 days' notice that gives the reasons and explains how to appeal.",
      "No member may be suspended or expelled without first being given the chance to state their case to the Executive Committee, and there is a right of appeal to the next General Meeting.",
      "A former member may be re-admitted on conditions set by the Executive Committee.",
    ],
  },
  {
    id: "meetings",
    title: "General meetings",
    points: [
      "An Annual General Meeting is held every year, with at least 28 days' notice. It receives the President's report and the financial report, elects the Executive Committee and appoints the auditors.",
      "A Special General Meeting is called when a majority of the Executive Committee wants one, or when at least 25% of members ask for one in writing.",
      "The quorum for a General Meeting is 15 members. Decisions are made by a majority of the votes of members present, and members may vote by proxy.",
      "Changes to the constitution need a two-thirds majority at a Special or General Meeting.",
    ],
  },
  {
    id: "executive",
    title: "The Executive Committee",
    intro: "The Executive Committee is the association's governing body.",
    points: [
      "It is elected at the Annual General Meeting from nominations by paid-up ordinary members. The Presidium and committee are made up of representatives of each sector of the industry and each region.",
      "The incoming committee elects a President, who must have served at least two years on the committee, and two Vice Presidents, who must each have served at least one year.",
      "The President may not serve more than four consecutive years.",
      "The committee meets at least once every three months, and may co-opt up to four more members until the next Annual General Meeting.",
      "It appoints the Administrative Secretary and the Treasurer.",
    ],
  },
  {
    id: "finance",
    title: "Money and accounts",
    points: [
      "The financial year ends on 31 October.",
      "The accounts are audited within three months of the year end by an auditor appointed at the Annual General Meeting, and the audited accounts are sent to members with the notice of that meeting.",
      "The association's funds may not be used for electioneering or political purposes.",
    ],
  },
  {
    id: "fairness",
    title: "Fair treatment and consultation",
    points: [
      "No member or class of members may be discriminated against on grounds of race, tribe, political opinion, colour, creed or sex.",
      "The association consults its members before it enters collective bargaining negotiations, recommends collective job action, starts a new programme likely to affect members' rights and interests, or assigns an official to represent members in a matter of particular importance.",
    ],
  },
]

/** Seats on the Executive Committee, from the schedule to the constitution (confirmed by the Administrator, 16 November 2026). */
export const constitutionSeats = {
  total: 24,
  regions: [
    { name: "Harare", seats: 2 },
    { name: "Bulawayo", seats: 1 },
    { name: "Manicaland", seats: 1 },
    { name: "Mashonaland Central and East", seats: 1 },
    { name: "Mashonaland West", seats: 1 },
    { name: "Masvingo", seats: 1 },
    { name: "Matabeleland North", seats: 1 },
    { name: "Matabeleland South", seats: 1 },
    { name: "Midlands", seats: 1 },
  ],
  sectors: [
    { name: "Accommodation: hotels, motels, inns and lodges", seats: 4 },
    { name: "Accommodation: group head offices", seats: 2 },
    { name: "Accommodation: camps, guest houses, farm houses, residential clubs, self-catering establishments, hostels and boats", seats: 2 },
    { name: "Food and beverage: independent restaurants, cafés and other eating establishments", seats: 3 },
    { name: "Food and beverage: chains and franchises", seats: 2 },
    { name: "Food and beverage: non-residential clubs, bars and night clubs", seats: 1 },
  ],
}

import { photos, type Photo } from "./images"

export const membershipIntro =
  "CEAZ represents over 3,000 businesses, from large hotel chains and international franchises to fast-food outlets, entertainment venues and small family businesses. Membership gives you a voice in the agreement that sets your wage bill."

export const benefits = [
  {
    title: "A voice at the bargaining table",
    body: "Members' views shape CEAZ's position when wages and conditions are negotiated in the NEC.",
  },
  {
    title: "Free labour advice and representation",
    body: "Free advice on labour law and relations, and representation at the NEC in disciplinary hearings and in exemption, retrenchment and short-time meetings.",
  },
  {
    title: "Regular industry updates",
    body: "A regular update on industry matters, including new wage schedules, circulars and agreements, with plain-language summaries.",
  },
  {
    title: "Guidance on compliance",
    body: "Plain-language guidance on NEC registration, contracts, levies and the collective agreements, written for owners without an HR department.",
  },
  {
    title: "Policy advocacy",
    body: "CEAZ works with HAZ, TBCZ and other bodies on tax, levies, licensing and skills issues that affect your costs.",
  },
  {
    title: "Skills capacitation and events",
    body: "Seminars on labour matters and productivity that build skills across the industry, briefings on new agreements, and industry forums with partner associations.",
  },
]

export type MembershipCategory = {
  /** Stable key for this category's fees (edited in the dashboard). */
  key: string
  name: string
  who: string
  examples: string[]
  /** Placeholders here; the real figures are edited in the dashboard (Membership fees). */
  feeUsd: string
  feeZig: string
  photo: Photo
}

/** Subscription rates by number of staff (CEAZ subscription rates, supplied 16 November 2026). Edited in the dashboard. */
export const categories: MembershipCategory[] = [
  {
    key: "category-a",
    name: "Category A",
    who: "Businesses with 1 to 10 employees.",
    examples: ["$100 a month", "$300 a quarter"],
    feeUsd: "$1,200",
    feeZig: "",
    photo: photos.cafeOwner,
  },
  {
    key: "category-b",
    name: "Category B",
    who: "Businesses with 11 to 20 employees.",
    examples: ["$120 a month", "$360 a quarter"],
    feeUsd: "$1,440",
    feeZig: "",
    photo: photos.barista,
  },
  {
    key: "category-c",
    name: "Category C",
    who: "Businesses with 21 to 40 employees.",
    examples: ["$180 a month", "$540 a quarter"],
    feeUsd: "$2,160",
    feeZig: "",
    photo: photos.waiter,
  },
  {
    key: "category-d",
    name: "Category D",
    who: "Businesses with 41 to 75 employees.",
    examples: ["$200 a month", "$600 a quarter"],
    feeUsd: "$2,400",
    feeZig: "",
    photo: photos.kitchenTeam,
  },
  {
    key: "category-e",
    name: "Category E",
    who: "Businesses with 76 or more employees.",
    examples: ["$250 a month", "$750 a quarter"],
    feeUsd: "$3,000",
    feeZig: "",
    photo: photos.housekeeping,
  },
]

/** Joining and leaving, from the constitution (see content/constitution.ts). */
export const joiningRules = [
  {
    title: "Ordinary membership",
    body: "Open to any employer registered with the industry's National Employment Council, or holding a certificate of registration or operating licence as an establishment issued in Zimbabwe.",
  },
  {
    title: "Associate membership",
    body: "Open to individuals, partnerships, companies and establishments whose work the Executive Committee considers to be of allied interest to the association.",
  },
  {
    title: "Leaving",
    body: "A member may resign by giving one calendar month's notice in writing. Money owed to the association must still be paid.",
  },
]

export const feesNote =
  "CEAZ membership fees are separate from NEC charges. The NEC declaration fee and the 1.5% employer and 1.5% employee levies are paid to the NEC, not to CEAZ."

export const applicationSteps = [
  { title: "Apply online", body: "Complete the form below. It takes about five minutes." },
  { title: "We review", body: "CEAZ checks your details and contacts you." },
  { title: "Invoice and payment", body: "CEAZ sends your invoice and payment options by email." },
  { title: "Welcome", body: "You are added to member alerts and can use the Labour Desk." },
]

/** Options for the application form. Values are stored; labels are shown. */
export const sectorOptions = [
  { value: "hotel", label: "Hotel, lodge or resort" },
  { value: "restaurant", label: "Restaurant or café" },
  { value: "fast-food", label: "Fast food or takeaway" },
  { value: "bar-club", label: "Bar or night club" },
  { value: "casino-venue", label: "Casino or entertainment venue" },
  { value: "caterer-canteen", label: "Contract caterer or canteen" },
  { value: "boarding-house", label: "Boarding or guest house" },
  { value: "other", label: "Other" },
] as const

export const classOptions = [
  { value: "1A", label: "Class 1A" },
  { value: "1", label: "Class 1" },
  { value: "2", label: "Class 2" },
  { value: "unsure", label: "Not sure" },
] as const

export const heardAboutOptions = [
  { value: "nec", label: "Through the NEC" },
  { value: "colleague", label: "A colleague or another business" },
  { value: "association", label: "HAZ, TBCZ or another association" },
  { value: "event", label: "An event or training" },
  { value: "facebook", label: "Facebook" },
  { value: "search", label: "Web search" },
  { value: "other", label: "Other" },
] as const

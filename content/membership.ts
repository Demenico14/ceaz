import { confirm, tbc } from "./placeholder"
import { photos, type Photo } from "./images"

export const membershipIntro =
  "CEAZ members range from large hotel chains and international franchises to fast-food outlets, entertainment venues and small family businesses. Membership gives you a voice in the agreement that sets your wage bill."

export const benefits = [
  {
    title: "A voice at the bargaining table",
    body: "Members' views shape CEAZ's position when wages and conditions are negotiated in the NEC.",
  },
  {
    title: "Labour Desk advice",
    body: "Guidance on disciplinary cases, disputes, contracts and retrenchment from people who know the industry agreement.",
  },
  {
    title: "Early wage and gazette alerts",
    body: "Know when new wage schedules, circulars and agreements are issued, with plain-language summaries.",
  },
  {
    title: "Compliance help for smaller businesses",
    body: "Practical help with NEC registration, contracts and levies, written for owners without an HR department.",
  },
  {
    title: "Policy advocacy",
    body: "CEAZ works with HAZ, TBCZ and other bodies on tax, levies, licensing and skills issues that affect your costs.",
  },
  {
    title: "Training and events",
    body: "Briefings on new agreements and labour law, and industry forums with partner associations.",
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

export const categories: MembershipCategory[] = [
  {
    key: "hotel-groups",
    name: "Hotel groups",
    who: "Hotel chains, resorts and lodges, including international brands.",
    examples: ["Hotel groups", "Resorts and lodges", "Conference venues"],
    feeUsd: tbc("annual fee (USD)"),
    feeZig: tbc("annual fee (ZiG)"),
    photo: photos.housekeeping,
  },
  {
    key: "restaurants",
    name: "Restaurants and fast food",
    who: "Restaurants, cafés, takeaways and quick-service franchises.",
    examples: ["Restaurants", "Fast-food franchises", "Cafés and takeaways"],
    feeUsd: tbc("annual fee (USD)"),
    feeZig: tbc("annual fee (ZiG)"),
    photo: photos.kitchenTeam,
  },
  {
    key: "clubs",
    name: "Clubs and venues",
    who: "Night clubs, bars, casinos and entertainment venues.",
    examples: ["Night clubs and bars", "Casinos", "Entertainment venues"],
    feeUsd: tbc("annual fee (USD)"),
    feeZig: tbc("annual fee (ZiG)"),
    photo: photos.waiter,
  },
  {
    key: "sme",
    name: "Small and medium enterprises",
    who: "Family businesses, boarding houses, canteens and small caterers.",
    examples: ["Family-run businesses", "Boarding and guest houses", "Canteens and caterers"],
    feeUsd: tbc("annual fee (USD)"),
    feeZig: tbc("annual fee (ZiG)"),
    photo: photos.cafeOwner,
  },
]

export const feesNote =
  "CEAZ membership fees are separate from NEC charges. The NEC declaration fee and the 1.5% employer and 1.5% employee levies are paid to the NEC, not to CEAZ."

export const applicationSteps = [
  { title: "Apply online", body: "Complete the form below. It takes about five minutes." },
  { title: "We review", body: `CEAZ checks your details and contacts you. ${confirm("response time")}` },
  { title: "Invoice and payment", body: "accounts@ceaz.co.zw sends your invoice and payment options." },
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

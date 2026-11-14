import { tbc } from "./placeholder"
import type { Block } from "./news"

/**
 * EVENTS AND TRAINING — add entries below.
 * `date` is ISO (YYYY-MM-DD); use null with `dateLabel` when the date is not set.
 */
export type EventItem = {
  slug: string
  title: string
  date: string | null
  dateLabel?: string
  time?: string
  location: string
  type: "AGM" | "Training" | "Forum" | "Briefing"
  excerpt: string
  body: Block[]
  /** External registration link, or null if registration is by email. */
  registrationUrl: string | null
  isSample?: boolean
}

export const events: EventItem[] = [
  {
    slug: "sample-annual-general-meeting",
    title: "CEAZ Annual General Meeting",
    date: null,
    dateLabel: tbc("AGM date"),
    location: tbc("AGM venue"),
    type: "AGM",
    excerpt: "Members meet to review the year, receive reports and elect the executive.",
    registrationUrl: null,
    isSample: true,
    body: [
      { type: "p", text: "The AGM is open to members in good standing. Notice and papers will be sent to members." },
      { type: "p", text: "This is a sample event to show the layout. Replace it with the confirmed AGM details." },
    ],
  },
  {
    slug: "sample-hr-briefing-cba",
    title: "HR briefing: applying the industry agreement",
    date: null,
    dateLabel: tbc("briefing date"),
    location: tbc("venue or online link"),
    type: "Briefing",
    excerpt: "A practical session on hours, overtime, leave and NEC levies under the catering industry agreement.",
    registrationUrl: null,
    isSample: true,
    body: [
      {
        type: "ul",
        items: [
          "Who is covered and how classes work",
          "Overtime, leave and casual work",
          "Wage exemptions and the 14-day rule",
        ],
      },
      { type: "p", text: "This is a sample event to show the layout." },
    ],
  },
]

export function getEvents(): EventItem[] {
  return [...events].sort((a, b) => (a.date ?? "9999").localeCompare(b.date ?? "9999"))
}

export function getEvent(slug: string) {
  return events.find((e) => e.slug === slug)
}

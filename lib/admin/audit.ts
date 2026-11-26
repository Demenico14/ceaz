/** Words for the audit log: which part of the site a change was in, and where to open it. */
export const auditAreas: Record<string, { label: string; href?: (rowId: string) => string }> = {
  news: { label: "News", href: (id) => `/admin/news/${id}` },
  events: { label: "Events", href: (id) => `/admin/events/${id}` },
  documents: { label: "CBA library", href: (id) => `/admin/documents/${id}` },
  wage_schedules: { label: "Wages", href: (id) => `/admin/wages/${id}` },
  faq_groups: { label: "FAQs", href: () => "/admin/faqs" },
  faq_items: { label: "FAQs", href: () => "/admin/faqs" },
  leaders: { label: "Leadership", href: (id) => `/admin/leadership/${id}` },
  settings: {
    label: "Site settings",
    href: (key) =>
      ({
        president_quote: "/admin/leadership",
        site_contact: "/admin/contact-details",
        labour_conditions: "/admin/conditions",
        membership_fees: "/admin/membership-fees",
      })[key] ?? "/admin",
  },
  leadership_sections: { label: "Leadership", href: () => "/admin/leadership" },
  membership_categories: { label: "Membership fees", href: () => "/admin/membership-fees" },
  partners: { label: "Partners", href: () => "/admin/partners" },
  legal_pages: { label: "Legal pages", href: (slug) => `/admin/legal/${slug}` },
  membership_applications: { label: "Applications", href: (id) => `/admin/applications/${id}` },
  contact_messages: { label: "Messages", href: (id) => `/admin/messages/${id}` },
  event_registrations: { label: "Registrations", href: () => "/admin/registrations" },
  profiles: { label: "People", href: () => "/admin/people" },
  accounts: { label: "Accounts", href: () => "/admin/people" },
}

const fieldNames: Record<string, string> = {
  title: "title",
  slug: "web address",
  body: "text",
  excerpt: "summary",
  summary: "summary",
  sections: "sections",
  rows: "wage figures",
  allowances: "allowances",
  verified_by: "checker",
  notes: "notes",
  status: "status",
  file_url: "PDF",
  photo_url: "photo",
  image_url: "photo",
  image_caption: "photo caption",
  image_credit: "photo credit",
  question: "question",
  answer: "answer",
  position: "order",
  full_name: "name",
  registration_mode: "registration",
  registration_closes: "registration closing date",
  capacity: "places",
}

/** "title, text and PDF" from the changed-field list. */
export function describeChanges(changes: Record<string, unknown> | null): string {
  const keys = Object.keys(changes ?? {}).filter((k) => k !== "status" && k !== "role")
  if (!keys.length) return ""
  const names = [...new Set(keys.map((k) => fieldNames[k] ?? k.replace(/_/g, " ")))]
  return names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`
}

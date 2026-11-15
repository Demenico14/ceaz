/**
 * NEWS — add an entry to the top of the list to publish an article.
 * `body` is a list of blocks: paragraphs ("p"), headings ("h2") and lists ("ul").
 * Entries with `isSample: true` are examples and must be replaced before launch.
 */

export type Block = { type: "p"; text: string } | { type: "h2"; text: string } | { type: "ul"; items: string[] }

/** News categories, in the order the News page filter lists them. */
export const newsCategories = ["Wages and CBAs", "Notice", "Advocacy", "Press release", "Industry"] as const
export type NewsCategory = (typeof newsCategories)[number]

export type NewsItem = {
  slug: string
  title: string
  /** ISO date (YYYY-MM-DD) */
  date: string
  category: NewsCategory
  excerpt: string
  body: Block[]
  isSample?: boolean
}

export const news: NewsItem[] = [
  {
    slug: "sample-vat-on-tourism-services-2026",
    title: "15.5% VAT on tourism services: what employers need to know",
    date: "2026-01-15",
    category: "Advocacy",
    excerpt:
      "From 1 January 2026, tourism services that were zero-rated now carry VAT at 15.5%. Here is what that means for members.",
    isSample: true,
    body: [
      {
        type: "p",
        text: "From 1 January 2026, tourism services that were previously zero-rated are charged VAT at 15.5%. Many operators had already contracted their 2026 rates before the change.",
      },
      { type: "h2", text: "What to do now" },
      {
        type: "ul",
        items: [
          "Check your contracted rates with tour operators and agents.",
          "Speak to your tax adviser about invoices that span the change.",
          "Follow ZIMRA guidance for the current rules.",
        ],
      },
      {
        type: "p",
        text: "This is a sample article to show the layout. CEAZ will replace it with its own position statement.",
      },
    ],
  },
  {
    slug: "sample-website-launch",
    title: "CEAZ launches its new website",
    date: "2026-11-14",
    category: "Notice",
    excerpt:
      "The new site brings agreements, wage schedules and compliance guides together for hospitality HR managers.",
    isSample: true,
    body: [
      {
        type: "p",
        text: "The Catering Employers' Association of Zimbabwe has a new website. It brings the industry's collective agreements, wage schedules and compliance guides together in one place.",
      },
      {
        type: "p",
        text: "This is a sample article to show the layout. Replace it with the real announcement before launch.",
      },
    ],
  },
]

export function getNews(): NewsItem[] {
  return [...news].sort((a, b) => b.date.localeCompare(a.date))
}

export function getNewsItem(slug: string) {
  return news.find((n) => n.slug === slug)
}

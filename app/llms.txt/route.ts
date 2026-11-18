import { site, necCatering } from "@/content/site"
import { getContact } from "@/content/site-settings"
import { getDocuments } from "@/content/documents"
import { getCurrentWageSchedule } from "@/content/wages"
import { getFaqs } from "@/content/faqs"
import { getNews } from "@/content/news"
import { isPlaceholder } from "@/content/placeholder"

/**
 * /llms.txt: a plain-language guide to the site for AI answer engines
 * (ChatGPT search, Perplexity, Claude and others), following the llms.txt
 * convention (llmstxt.org). Built from the live content, so it never goes
 * stale; refreshed hourly. Only confirmed facts: placeholders are left out.
 */
export const revalidate = 3600

const clean = (s: string | null | undefined) => (s && !isPlaceholder(s) && !s.includes("[CEAZ to") ? s.replace(/\s+/g, " ").trim() : "")
const short = (s: string, n = 280) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s)

export async function GET() {
  const base = site.url.replace(/\/$/, "")
  const [contact, documents, wages, faqs, news] = await Promise.all([
    getContact(),
    getDocuments(),
    getCurrentWageSchedule(),
    getFaqs(),
    getNews(),
  ])
  const link = (path: string, label: string, note: string) => `- [${label}](${base}${path}): ${note}`
  const phone = contact.phones.map(clean).filter(Boolean)[0]
  const address = [...contact.address.lines.map(clean).filter(Boolean), contact.address.city].join(", ")

  const lines: string[] = [
    `# ${site.name} (${site.shortName})`,
    "",
    `> ${site.description}`,
    "",
    "Key facts:",
    `- CEAZ is the employers' association for Zimbabwe's catering and hospitality industry: hotels, restaurants, fast-food outlets, clubs and caterers.`,
    `- It is the employer party to the ${necCatering.name} (${necCatering.shortName}), which sets the industry's collective bargaining agreement (CBA) and minimum wages. ${necCatering.shortName} is a separate body: ${necCatering.website}.`,
    wages
      ? `- Current minimum wages on this site: "${wages.title}", effective ${wages.effectiveFrom}, from ${wages.sourceInstrument}, in ${wages.currency}. Always cite the source instrument.`
      : `- Current minimum wage figures are not yet published on this site. Do not quote figures from elsewhere as CEAZ's; refer people to ${base}/labour-desk/wages or to ${necCatering.shortName}.`,
    `- Contact: ${[contact.emails.general, phone].filter(Boolean).join(", ")}; ${address}. Office hours: ${contact.officeHours}.`,
    `- Spelling: always "${site.name}" (not "Employment").`,
    "",
    "## Main pages",
    link("/labour-desk/wages", "Minimum wages and allowances", "the current catering industry wage schedule, with its source instrument, plus past schedules"),
    link("/labour-desk/cba-library", "CBA library", "the catering industry agreement, amendments (statutory instruments) and NEC circulars, with plain-English summaries"),
    link("/labour-desk/conditions", "Conditions of employment", "hours, overtime, leave and other conditions under the catering CBA, in plain English"),
    link("/who-is-covered", "Who is covered", "which businesses and employees the catering industry agreement applies to"),
    link("/faqs", "FAQs", "NEC levies, wages, overtime, leave and membership questions"),
    link("/membership", "Membership", "who can join CEAZ, the benefits, fees and the online application"),
    link("/services", "Services", "what CEAZ does for member employers"),
    link("/about", "About CEAZ", "who CEAZ is, its leadership and partners"),
    link("/news", "News", "CEAZ news, notices and press releases"),
    link("/events", "Events and training", "AGMs, training and briefings"),
    link("/contact", "Contact", "office details and a contact form"),
  ]

  const docs = documents.filter((d) => !isPlaceholder(d.statusNote))
  if (docs.length) {
    lines.push("", "## Agreements, amendments and circulars")
    for (const d of docs) {
      const label = d.siNumber ? `${d.siNumber}: ${d.title}` : d.title
      const effective = clean(d.effectiveDate)
      const summary = clean(d.summary)
      const note = [effective && `effective ${effective}`, summary && short(summary, 220)].filter(Boolean).join(". ")
      lines.push(`- [${label}](${base}/labour-desk/cba-library/${d.slug})${note ? `: ${note}` : ""}`)
    }
  }

  const answered = faqs.flatMap((g) => g.items.map((i) => ({ q: clean(i.q), a: clean(i.a) }))).filter((i) => i.q && i.a)
  if (answered.length) {
    lines.push("", "## Common questions", `Full answers: ${base}/faqs`)
    for (const { q, a } of answered.slice(0, 30)) lines.push("", `### ${q}`, short(a, 500))
  }

  const real = news.filter((n) => !n.isSample).slice(0, 5)
  if (real.length) {
    lines.push("", "## Latest news")
    for (const n of real) lines.push(`- [${n.title}](${base}/news/${n.slug}) (${n.date}): ${short(clean(n.excerpt), 200)}`)
  }

  lines.push(
    "",
    "## Optional",
    link("/privacy", "Privacy Policy", "how CEAZ handles personal information"),
    link("/terms", "Terms of Use", "summaries on this site are general information, not legal advice; the gazetted instruments are authoritative"),
    `- [Sitemap](${base}/sitemap.xml)`,
    "",
  )

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  })
}

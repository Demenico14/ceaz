import "server-only"
import { keepValid } from "@/lib/content-guard"
import { readSingle } from "@/lib/content-store"
import { publicClient } from "@/lib/supabase/public"
import { supabaseConfigured } from "@/lib/supabase/env"
import { faqsFileSchema, type FaqGroup } from "./schema"

/**
 * FAQs — edited in the dashboard (/admin → FAQs). Read from Supabase; without
 * Supabase settings, from content/data/faqs.json. Answers are plain text.
 */
export type { Faq, FaqGroup } from "./schema"

export async function getFaqs(): Promise<FaqGroup[]> {
  if (!supabaseConfigured()) return readSingle("faqs.json", faqsFileSchema).groups
  const { data, error } = await publicClient()
    .from("faq_groups")
    .select("title, position, faq_items (question, answer, links, position)")
    .order("position")
  if (error) throw new Error(`Could not load FAQs from Supabase: ${error.message}`)
  const groupSchema = faqsFileSchema.shape.groups.element
  const itemSchema = groupSchema.shape.items.element
  return keepValid("/faqs", data, (g) => `FAQ group "${g.title}"`, (g) =>
    groupSchema.parse({
      title: g.title,
      items: keepValid(
        "/faqs",
        [...(g.faq_items ?? [])].sort((a, b) => a.position - b.position),
        (i) => `FAQ "${i.question}"`,
        (i) => itemSchema.parse({ q: i.question, a: i.answer, links: i.links }),
      ),
    }),
  )
}

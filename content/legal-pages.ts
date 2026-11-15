import "server-only"
import { z } from "zod"
import { publicClient } from "@/lib/supabase/public"
import { supabaseConfigured } from "@/lib/supabase/env"
import { cookieNotice, privacyNotice, terms, type LegalDoc } from "./legal"
import type { Block } from "./schema"

/**
 * PRIVACY NOTICE, TERMS OF USE AND COOKIE NOTICE — edited in the dashboard
 * (/admin → Legal pages). Read from Supabase; without Supabase settings, from
 * the drafts in content/legal.ts. Each section's text is Markdown.
 */
export const legalSlugs = ["privacy", "terms", "cookies"] as const
export type LegalSlug = (typeof legalSlugs)[number]

export const legalPageSchema = z.object({
  title: z.string().trim().min(2),
  intro: z.string().trim(),
  lastUpdated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  isDraft: z.boolean(),
  sections: z.array(z.object({ heading: z.string().trim().min(1), body: z.string() })),
})
export type LegalPageContent = z.output<typeof legalPageSchema>

const fallbacks: Record<LegalSlug, LegalDoc> = { privacy: privacyNotice, terms, cookies: cookieNotice }

/** The original block format as Markdown (used for the built-in drafts). */
export function blocksToMarkdown(blocks: Block[]) {
  return blocks
    .map((b) => (b.type === "p" ? b.text : b.type === "h2" ? `### ${b.text}` : b.items.map((i) => `- ${i}`).join("\n")))
    .join("\n\n")
}

export async function getLegalPage(slug: LegalSlug): Promise<LegalPageContent> {
  if (!supabaseConfigured()) {
    const doc = fallbacks[slug]
    return {
      ...doc,
      sections: doc.sections.map((s) => ({ heading: s.heading, body: blocksToMarkdown(s.blocks) })),
    }
  }
  const { data, error } = await publicClient()
    .from("legal_pages")
    .select("title, intro, last_updated, is_draft, sections")
    .eq("slug", slug)
    .single()
  if (error) throw new Error(`Could not load the ${slug} page from Supabase: ${error.message}`)
  return legalPageSchema.parse({ ...data, lastUpdated: data.last_updated, isDraft: data.is_draft })
}

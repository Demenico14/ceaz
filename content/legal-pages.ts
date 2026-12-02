import "server-only"
import { reportBadEntry } from "@/lib/content-guard"
import { z } from "zod"
import { publicClient } from "@/lib/supabase/public"
import { supabaseConfigured } from "@/lib/supabase/env"
import { cookieNotice, privacyNotice, terms, type LegalDoc } from "./legal"
import privacyFinal from "./data/legal/legal-privacy.json"
import termsFinal from "./data/legal/legal-terms.json"
import { fullAddress, getContact } from "./site-settings"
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

/**
 * Words in double braces are filled in from the contact details (Dashboard →
 * Contact details), so the legal pages always show the current ones:
 * {{DPO email}}, {{POTRAZ licence}}, {{address}}, {{email}}, {{phone}}. The Data Protection
 * Officer is named by role only, never by name.
 */
export const legalTokens = ["DPO email", "POTRAZ licence", "address", "email", "phone"] as const

async function fillTokens(page: LegalPageContent): Promise<LegalPageContent> {
  const c = await getContact()
  const values: Record<string, string> = {
    "dpo email": c.dpo.email,
    "potraz licence": c.potrazLicence,
    address: fullAddress(c),
    email: c.emails.general,
    phone: c.phones.join(", "),
  }
  const fill = (t: string) => t.replace(/\{\{\s*([^}]+?)\s*\}\}/g, (m, k: string) => values[k.toLowerCase()] ?? m)
  return { ...page, intro: fill(page.intro), sections: page.sections.map((s) => ({ heading: fill(s.heading), body: fill(s.body) })) }
}

export async function getLegalPage(slug: LegalSlug): Promise<LegalPageContent> {
  return fillTokens(await loadLegalPage(slug))
}

/** The final Privacy Policy and Terms of Use (content/data/legal/); the Cookie Notice from content/legal.ts. */
function builtInLegalPage(slug: LegalSlug): LegalPageContent {
  if (slug === "privacy") return legalPageSchema.parse(privacyFinal)
  if (slug === "terms") return legalPageSchema.parse(termsFinal)
  const doc = fallbacks[slug]
  return {
    ...doc,
    sections: doc.sections.map((s) => ({ heading: s.heading, body: blocksToMarkdown(s.blocks) })),
  }
}

async function loadLegalPage(slug: LegalSlug): Promise<LegalPageContent> {
  if (!supabaseConfigured()) return builtInLegalPage(slug)
  const { data, error } = await publicClient()
    .from("legal_pages")
    .select("title, intro, last_updated, is_draft, sections")
    .eq("slug", slug)
    .single()
  if (error) throw new Error(`Could not load the ${slug} page from Supabase: ${error.message}`)
  const parsed = legalPageSchema.safeParse({ ...data, lastUpdated: data.last_updated, isDraft: data.is_draft })
  if (parsed.success) return parsed.data
  // A broken saved version must not take the page down: show the built-in text instead.
  reportBadEntry(`/${slug}`, `The saved ${slug} page`, parsed.error)
  return builtInLegalPage(slug)
}

import "server-only"
import { readCollection } from "@/lib/content-store"
import { publicClient } from "@/lib/supabase/public"
import { supabaseConfigured } from "@/lib/supabase/env"
import { newsSchema, type NewsItem } from "./schema"

/**
 * NEWS — edited in the dashboard (/admin → News). Read from Supabase
 * (published stories only); without Supabase settings, from content/data/news/.
 * Stories marked "Sample" are layout examples: replace them before launch.
 */
export { newsCategories, type NewsCategory, type NewsItem } from "./schema"

async function load(): Promise<NewsItem[]> {
  if (!supabaseConfigured()) return readCollection("news", newsSchema)
  const { data, error } = await publicClient()
    .from("news")
    .select("slug, title, date, category, excerpt, body, is_sample")
    .eq("status", "published")
  if (error) throw new Error(`Could not load news from Supabase: ${error.message}`)
  return data.map((r) => ({
    ...newsSchema.parse({ ...r, isSample: r.is_sample }),
    slug: r.slug,
  }))
}

/** Published stories, newest first. */
export async function getNews(): Promise<NewsItem[]> {
  return (await load()).sort((a, b) => b.date.localeCompare(a.date))
}

export async function getNewsItem(slug: string) {
  return (await getNews()).find((n) => n.slug === slug)
}

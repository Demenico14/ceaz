import "server-only"
import { keepValid } from "@/lib/content-guard"
import { readCollection } from "@/lib/content-store"
import { publicClient } from "@/lib/supabase/public"
import { supabaseConfigured } from "@/lib/supabase/env"
import { newsSchema, type NewsItem } from "./schema"

/**
 * NEWS — edited in the dashboard (/admin → News). Read from Supabase
 * (published stories only); without Supabase settings, from content/data/news/.
 * Stories marked "Sample" are layout examples: they stay in the dashboard but
 * are never shown on the public site. Untick "Sample" to publish one.
 * Each story may have a lead photo: `image_url`, `image_caption` and
 * `image_credit` in Supabase; `image`, `imageCaption`, `imageCredit` in JSON.
 */
export { newsCategories, type NewsCategory, type NewsItem } from "./schema"

async function load(): Promise<NewsItem[]> {
  if (!supabaseConfigured()) return readCollection("news", newsSchema).filter((n) => !n.isSample)
  const { data, error } = await publicClient()
    .from("news")
    .select("slug, title, date, category, excerpt, body, is_sample, image_url, image_caption, image_credit")
    .eq("status", "published")
    .eq("is_sample", false)
  if (error) throw new Error(`Could not load news from Supabase: ${error.message}`)
  return keepValid("/news", data, (r) => `News story "${r.title || r.slug}"`, (r) => ({
    ...newsSchema.parse({
      ...r,
      isSample: r.is_sample,
      image: r.image_url,
      imageCaption: r.image_caption,
      imageCredit: r.image_credit,
    }),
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

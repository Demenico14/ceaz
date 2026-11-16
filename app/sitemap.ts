import type { MetadataRoute } from "next"
import { site } from "@/content/site"
import { getDocuments } from "@/content/documents"
import { getNews } from "@/content/news"
import { getEvents } from "@/content/events"

export const dynamic = "force-static"

const staticRoutes = [
  "",
  "/about",
  "/about/leadership",
  "/about/partners",
  "/about/constitution",
  "/who-is-covered",
  "/services",
  "/labour-desk",
  "/labour-desk/cba-library",
  "/labour-desk/wages",
  "/labour-desk/conditions",
  "/labour-desk/compliance",
  "/faqs",
  "/membership",
  "/news",
  "/events",
  "/contact",
  "/privacy",
  "/cookies",
  "/terms",
]

/** Build time: static pages change only when the site is rebuilt. */
const BUILT = new Date()

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const documents = await getDocuments()
  const news = await getNews()
  const events = await getEvents()
  const base = site.url.replace(/\/$/, "")
  return [
    ...staticRoutes.map((p) => ({
      url: `${base}${p}`,
      lastModified: BUILT,
      changeFrequency: (p.startsWith("/labour-desk") ? "weekly" : "monthly") as "weekly" | "monthly",
      priority: p === "" ? 1 : p.startsWith("/labour-desk") || p === "/membership" ? 0.8 : 0.5,
    })),
    ...documents.map((d) => ({
      url: `${base}/labour-desk/cba-library/${d.slug}`,
      lastModified: BUILT,
      changeFrequency: "monthly" as const,
      priority: d.isCurrentMainAgreement ? 0.8 : 0.6,
    })),
    // Sample entries are excluded so they are never indexed.
    ...news
      .filter((n) => !n.isSample)
      .map((n) => ({ url: `${base}/news/${n.slug}`, lastModified: n.date, priority: 0.5 })),
    ...events.filter((e) => !e.isSample).map((e) => ({ url: `${base}/events/${e.slug}`, priority: 0.4 })),
  ]
}

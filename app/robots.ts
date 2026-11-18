import type { MetadataRoute } from "next"
import { site } from "@/content/site"
import { answerBots, trainingBots } from "@/lib/ai-bots"

export const dynamic = "force-static"

export default function robots(): MetadataRoute.Robots {
  const base = site.url.replace(/\/$/, "")
  const privateAreas = ["/admin", "/api/", "/unsubscribe"]
  return {
    rules: [
      // AI training crawlers: not welcome (also refused by the server; see lib/ai-bots.ts).
      { userAgent: [...trainingBots], disallow: "/" },
      // AI answer engines (ChatGPT search, Perplexity, Claude…): welcome on the public site, so they can cite it.
      { userAgent: [...answerBots], allow: "/", disallow: privateAreas },
      // Everyone else, including search engines: the public site, never the dashboard.
      { userAgent: "*", allow: "/", disallow: privateAreas },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  }
}

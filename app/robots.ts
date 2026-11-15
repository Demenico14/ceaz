import type { MetadataRoute } from "next"
import { site } from "@/content/site"
import { aiBots } from "@/lib/ai-bots"

export const dynamic = "force-static"

export default function robots(): MetadataRoute.Robots {
  const base = site.url.replace(/\/$/, "")
  return {
    rules: [
      // AI crawlers: not welcome anywhere (they are also refused by the server; see lib/ai-bots.ts).
      { userAgent: [...aiBots], disallow: "/" },
      // Everyone else, including search engines: the public site, never the dashboard.
      { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  }
}

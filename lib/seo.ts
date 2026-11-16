import type { Metadata } from "next"
import { site } from "@/content/site"

/**
 * Per-page metadata: title, description, canonical URL, Open Graph and
 * Twitter cards. The root layout adds " | CEAZ" to the title; social cards
 * carry the full name.
 */
export function pageMetadata({
  title,
  description,
  path,
  type = "website",
  publishedTime,
  image,
}: {
  title: string
  description: string
  path: string
  type?: "website" | "article"
  publishedTime?: string
  /** Social card image for this page (e.g. a news story's photo); the site default otherwise. */
  image?: { url: string; alt: string }
}): Metadata {
  const fullTitle = `${title} | ${site.name}`
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      title: fullTitle,
      description,
      url: path,
      siteName: site.name,
      locale: "en_ZW",
      images: image ? [{ url: image.url, alt: image.alt }] : [{ url: site.ogImage, width: 1200, height: 630, alt: site.name }],
      ...(publishedTime ? { publishedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [image?.url ?? site.ogImage],
    },
  }
}

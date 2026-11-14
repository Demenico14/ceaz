import type { MetadataRoute } from "next"
import { site } from "@/content/site"

export const dynamic = "force-static"

/** Web app manifest: name, colours and icons for "Add to home screen" and search engines. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: site.shortName,
    description: site.description,
    start_url: "/",
    display: "standalone",
    background_color: "#f7f4f1",
    theme_color: "#5f0403",
    lang: "en-GB",
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/brand/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  }
}

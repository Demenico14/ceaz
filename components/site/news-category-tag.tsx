import type { NewsCategory } from "@/content/schema"
import { Badge, type BadgeTone } from "./badge"

/**
 * Category colours, so readers can spot "Wages and CBAs" at a glance. Green is
 * kept for success messages, so general categories use the neutral tone.
 */
export const newsCategoryTone: Record<NewsCategory, BadgeTone> = {
  "Wages and CBAs": "brand",
  Notice: "info",
  Advocacy: "accent",
  "Press release": "neutral",
  Industry: "neutral",
}

export function NewsCategoryTag({ category }: { category: NewsCategory }) {
  return <Badge tone={newsCategoryTone[category]}>{category}</Badge>
}

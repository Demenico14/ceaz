import type { NewsCategory } from "@/content/news"
import { Badge, type BadgeTone } from "./badge"

/** One colour per news category, so readers can spot "Wages and CBAs" at a glance. */
export const newsCategoryTone: Record<NewsCategory, BadgeTone> = {
  "Wages and CBAs": "brand",
  Notice: "info",
  Advocacy: "accent",
  "Press release": "neutral",
  Industry: "success",
}

export function NewsCategoryTag({ category }: { category: NewsCategory }) {
  return <Badge tone={newsCategoryTone[category]}>{category}</Badge>
}

import Link from "next/link"
import type { NewsItem } from "@/content/schema"
import { formatDate } from "@/lib/format"
import { ArrowRight } from "./icons"
import { Badge } from "./badge"
import { NewsCategoryTag } from "./news-category-tag"

/** News card: date and category, title, excerpt. The whole card is clickable. */
export function NewsCard({ item }: { item: NewsItem }) {
  return (
    <article className="card-link group relative flex h-full flex-col p-6 lg:p-7">
      <div className="mb-3 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <NewsCategoryTag category={item.category} />
        <time dateTime={item.date}>{formatDate(item.date)}</time>
        {item.isSample && <Badge tone="warning">Sample</Badge>}
      </div>
      <h3 className="text-xl">
        <Link href={`/news/${item.slug}`} className="after:absolute after:inset-0 after:rounded-lg">
          {item.title}
        </Link>
      </h3>
      <p className="mt-2 flex-1 leading-relaxed text-muted-foreground">{item.excerpt}</p>
      <span className="mt-5 inline-flex items-center gap-1.5 text-[15px] font-semibold text-primary">
        Read more <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </span>
    </article>
  )
}

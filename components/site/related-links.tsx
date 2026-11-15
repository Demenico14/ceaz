import Link from "next/link"
import type { RelatedPage } from "@/content/related"
import { ArrowRight } from "./icons"
import { Section } from "./section"

/**
 * "Related" list at the foot of a page: three or four next steps as a
 * divided list (not cards), each with a one-line description.
 */
export function RelatedLinks({
  title = "Related",
  items,
  id = "related-title",
}: {
  title?: string
  items: RelatedPage[]
  /** Unique per page when a page has more than one list. */
  id?: string
}) {
  return (
    <Section tone="muted" aria-labelledby={id} className="py-14 lg:py-16">
      <h2 id={id} className="mb-6 text-2xl">
        {title}
      </h2>
      <ul className="grid gap-x-12 border-t border-border md:grid-cols-2">
        {items.map((p) => (
          <li key={p.href} className="border-b border-border">
            <Link href={p.href} className="group flex min-h-11 items-start justify-between gap-4 py-5">
              <span>
                <span className="block text-lg font-semibold text-primary group-hover:underline group-hover:underline-offset-4">
                  {p.title}
                </span>
                <span className="mt-1 block text-[15px] leading-relaxed text-muted-foreground">{p.description}</span>
              </span>
              <ArrowRight
                aria-hidden
                className="mt-1.5 h-5 w-5 shrink-0 text-primary transition-transform duration-200 group-hover:translate-x-1"
              />
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  )
}

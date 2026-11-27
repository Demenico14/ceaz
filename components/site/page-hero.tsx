import Link from "next/link"
import { ChevronRight } from "@/components/site/icons"
import type { Photo as PhotoData } from "@/content/images"
import { Photo } from "./photo"
import { BreadcrumbJsonLd } from "./json-ld"

export type Crumb = { label: string; href?: string }

/**
 * Inner-page hero: a soft tinted band (easy on the eyes) with breadcrumbs,
 * a bold title and a short intro. With `photo`, the page gets a human face
 * on the right, framed so text never sits on top of the image. `media` puts
 * something else in that place instead, such as a photo carousel.
 */
export function PageHero({
  title,
  intro,
  breadcrumbs,
  children,
  photo,
  media,
  mediaFullWidth = false,
}: {
  /** @deprecated Kicker labels are no longer rendered. */
  eyebrow?: string
  title: string
  intro?: React.ReactNode
  breadcrumbs?: Crumb[]
  children?: React.ReactNode
  photo?: PhotoData
  /** Shown on the right instead of `photo` (for example a carousel). */
  media?: React.ReactNode
  /** Show `media` full width under the title and intro, instead of beside them. */
  mediaFullWidth?: boolean
}) {
  const side = Boolean(photo || (media && !mediaFullWidth))
  return (
    <section className="bg-tint px-6 pt-28 pb-14 lg:px-8 lg:pt-36 lg:pb-20">
      <div
        className={
          side
            ? "mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16"
            : "mx-auto max-w-7xl"
        }
      >
        <div>
          {breadcrumbs && breadcrumbs.length > 0 && <BreadcrumbJsonLd items={breadcrumbs} />}
          {breadcrumbs && breadcrumbs.length > 0 && (
            <nav aria-label="Breadcrumb" className="mb-4">
              <ol className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
                <li>
                  <Link
                    href="/"
                    className="inline-flex min-h-11 min-w-11 items-center hover:text-primary hover:underline"
                  >
                    Home
                  </Link>
                </li>
                {breadcrumbs.map((c) => (
                  <li key={c.label} className="flex items-center gap-1 whitespace-nowrap">
                    <ChevronRight aria-hidden className="h-3.5 w-3.5" />
                    {c.href ? (
                      <Link
                        href={c.href}
                        className="inline-flex min-h-11 min-w-11 items-center hover:text-primary hover:underline"
                      >
                        {c.label}
                      </Link>
                    ) : (
                      <span
                        aria-current="page"
                        className="inline-flex min-h-11 items-center font-medium text-foreground"
                      >
                        {c.label}
                      </span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
          )}
          <div className="max-w-3xl">
            <h1 className="text-4xl leading-[1.08] md:text-5xl lg:text-[3.5rem]">{title}</h1>
            {intro && (
              <div className="mt-5 max-w-[60ch] text-lg leading-relaxed text-muted-foreground lg:text-xl">{intro}</div>
            )}
            {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
          </div>
        </div>
        {media && !mediaFullWidth && <div className="min-w-0">{media}</div>}
        {photo && !media && (
          <Photo
            photo={photo}
            priority
            className="aspect-[16/9] w-full shadow-raised sm:aspect-[4/3] lg:aspect-[5/4]"
            sizes="(max-width: 1024px) 100vw, 45vw"
          />
        )}
      </div>
      {media && mediaFullWidth && <div className="mx-auto mt-10 max-w-7xl lg:mt-14">{media}</div>}
    </section>
  )
}

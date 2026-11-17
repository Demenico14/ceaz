import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, ChevronRight } from "@/components/site/icons"
import { getNews, getNewsItem, type NewsItem } from "@/content/news"
import { site } from "@/content/site"
import { formatDate } from "@/lib/format"
import { pageMetadata } from "@/lib/seo"
import { Section } from "@/components/site/section"
import { Markdown } from "@/components/site/markdown"
import { Notice } from "@/components/site/notice"
import { LongRead } from "@/components/site/reading-progress"
import { BreadcrumbJsonLd } from "@/components/site/json-ld"
import { NewsImage, NewsKicker, NewsTeaser } from "@/components/site/news-story"
import { NewsRuleHeading } from "@/components/site/news-list"
import { RelatedLinks } from "@/components/site/related-links"
import { relatedPages } from "@/content/related"

type Props = { params: Promise<{ slug: string }> }

// New entries published from the dashboard render on first visit, then stay cached.
export const dynamicParams = true

export async function generateStaticParams() {
  return (await getNews()).map((n) => ({ slug: n.slug }))
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const item = await getNewsItem(slug)
  if (!item) return {}
  const meta = pageMetadata({
    title: item.title,
    description: item.excerpt,
    path: `/news/${item.slug}`,
    type: "article",
    publishedTime: item.date,
    image: item.image ? { url: item.image, alt: item.imageCaption ?? item.title } : undefined,
  })
  return item.isSample ? { ...meta, robots: { index: false, follow: true } } : meta
}

/** Rough reading time at 220 words a minute, never under a minute. */
function readingMinutes(text: string) {
  const words = text.replace(/!\[[^\]]*\]\([^)]*\)/g, " ").split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 220))
}

/** Three other stories: same category first, then the newest. */
function moreStories(all: NewsItem[], item: NewsItem) {
  const others = all.filter((n) => n.slug !== item.slug)
  return [...others.filter((n) => n.category === item.category), ...others.filter((n) => n.category !== item.category)].slice(0, 3)
}

export default async function NewsArticlePage({ params }: Props) {
  const { slug } = await params
  const [item, all] = await Promise.all([getNewsItem(slug), getNews()])
  if (!item) notFound()
  const more = moreStories(all, item)
  const imageUrl = item.image ? new URL(item.image, site.url).toString() : undefined
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: item.title,
    description: item.excerpt,
    datePublished: item.date,
    ...(imageUrl ? { image: [imageUrl] } : {}),
    author: { "@type": "Organization", name: site.name, url: site.url },
    publisher: { "@type": "Organization", name: site.name, url: site.url },
  }
  const crumbs = [{ label: "News", href: "/news" }, { label: item.title }]
  return (
    <>
      <LongRead />
      {!item.isSample && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      )}
      <BreadcrumbJsonLd items={crumbs} />
      <article>
        <header className="px-6 pt-28 lg:px-8 lg:pt-36">
          <div className="mx-auto max-w-3xl">
            <nav aria-label="Breadcrumb" className="mb-6">
              <ol className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
                <li>
                  <Link href="/" className="inline-flex min-h-11 items-center hover:text-primary hover:underline">
                    Home
                  </Link>
                </li>
                <li className="flex items-center gap-1">
                  <ChevronRight aria-hidden className="h-3.5 w-3.5" />
                  <Link href="/news" className="inline-flex min-h-11 items-center hover:text-primary hover:underline">
                    News
                  </Link>
                </li>
                <li className="flex items-center gap-1">
                  <ChevronRight aria-hidden className="h-3.5 w-3.5" />
                  <Link
                    href={`/news?category=${encodeURIComponent(item.category)}`}
                    className="inline-flex min-h-11 items-center hover:text-primary hover:underline"
                  >
                    {item.category}
                  </Link>
                </li>
              </ol>
            </nav>
            <NewsKicker item={item} className="mb-4" />
            <h1 className="text-[2.25rem] leading-[1.06] tracking-[-0.03em] text-balance md:text-5xl lg:text-[3.5rem]">
              {item.title}
            </h1>
            <p className="mt-6 text-xl leading-relaxed text-muted-foreground lg:text-[1.375rem]">{item.excerpt}</p>
            <p className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 border-y border-border py-4 text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">{site.shortName}</span>
              <span aria-hidden>·</span>
              <time dateTime={item.date}>{formatDate(item.date)}</time>
              <span aria-hidden>·</span>
              <span>{readingMinutes(item.body)} min read</span>
            </p>
          </div>
        </header>

        {item.image && (
          <figure className="mx-auto mt-10 max-w-5xl px-6 lg:mt-12 lg:px-8">
            <NewsImage
              item={item}
              priority
              alt={item.imageCaption ?? ""}
              className="aspect-[16/9] w-full"
              sizes="(max-width: 1088px) 100vw, 1024px"
            />
            {(item.imageCaption || item.imageCredit) && (
              <figcaption className="mx-auto mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">
                {item.imageCaption}
                {item.imageCaption && item.imageCredit && (/[.!?]$/.test(item.imageCaption) ? " " : ". ")}
                {item.imageCredit && <span className="text-muted-foreground/80">Photo: {item.imageCredit}</span>}
              </figcaption>
            )}
          </figure>
        )}

        <div className="px-6 pt-10 pb-16 lg:px-8 lg:pt-14 lg:pb-24">
          <div className="mx-auto max-w-3xl">
            {item.isSample && (
              <Notice kind="draft" title="Sample entry" className="mb-10">
                <p>This article shows the layout. Replace it before launch.</p>
              </Notice>
            )}
            <div className="text-[17px] lg:text-lg [&_.prose-ceaz]:text-[length:inherit]">
              <Markdown>{item.body}</Markdown>
            </div>
            <Link
              href="/news"
              className="mt-14 inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold text-primary hover:underline hover:underline-offset-4"
            >
              <ArrowLeft aria-hidden className="h-4 w-4" />
              All news
            </Link>
          </div>
        </div>
      </article>

      {more.length > 0 && (
        <Section tone="muted" aria-labelledby="more-news" className="py-14 lg:py-20">
          <NewsRuleHeading id="more-news" className="mb-8">
            More from CEAZ
          </NewsRuleHeading>
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {more.map((n) => (
              <NewsTeaser key={n.slug} item={n} />
            ))}
          </div>
        </Section>
      )}
      <RelatedLinks items={[relatedPages.cba, relatedPages.wages, relatedPages.membership, relatedPages.contact]} />
    </>
  )
}

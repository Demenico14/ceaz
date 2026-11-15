import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "@/components/site/icons"
import { getNews, getNewsItem } from "@/content/news"
import { site } from "@/content/site"
import { formatDate } from "@/lib/format"
import { pageMetadata } from "@/lib/seo"
import { PageHero } from "@/components/site/page-hero"
import { Section } from "@/components/site/section"
import { Markdown } from "@/components/site/markdown"
import { Notice } from "@/components/site/notice"
import { LongRead } from "@/components/site/reading-progress"
import { NewsCategoryTag } from "@/components/site/news-category-tag"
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
  })
  return item.isSample ? { ...meta, robots: { index: false, follow: true } } : meta
}

export default async function NewsArticlePage({ params }: Props) {
  const { slug } = await params
  const item = await getNewsItem(slug)
  if (!item) notFound()
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: item.title,
    datePublished: item.date,
    publisher: { "@type": "Organization", name: site.name, url: site.url },
  }
  return (
    <>
      <LongRead />
      {!item.isSample && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      )}
      <PageHero
        title={item.title}
        intro={
          <p className="flex flex-wrap items-center gap-3">
            <NewsCategoryTag category={item.category} />
            <time dateTime={item.date}>{formatDate(item.date)}</time>
          </p>
        }
        breadcrumbs={[{ label: "News", href: "/news" }, { label: item.title }]}
      />
      <Section>
        <div className="max-w-[68ch]">
          {item.isSample && (
            <Notice kind="draft" title="Sample entry" className="mb-10">
              <p>This article shows the layout. Replace it before launch.</p>
            </Notice>
          )}
          <p className="mb-8 text-xl leading-relaxed text-muted-foreground">{item.excerpt}</p>
          <Markdown>{item.body}</Markdown>
          <Link
            href="/news"
            className="mt-16 inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold hover:underline hover:underline-offset-4"
          >
            <ArrowLeft aria-hidden className="h-4 w-4" />
            All news
          </Link>
        </div>
      </Section>
      <RelatedLinks items={[relatedPages.cba, relatedPages.wages, relatedPages.membership, relatedPages.contact]} />
    </>
  )
}

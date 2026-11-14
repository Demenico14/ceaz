import { getNews } from "@/content/news"
import { pageMetadata } from "@/lib/seo"
import { PageHero } from "@/components/site/page-hero"
import { Section } from "@/components/site/section"
import { NewsCard } from "@/components/site/news-card"
import { FacebookFeed } from "@/components/site/facebook-feed"
import { ButtonLink } from "@/components/site/button-link"

export const metadata = pageMetadata({
  title: "News",
  description: "Press releases, advocacy positions, wage and CBA updates, and industry news from CEAZ.",
  path: "/news",
})

export default function NewsPage() {
  const items = getNews()
  return (
    <>
      <PageHero
        title="News"
        breadcrumbs={[{ label: "News" }]}
        intro={<p>Updates on agreements, wages, advocacy and the industry.</p>}
      >
        <ButtonLink href="/events" variant="outline">
          Events and training
        </ButtonLink>
      </PageHero>
      <Section>
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-[1fr_auto]">
          <h2 className="sr-only">Latest news</h2>
          <div className="grid grid-cols-1 content-start gap-6 md:grid-cols-2">
            {items.map((n) => (
              <NewsCard key={n.slug} item={n} />
            ))}
          </div>
          <aside className="lg:w-[420px]" aria-labelledby="fb-title">
            <h2 id="fb-title" className="mb-6 text-xl font-semibold">
              On Facebook
            </h2>
            <FacebookFeed />
          </aside>
        </div>
      </Section>
    </>
  )
}

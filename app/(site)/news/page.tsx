import { getNews } from "@/content/news"
import { pageMetadata } from "@/lib/seo"
import { PageHero } from "@/components/site/page-hero"
import { Section } from "@/components/site/section"
import { NewsList, NewsRuleHeading } from "@/components/site/news-list"
import { FacebookFeed } from "@/components/site/facebook-feed"
import { ButtonLink } from "@/components/site/button-link"

export const metadata = pageMetadata({
  title: "News, wage updates and advocacy",
  description: "CEAZ press releases, advocacy positions, wage and CBA updates, and news for employers in Zimbabwe's catering and hospitality industry.",
  path: "/news",
})

export default async function NewsPage() {
  const items = await getNews()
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
      <Section className="pt-12 lg:pt-16">
        <NewsList
          items={items}
          aside={
            <aside key="facebook" aria-labelledby="fb-title" className="min-w-0">
              <NewsRuleHeading id="fb-title" className="mb-6">
                On Facebook
              </NewsRuleHeading>
              <FacebookFeed />
            </aside>
          }
        />
      </Section>
    </>
  )
}

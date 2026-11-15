import { getEvents } from "@/content/events"
import { pageMetadata } from "@/lib/seo"
import { PageHero } from "@/components/site/page-hero"
import { Section } from "@/components/site/section"
import { EventList } from "@/components/site/event-list"
import { ButtonLink } from "@/components/site/button-link"

export const metadata = pageMetadata({
  title: "Events, AGMs and HR training",
  description: "CEAZ AGMs, HR briefings, training and joint industry forums for catering and hospitality employers in Zimbabwe, with dates, venues and how to register.",
  path: "/events",
})

export default async function EventsPage() {
  const items = await getEvents()
  return (
    <>
      <PageHero
        title="Events and training"
        breadcrumbs={[{ label: "News", href: "/news" }, { label: "Events and training" }]}
        intro={<p>AGMs, HR briefings and industry forums with partner associations.</p>}
      >
        <ButtonLink href="/news" variant="outline">
          Latest news
        </ButtonLink>
      </PageHero>
      <Section>
        {items.length ? (
          <EventList items={items} />
        ) : (
          <p className="text-muted-foreground">No events are scheduled at the moment. Check back soon.</p>
        )}
      </Section>
    </>
  )
}

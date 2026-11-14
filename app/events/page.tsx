import { getEvents } from "@/content/events"
import { pageMetadata } from "@/lib/seo"
import { PageHero } from "@/components/site/page-hero"
import { Section } from "@/components/site/section"
import { EventCard } from "@/components/site/event-card"
import { ButtonLink } from "@/components/site/button-link"

export const metadata = pageMetadata({
  title: "Events and training",
  description: "CEAZ AGMs, HR briefings, training and joint industry forums for hospitality employers in Zimbabwe.",
  path: "/events",
})

export default function EventsPage() {
  const items = getEvents()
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
        <h2 className="sr-only">Upcoming events</h2>
        {items.length ? (
          <ul className="space-y-6">
            {items.map((e) => (
              <li key={e.slug}>
                <EventCard item={e} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground">No events are scheduled at the moment. Check back soon.</p>
        )}
      </Section>
    </>
  )
}

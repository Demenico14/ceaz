import { getEventsByTime } from "@/content/events"
import { getContact } from "@/content/site-settings"
import { pageMetadata } from "@/lib/seo"
import { PageHero } from "@/components/site/page-hero"
import { Section } from "@/components/site/section"
import { EventAdCard, EventHeroAd, PastEventRow } from "@/components/site/event-advert"
import { NewsRuleHeading } from "@/components/site/news-list"
import { ButtonLink } from "@/components/site/button-link"

export const metadata = pageMetadata({
  title: "Events, AGMs and HR training",
  description: "CEAZ AGMs, HR briefings, training and joint industry forums for catering and hospitality employers in Zimbabwe, with dates, venues and how to register.",
  path: "/events",
})

export default async function EventsPage() {
  const [{ upcoming, past }, contact] = await Promise.all([getEventsByTime(), getContact()])
  const [next, ...later] = upcoming
  const email = contact.emails.general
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
      <Section aria-labelledby="upcoming-title" className="pt-12 lg:pt-16">
        <h2 id="upcoming-title" className="sr-only">
          Upcoming events
        </h2>
        {next ? (
          <>
            <EventHeroAd item={next} email={email} />
            {later.length > 0 && (
              <div className="mt-16 lg:mt-20">
                <NewsRuleHeading className="mb-8">Also coming up</NewsRuleHeading>
                <ul className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
                  {later.map((e) => (
                    <li key={e.slug}>
                      <EventAdCard item={e} email={email} />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        ) : (
          <p className="text-lg text-muted-foreground">No events are scheduled at the moment. Check back soon.</p>
        )}
      </Section>
      {past.length > 0 && (
        <Section tone="muted" aria-labelledby="past-title" className="py-14 lg:py-16">
          <NewsRuleHeading id="past-title">Past events</NewsRuleHeading>
          <div className="max-w-4xl divide-y divide-border">
            {past.map((e) => (
              <PastEventRow key={e.slug} item={e} />
            ))}
          </div>
        </Section>
      )}
    </>
  )
}

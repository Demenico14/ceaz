import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, CalendarCheck } from "@/components/site/icons"
import { getEvent, getEvents } from "@/content/events"
import { site } from "@/content/site"
import { isPlaceholder } from "@/content/placeholder"
import { formatDate } from "@/lib/format"
import { pageMetadata } from "@/lib/seo"
import { PageHero } from "@/components/site/page-hero"
import { Section } from "@/components/site/section"
import { Markdown } from "@/components/site/markdown"
import { Notice } from "@/components/site/notice"
import { Text } from "@/components/site/text"
import { ButtonLink } from "@/components/site/button-link"
import { JsonLd } from "@/components/site/json-ld"
import { eventToIcs } from "@/lib/ics"
import { getContact } from "@/content/site-settings"

type Props = { params: Promise<{ slug: string }> }

// New entries published from the dashboard render on first visit, then stay cached.
export const dynamicParams = true

export async function generateStaticParams() {
  return (await getEvents()).map((e) => ({ slug: e.slug }))
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const item = await getEvent(slug)
  if (!item) return {}
  const meta = pageMetadata({ title: item.title, description: item.excerpt, path: `/events/${item.slug}` })
  return item.isSample ? { ...meta, robots: { index: false, follow: true } } : meta
}

export default async function EventPage({ params }: Props) {
  const { slug } = await params
  const item = await getEvent(slug)
  if (!item) notFound()
  const contact = await getContact()
  const dateText = item.date ? formatDate(item.date) : (item.dateLabel ?? "Date to be confirmed")
  const showEventSchema = !item.isSample && item.date && !isPlaceholder(item.location)
  return (
    <>
      {showEventSchema && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Event",
            name: item.title,
            description: item.excerpt,
            startDate: item.date,
            eventStatus: "https://schema.org/EventScheduled",
            eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
            location: {
              "@type": "Place",
              name: item.location,
              address: { "@type": "PostalAddress", addressCountry: "ZW" },
            },
            organizer: { "@type": "Organization", name: site.name, url: site.url },
          }}
        />
      )}
      <PageHero title={item.title} breadcrumbs={[{ label: "Events", href: "/events" }, { label: item.title }]} />
      <Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_340px] lg:gap-20">
          <div>
            {item.isSample && (
              <Notice kind="draft" title="Sample entry" className="mb-10">
                <p>This event shows the layout. Replace it with confirmed details before launch.</p>
              </Notice>
            )}
            <p className="mb-8 text-xl leading-relaxed text-muted-foreground">{item.excerpt}</p>
            <Markdown>{item.body}</Markdown>
          </div>
          <aside aria-label="Event details" className="h-fit rounded-lg bg-card shadow-card p-6 lg:sticky lg:top-28">
            <dl className="divide-y divide-border">
              <div className="py-3">
                <dt className="mb-1 text-sm text-muted-foreground">Date</dt>
                <dd>{isPlaceholder(dateText) ? <Text value={dateText} /> : dateText}</dd>
              </div>
              {item.time && (
                <div className="py-3">
                  <dt className="mb-1 text-sm text-muted-foreground">Time</dt>
                  <dd>{item.time}</dd>
                </div>
              )}
              <div className="py-3">
                <dt className="mb-1 text-sm text-muted-foreground">Where</dt>
                <dd>
                  <Text value={item.location} />
                </dd>
              </div>
            </dl>
            <div className="mt-6">
              {item.registrationUrl ? (
                <ButtonLink href={item.registrationUrl} className="w-full">
                  Register
                </ButtonLink>
              ) : (
                <ButtonLink
                  href={`mailto:${contact.emails.general}?subject=${encodeURIComponent("Registration: " + item.title)}`}
                  className="w-full"
                >
                  Register by email
                </ButtonLink>
              )}
              {item.date && (
                <a
                  href={`data:text/calendar;charset=utf-8,${encodeURIComponent(eventToIcs(item) ?? "")}`}
                  download={`${item.slug}.ics`}
                  className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-primary/40 px-5 text-[15px] font-semibold text-primary hover:border-primary hover:bg-tint"
                >
                  <CalendarCheck aria-hidden className="h-5 w-5" />
                  Add to calendar
                </a>
              )}
            </div>
          </aside>
        </div>
        <Link
          href="/events"
          className="mt-16 inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold hover:underline hover:underline-offset-4"
        >
          <ArrowLeft aria-hidden className="h-4 w-4" />
          All events
        </Link>
      </Section>
    </>
  )
}

import type { Metadata } from "next"
import { home } from "@/content/home"
import { services } from "@/content/services"
import { getNews } from "@/content/news"
import { getEventsByTime } from "@/content/events"
import { getContact } from "@/content/site-settings"
import { EventMiniCard } from "@/components/site/event-advert"
import { site } from "@/content/site"
import { Bank, ClipboardText, Mail, Signpost } from "@/components/site/icons"
import { HomeHero } from "@/components/site/home-hero"
import { WageScheduleBanner } from "@/components/site/wage-schedule-banner"
import { Section, SectionHeading } from "@/components/site/section"
import { LinkCard } from "@/components/site/link-card"
import { Reveal } from "@/components/site/reveal"
import { ServicesList } from "@/components/site/services-list"
import { PartnersStrip } from "@/components/site/partners-strip"
import { NewsRow, NewsTeaser } from "@/components/site/news-story"
import { FacebookFeed } from "@/components/site/facebook-feed"
import { ButtonLink } from "@/components/site/button-link"
import { CtaBand } from "@/components/site/cta-band"
import { Photo } from "@/components/site/photo"
import { SiteIntro } from "@/components/site/site-intro"
import { FloatingEvent } from "@/components/site/floating-event"

export const metadata: Metadata = {
  title: { absolute: `${site.name} (${site.shortName})` },
  description:
    "CEAZ represents catering employers in Zimbabwe at the NEC. Find collective agreements, minimum wages, labour guidance and membership for hospitality businesses.",
  alternates: { canonical: "/" },
}

const quickIcons = { ClipboardText, Signpost, Bank, Mail }

export default async function HomePage() {
  const [news, { upcoming }, contact] = await Promise.all([getNews(), getEventsByTime(), getContact()])
  const [first, ...others] = news.slice(0, 4)
  // Up to three upcoming events, soonest first. No section at all when none are published.
  const events = upcoming.slice(0, 3)
  return (
    <>
      <SiteIntro />
      <HomeHero />
      {/* Pinned to the hero's bottom edge: the current wage schedule is part of the first screen. */}
      <WageScheduleBanner pinned />

      <Section aria-labelledby="quick-links" className="pt-14 lg:pt-20">
        <SectionHeading id="quick-links" title="What do you need today?" />
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {home.quickLinks.map((q) => (
            <Reveal as="li" key={q.href}>
              <LinkCard href={q.href} title={q.title} description={q.description} icon={quickIcons[q.icon]} />
            </Reveal>
          ))}
        </ul>
      </Section>


      <Section tone="tint" aria-labelledby="our-role">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <Photo
            photo={home.role.photo}
            className="aspect-[4/3] w-full lg:aspect-[5/4]"
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
          <Reveal>
            <h2 id="our-role" className="text-3xl lg:text-[2.75rem]">
              {home.role.title}
            </h2>
            {home.role.body.map((p) => (
              <p key={p} className="mt-4 max-w-[58ch] text-lg leading-relaxed text-muted-foreground">
                {p}
              </p>
            ))}
            <div className="mt-8">
              <ButtonLink href="/about" variant="outline">
                About CEAZ
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </Section>

      <Section aria-labelledby="services">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <SectionHeading
              id="services"
              title="How we support employers"
              intro="From the bargaining table to the disciplinary hearing, CEAZ helps members get labour relations right."
              className="lg:mb-8"
            />
            <ButtonLink href="/services" variant="text">
              See all services
            </ButtonLink>
          </div>
          <ServicesList services={services} />
        </div>
      </Section>

      {events.length > 0 && (
        <Section tone="tint" aria-labelledby="upcoming-events">
          <SectionHeading id="upcoming-events" title="Upcoming events" />
          <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {events.map((e) => (
              <li key={e.slug}>
                <EventMiniCard item={e} email={contact.emails.general} />
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <ButtonLink href="/events" variant="text">
              All events
            </ButtonLink>
          </div>
        </Section>
      )}

      <Section tone="muted" aria-labelledby="partners" className="py-14 lg:py-16">
        <h2 id="partners" className="mb-8 text-xl">
          Working with
        </h2>
        <PartnersStrip />
      </Section>

      <Section aria-labelledby="latest-news">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-[1fr_400px]">
          <div>
            <SectionHeading id="latest-news" title="Latest from CEAZ" />
            {first ? (
              <NewsTeaser item={first} large />
            ) : (
              <p className="max-w-[52ch] text-[17px] leading-relaxed text-muted-foreground">
                No news yet. Updates on agreements, wages and the industry will appear here.
              </p>
            )}
            {others.length > 0 && (
              <div className="mt-8 divide-y divide-border border-t border-border">
                {others.map((n) => (
                  <NewsRow key={n.slug} item={n} />
                ))}
              </div>
            )}
            <div className="mt-8">
              <ButtonLink href="/news" variant="text">
                All news
              </ButtonLink>
            </div>
          </div>
          <div>
            <h2 className="mb-10 text-3xl lg:mb-14 lg:text-[2.75rem]">On Facebook</h2>
            <FacebookFeed />
          </div>
        </div>
      </Section>

      <CtaBand />
      {/* Last in the page, so screen readers and keyboards reach the content first; it floats bottom-right. */}
      {upcoming[0] && <FloatingEvent item={upcoming[0]} more={upcoming.length - 1} />}
    </>
  )
}

import type { Metadata } from "next"
import { home } from "@/content/home"
import { services } from "@/content/services"
import { getNews } from "@/content/news"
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

export const metadata: Metadata = {
  title: { absolute: `${site.name} (${site.shortName})` },
  description:
    "CEAZ represents catering employers in Zimbabwe at the NEC. Find collective agreements, minimum wages, labour guidance and membership for hospitality businesses.",
  alternates: { canonical: "/" },
}

const quickIcons = { ClipboardText, Signpost, Bank, Mail }

export default async function HomePage() {
  const [first, ...others] = (await getNews()).slice(0, 4)
  return (
    <>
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
            {first && <NewsTeaser item={first} large />}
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
    </>
  )
}

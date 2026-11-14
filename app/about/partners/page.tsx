import { ExternalLink } from "@/components/site/icons"
import { partners, partnersNote } from "@/content/partners"
import { pageMetadata } from "@/lib/seo"
import { PageHero } from "@/components/site/page-hero"
import { Section } from "@/components/site/section"
import { Reveal } from "@/components/site/reveal"
import { Notice } from "@/components/site/notice"
import { Text } from "@/components/site/text"

export const metadata = pageMetadata({
  title: "Partners",
  description:
    "CEAZ works with NEC Catering, the Hospitality Association of Zimbabwe, the Tourism Business Council of Zimbabwe, the Zimbabwe Council of Tourism and the Restaurant Operators' Association of Zimbabwe.",
  path: "/about/partners",
})

export default function PartnersPage() {
  return (
    <>
      <PageHero
        title="Partners"
        breadcrumbs={[{ label: "About", href: "/about" }, { label: "Partners" }]}
        intro={<p>We work with other bodies in tourism and hospitality on bargaining, advocacy and industry forums.</p>}
      />
      <Section>
        <ul className="divide-y divide-border border-y border-border">
          {partners.map((p) => (
            <Reveal
              as="li"
              key={p.shortName}
              className="grid gap-3 py-8 md:grid-cols-[1fr_1.2fr_auto] md:items-center md:gap-10"
            >
              <h2 className="text-xl lg:text-2xl">
                {p.name} <span className="font-medium text-primary">({p.shortName})</span>
              </h2>
              <p className="leading-relaxed text-muted-foreground">{p.relationship}</p>
              {p.url ? (
                <a
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold text-primary underline underline-offset-4 hover:no-underline"
                >
                  Visit website <ExternalLink aria-hidden className="h-4 w-4" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : (
                <span aria-hidden className="hidden md:block" />
              )}
            </Reveal>
          ))}
        </ul>
        <Notice kind="draft" className="mt-10">
          <p>
            <Text value={partnersNote} />
          </p>
        </Notice>
      </Section>
    </>
  )
}

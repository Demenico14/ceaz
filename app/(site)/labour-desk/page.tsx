import { photos } from "@/content/images"
import { mainNav } from "@/content/navigation"
import { necCatering, telHref } from "@/content/site"
import { pageMetadata } from "@/lib/seo"
import { PageHero } from "@/components/site/page-hero"
import { Section, SectionHeading } from "@/components/site/section"
import { LinkCard } from "@/components/site/link-card"
import { Reveal } from "@/components/site/reveal"
import { WageScheduleBanner } from "@/components/site/wage-schedule-banner"
import { ButtonLink } from "@/components/site/button-link"
import { getContact } from "@/content/site-settings"

export const metadata = pageMetadata({
  title: "Labour Desk: HR guidance for catering employers",
  description:
    "Agreements, wages, conditions, compliance guides and NEC portals for HR managers in Zimbabwe's catering and hospitality industry.",
  path: "/labour-desk",
})

export default async function LabourDeskPage() {
  const contact = await getContact()
  const links = mainNav.find((g) => g.href === "/labour-desk")?.children?.filter((c) => c.href !== "/labour-desk") ?? []
  return (
    <>
      <PageHero
        title="Labour Desk"
        photo={photos.hrDocuments}
        breadcrumbs={[{ label: "Labour Desk" }]}
        intro={<p>The industry agreement, wages, conditions and compliance guides, in plain English.</p>}
      />
      <WageScheduleBanner />

      <Section>
        <SectionHeading title="Find what you need" />
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ...links,
            { label: "Who is covered?", href: "/who-is-covered", description: "Does the agreement apply to you?" },
          ].map((l, i) => (
            <Reveal as="li" key={l.href} delay={(i % 3) * 0.08}>
              <LinkCard href={l.href} title={l.label} description={l.description} />
            </Reveal>
          ))}
        </ul>
      </Section>

      <Section tone="muted" id="nec-portals" aria-labelledby="nec-portals-title" className="scroll-mt-16">
        <SectionHeading
          id="nec-portals-title"
          title="NEC portals"
          intro={
            <p>
              Registration, cases and the official circulars are handled by the {necCatering.name}, a separate body. Use
              its portals directly.
            </p>
          }
        />
        <ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {necCatering.portals.map((p) => (
            <li key={p.href}>
              <LinkCard href={p.href} title={p.label} description={p.description} external />
            </li>
          ))}
          <li>
            <LinkCard
              href={necCatering.downloads}
              title="NEC downloads"
              description="Official circulars, employer registration and employment contract forms."
              external
            />
          </li>
        </ul>
      </Section>

      <Section aria-labelledby="ask-adviser">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <SectionHeading
            id="ask-adviser"
            title="Got a labour question?"
            intro="Call the CEAZ Labour Desk or send us a query. Please don't send employees' personal details or case papers until an adviser asks for them."
            className="lg:mb-0"
          />
          <div className="flex flex-col gap-4 sm:flex-row lg:justify-end">
            <ButtonLink href={telHref(contact.phones[0])} arrow={false}>
              Call {contact.phones[0]}
            </ButtonLink>
            <ButtonLink href="/contact" variant="outline">
              Send a query
            </ButtonLink>
          </div>
        </div>
      </Section>
    </>
  )
}

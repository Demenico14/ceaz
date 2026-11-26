import { ExternalLink } from "@/components/site/icons"
import { getPartners } from "@/content/partners-data"
import { pageMetadata } from "@/lib/seo"
import { PageHero } from "@/components/site/page-hero"
import { Section } from "@/components/site/section"
import { Reveal } from "@/components/site/reveal"
import { Text } from "@/components/site/text"
import { PartnerLogo } from "@/components/site/partners-strip"

export const metadata = pageMetadata({
  title: "Partners: NEC Catering, CIPF, HAZ, TBCZ, ROAZ and EMCOZ",
  description:
    "CEAZ works with NEC Catering, the Catering Industry Pension Fund, the Hospitality Association of Zimbabwe, the Tourism Business Council of Zimbabwe, ROAZ and EMCOZ on bargaining and advocacy.",
  path: "/about/partners",
})

/** "TBCZ profile" for TBCZ's directory, otherwise "Profile". */
function profileLabel(url: string | undefined) {
  try {
    return url && new URL(url).hostname.endsWith("tbcz.co.zw") ? "TBCZ profile" : "Profile"
  } catch {
    return "Profile"
  }
}

export default async function PartnersPage() {
  const partners = await getPartners()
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
              <div className="flex items-center gap-5">
                <PartnerLogo partner={p} className="h-16 w-24 ring-1 ring-border lg:h-20 lg:w-28" />
                <h2 className="text-xl lg:text-2xl">
                  {p.name} <span className="font-medium text-primary">({p.shortName})</span>
                </h2>
              </div>
              <p className="leading-relaxed text-muted-foreground">
                <Text value={p.relationship} />
              </p>
              {p.url || p.profile ? (
                <a
                  href={p.url ?? p.profile}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold whitespace-nowrap text-primary underline underline-offset-4 hover:no-underline"
                >
                  {p.url ? "Visit website" : profileLabel(p.profile)} <ExternalLink aria-hidden className="h-4 w-4" />
                  <span className="sr-only">
                    {p.url ? "" : ` for ${p.shortName}`} (opens in a new tab)
                  </span>
                </a>
              ) : (
                <span aria-hidden className="hidden md:block" />
              )}
            </Reveal>
          ))}
        </ul>
      </Section>
    </>
  )
}

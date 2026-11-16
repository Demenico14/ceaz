import { ExternalLink } from "@/components/site/icons"
import { complianceGroups } from "@/content/compliance"
import { getCompliance } from "@/content/site-settings"
import { pageMetadata } from "@/lib/seo"
import { PageHero } from "@/components/site/page-hero"
import { Section } from "@/components/site/section"
import { Reveal } from "@/components/site/reveal"
import { Notice } from "@/components/site/notice"
import { Badge } from "@/components/site/badge"
import { Text } from "@/components/site/text"
import { LongRead } from "@/components/site/reading-progress"
import { RelatedLinks } from "@/components/site/related-links"
import { relatedPages } from "@/content/related"

export const metadata = pageMetadata({
  title: "Compliance guides for hospitality employers",
  description:
    "Short guides on labour law, retrenchment, NSSA, PAYE and ZIMDEF for hospitality employers, with sources.",
  path: "/labour-desk/compliance",
})

export default async function CompliancePage() {
  const compliance = (await getCompliance()).items.map((c) => ({
    ...c,
    rate: c.rate ? { value: c.rate, verified: c.verified } : null,
    source: { label: c.sourceLabel, url: c.sourceUrl || null },
  }))
  // Only groups with at least one entry (an admin may file one under Licensing later).
  const shownGroups = complianceGroups.filter((g) => compliance.some((c) => c.group === g.id))
  return (
    <>
      <LongRead />
      <PageHero
        title="Compliance hub"
        breadcrumbs={[{ label: "Labour Desk", href: "/labour-desk" }, { label: "Compliance hub" }]}
        intro={
          <p>
            The labour-law and payroll rules beyond the industry agreement that hospitality employers must follow.
            Each card links to the official source.
          </p>
        }
      />
      <Section>
        <Notice kind="info" className="mb-12">
          <p>
            We only show a rate once it has been checked with the official body. Where a rate is still being verified,
            follow the link to the source for the current figure.
          </p>
        </Notice>
        <nav aria-label="On this page" className="mb-12 flex flex-wrap gap-2">
          {shownGroups.map((g) => (
            <a
              key={g.id}
              href={`#group-${g.id}`}
              className="inline-flex min-h-11 items-center rounded-full border border-input bg-card px-4 text-[15px] font-medium text-primary transition-colors hover:border-primary hover:bg-tint"
            >
              {g.title}
            </a>
          ))}
        </nav>
        <div className="space-y-16">
          {shownGroups.map((g) => (
            <section key={g.id} id={`group-${g.id}`} aria-labelledby={`group-${g.id}-title`} className="scroll-mt-28">
              <h2 id={`group-${g.id}-title`} className="mb-6 text-2xl lg:text-3xl">
                {g.title}
              </h2>
              <ul className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {compliance
                  .filter((c) => c.group === g.id)
                  .map((c, i) => (
                    <Reveal
                      as="li"
                      key={c.id}
                      delay={(i % 2) * 0.08}
                      className="flex flex-col rounded-lg bg-card p-6 shadow-card lg:p-8"
                    >
                      <h3 id={c.id} className="mb-3 scroll-mt-28 text-xl lg:text-2xl">
                        {c.title}
                      </h3>
                      <p className="leading-relaxed text-muted-foreground">{c.body}</p>
                      {c.points.length > 0 && (
                        <ul className="mt-4 space-y-2 text-sm">
                          {c.points.map((p) => (
                            <li key={p} className="flex gap-3">
                              <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                              {p}
                            </li>
                          ))}
                        </ul>
                      )}
                      {c.rate && (
                        <div className="mt-6 border-t border-border pt-4">
                          <p className="mb-2 flex items-center gap-2 text-sm font-medium text-muted-foreground">
                            Rate{" "}
                            {c.rate.verified ? (
                              <Badge tone="success">Verified</Badge>
                            ) : (
                              <Badge tone="warning">To be confirmed</Badge>
                            )}
                          </p>
                          <p className={c.rate.verified ? "font-semibold text-xl" : "text-sm"}>
                            <Text value={c.rate.value} />
                          </p>
                        </div>
                      )}
                      <div className="mt-auto pt-6">
                        {c.source.url ? (
                          <a
                            href={c.source.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold text-primary underline underline-offset-4 hover:no-underline"
                          >
                            {c.source.label} <ExternalLink aria-hidden className="h-4 w-4" />
                            <span className="sr-only"> (opens in a new tab)</span>
                          </a>
                        ) : (
                          <p className="text-sm">
                            Source: <Text value={c.source.label} />
                          </p>
                        )}
                      </div>
                    </Reveal>
                  ))}
              </ul>
            </section>
          ))}
        </div>
      </Section>
      <RelatedLinks items={[relatedPages.conditions, relatedPages.covered, relatedPages.cba, relatedPages.contact]} />
    </>
  )
}

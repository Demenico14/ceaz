import Link from "next/link"
import { getConditions } from "@/content/site-settings"
import { getCurrentMainAgreement } from "@/content/documents"
import { pageMetadata } from "@/lib/seo"
import { PageHero } from "@/components/site/page-hero"
import { Section } from "@/components/site/section"
import { Notice } from "@/components/site/notice"
import { Reveal } from "@/components/site/reveal"
import { LongRead } from "@/components/site/reading-progress"
import { RelatedLinks } from "@/components/site/related-links"
import { relatedPages } from "@/content/related"

export const metadata = pageMetadata({
  title: "Catering CBA conditions: hours, overtime, leave",
  description:
    "Summary of working hours, overtime, leave, casual and part-time rules, wage exemptions and NEC levies under Zimbabwe's catering industry agreement.",
  path: "/labour-desk/conditions",
})

export default async function ConditionsPage() {
  const [currentMainAgreement, { source: conditionsSource, groups: conditions }] = await Promise.all([
    getCurrentMainAgreement(),
    getConditions(),
  ])
  return (
    <>
      <LongRead />
      <PageHero
        title="Conditions summary"
        breadcrumbs={[{ label: "Labour Desk", href: "/labour-desk" }, { label: "Conditions summary" }]}
        intro={<p>The conditions HR managers look up most often, in one place.</p>}
      />
      <Section>
        <Notice kind="warning" title="This is a summary" className="mb-12">
          <p>
            It is based on {conditionsSource}. Always check the gazetted Statutory Instrument before acting
            {currentMainAgreement && (
              <>
                {" "}
                (<Link href={`/labour-desk/cba-library/${currentMainAgreement.slug}`}>see the CBA library</Link>)
              </>
            )}
            .
          </p>
        </Notice>

        <nav
          aria-label="On this page"
          className="sticky top-16 z-30 -mx-6 mb-12 flex gap-2 overflow-x-auto border-b border-border bg-background/95 px-6 py-3 backdrop-blur lg:top-20 lg:-mx-0 lg:flex-wrap lg:px-0"
        >
          {conditions.map((g) => (
            <a
              key={g.id}
              href={`#${g.id}`}
              className="inline-flex min-h-11 shrink-0 items-center rounded-full border whitespace-nowrap border-input bg-card px-4 text-[15px] font-medium text-primary transition-colors hover:border-primary hover:bg-tint"
            >
              {g.title}
            </a>
          ))}
        </nav>

        <div className="space-y-16">
          {conditions.map((g) => (
            <Reveal key={g.id}>
              <section
                id={g.id}
                aria-labelledby={`${g.id}-title`}
                className="scroll-mt-40 grid gap-6 lg:grid-cols-[280px_1fr] lg:gap-16"
              >
                <div>
                  <h2 id={`${g.id}-title`} className="font-semibold text-2xl lg:text-3xl">
                    {g.title}
                  </h2>
                  {g.intro && <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{g.intro}</p>}
                </div>
                <dl className="divide-y divide-border border-y border-border">
                  {g.items.map((it) => (
                    <div key={`${it.label}-${it.value}`} className="grid gap-1 py-5 sm:grid-cols-[220px_1fr] sm:gap-8">
                      <dt className="text-sm text-muted-foreground">{it.label}</dt>
                      <dd>
                        <span className="font-semibold text-xl">{it.value}</span>
                        {it.note && <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{it.note}</p>}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            </Reveal>
          ))}
        </div>

        <Notice title="NEC charges are not CEAZ fees" className="mt-16">
          <p>
            The NEC levy and declaration fee are paid to the National Employment Council. CEAZ membership fees are
            separate. See <Link href="/membership">membership</Link>.
          </p>
        </Notice>
      </Section>
      <RelatedLinks items={[relatedPages.wages, relatedPages.cba, relatedPages.compliance, relatedPages.faqs]} />
    </>
  )
}

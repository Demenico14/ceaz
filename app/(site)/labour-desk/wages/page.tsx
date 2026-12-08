import { CalendarClock, ChevronDown } from "@/components/site/icons"
import { getArchivedWageSchedules, getCurrentWageSchedule, wageSources } from "@/content/wages"
import { getDocuments } from "@/content/documents"
import { necCatering } from "@/content/site"
import { pageMetadata } from "@/lib/seo"
import { PageHero } from "@/components/site/page-hero"
import { Section, SectionHeading } from "@/components/site/section"
import { WageTable } from "@/components/site/wage-table"
import { Notice } from "@/components/site/notice"
import { ButtonLink } from "@/components/site/button-link"
import Link from "next/link"
import { RelatedLinks } from "@/components/site/related-links"
import { relatedPages } from "@/content/related"

const wagesDescription =
  "NEC minimum wages and allowances for Zimbabwe's catering and hotel industry by grade and establishment class (1A, 1 and 2), with effective dates and sources."

/** The current schedule's year goes in the title: people search for "NEC catering wages 2026". */
export async function generateMetadata() {
  const current = await getCurrentWageSchedule()
  const year = current?.effectiveFrom?.slice(0, 4)
  return pageMetadata({
    title: year ? `NEC catering minimum wages ${year}: grades and allowances` : "NEC catering minimum wages and allowances",
    description: wagesDescription,
    path: "/labour-desk/wages",
  })
}

export default async function WagesPage() {
  const currentWageSchedule = await getCurrentWageSchedule()
  const archivedWageSchedules = await getArchivedWageSchedules()
  const documents = await getDocuments()
  const circulars = documents.filter((d) => d.type === "circular").sort((a, b) => b.sortDate.localeCompare(a.sortDate))
  return (
    <>
      <PageHero
        title="Wages and allowances"
        breadcrumbs={[{ label: "Labour Desk", href: "/labour-desk" }, { label: "Wages and allowances" }]}
        intro={
          <p>
            Minimum monthly wages by grade and establishment class. Every table shows the date it took effect and the
            instrument it comes from.
          </p>
        }
      />

      <Section aria-labelledby="current-schedule">
        <SectionHeading id="current-schedule" title="Current wage schedule" />
        {currentWageSchedule ? (
          <WageTable schedule={currentWageSchedule} />
        ) : (
          <div className="rounded-lg border border-dashed border-brand-accent bg-brand-accent-soft p-5 sm:p-8 lg:p-12">
            <CalendarClock aria-hidden className="mb-6 h-8 w-8 stroke-[1.25] text-brand-accent-ink" />
            <h3 className="mb-4 font-semibold text-2xl lg:text-3xl">Current schedule: to be published</h3>
            <p className="mb-4 max-w-2xl leading-relaxed">
              We are preparing typed tables of the current minimum wages from the latest NEC circulars. They will appear
              here once checked against the signed originals.
            </p>
            <p className="mb-8 max-w-2xl leading-relaxed text-foreground/85">
              {wageSources.note} Until our tables are ready, use the latest circular from the NEC.
            </p>
            {circulars.length > 0 && (
              <div className="mb-8">
                <h4 className="mb-3 text-base font-semibold">Latest NEC circulars</h4>
                <ul>
                  {circulars.map((c) => (
                    <li key={c.slug}>
                      <Link
                        href={`/labour-desk/cba-library/${c.slug}`}
                        className="inline-flex min-h-11 items-center text-primary underline underline-offset-4 hover:no-underline"
                      >
                        {c.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="flex flex-col gap-4 sm:flex-row">
              <ButtonLink href={necCatering.downloads}>NEC downloads</ButtonLink>
              <ButtonLink href="/contact" variant="outline">
                Ask the Labour Desk
              </ButtonLink>
            </div>
          </div>
        )}

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <Notice title="Which class is my establishment?">
            <p>
              The agreement grades establishments as Class 1A, 1 or 2. See{" "}
              <Link href="/who-is-covered#classes">who is covered</Link> for how classes work.
            </p>
          </Notice>
          <Notice title="Paying staff on an exemption?">
            <p>
              An employee on a wage exemption must still get at least 50% of current wages. See the{" "}
              <Link href="/labour-desk/conditions#exemptions">conditions summary</Link>.
            </p>
          </Notice>
        </div>
      </Section>

      <Section tone="muted" aria-labelledby="archive">
        <SectionHeading
          id="archive"
          title="Archive: superseded schedules"
          intro="These schedules are no longer in force. They are kept for back-pay calculations and records. Do not use them to pay staff today."
        />
        <Notice kind="warning" title="Superseded figures" className="mb-8">
          <p>Everything in this archive has been replaced by later wage instruments or circulars.</p>
        </Notice>
        <div className="space-y-6">
          {archivedWageSchedules.map((s) => (
            <details key={s.id} className="group">
              <summary className="card-link flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 [&::-webkit-details-marker]:hidden">
                <span>
                  <span className="font-semibold text-lg">{s.title}</span>
                  <span className="block text-sm text-muted-foreground">Superseded · {s.sourceInstrument}</span>
                </span>
                <ChevronDown
                  aria-hidden
                  className="h-6 w-6 shrink-0 text-primary transition-transform duration-200 group-open:rotate-180"
                />
              </summary>
              <div className="mt-4">
                <WageTable schedule={s} />
              </div>
            </details>
          ))}
        </div>
      </Section>
      <RelatedLinks items={[relatedPages.conditions, relatedPages.cba, relatedPages.covered, relatedPages.faqs]} />
    </>
  )
}

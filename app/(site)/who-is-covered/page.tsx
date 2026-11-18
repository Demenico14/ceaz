import { photos } from "@/content/images"
import { Check, X } from "@/components/site/icons"
import { classes, covered, excluded } from "@/content/coverage"
import { getCurrentMainAgreement } from "@/content/documents"
import { pageMetadata } from "@/lib/seo"
import { PageHero } from "@/components/site/page-hero"
import { Section, SectionHeading } from "@/components/site/section"
import { Reveal } from "@/components/site/reveal"
import { Notice } from "@/components/site/notice"
import { CoverageChecklist } from "@/components/site/coverage-checklist"
import Link from "next/link"
import { RelatedLinks } from "@/components/site/related-links"
import { relatedPages } from "@/content/related"

export const metadata = pageMetadata({
  title: "Who the catering industry agreement covers",
  description:
    "Does the catering industry agreement apply to your business? Plain-language guide to who is covered, who is excluded and how Class 1A, 1 and 2 grading works.",
  path: "/who-is-covered",
})

export default async function WhoIsCoveredPage() {
  const currentMainAgreement = await getCurrentMainAgreement()
  return (
    <>
      <PageHero
        title="Who is covered?"
        photo={photos.kitchenTeam}
        breadcrumbs={[{ label: "Who is covered?" }]}
        intro={
          <p>
            The catering industry agreement covers most businesses that serve food, drink or lodging. Here is how to
            tell if it applies to you.
          </p>
        }
      />

      <Section>
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="mb-8 flex items-center gap-3 font-semibold text-3xl">
              <Check aria-hidden className="h-7 w-7 text-success" /> Covered
            </h2>
            <ul className="space-y-6">
              {covered.map((c, i) => (
                <Reveal as="li" key={c.title} delay={i * 0.08} className="border-t border-border pt-5">
                  <h3 className="mb-2 font-semibold text-xl">{c.title}</h3>
                  <p className="leading-relaxed text-muted-foreground">{c.body}</p>
                  {c.examples.length > 0 && (
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {c.examples.map((e) => (
                        <li key={e} className="rounded-md border border-border bg-card px-3 py-1 text-sm">
                          {e}
                        </li>
                      ))}
                    </ul>
                  )}
                </Reveal>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="mb-8 flex items-center gap-3 font-semibold text-3xl">
              <X aria-hidden className="h-7 w-7 text-destructive" /> Not covered
            </h2>
            <ul className="space-y-6">
              {excluded.map((c, i) => (
                <Reveal as="li" key={c.title} delay={i * 0.08} className="border-t border-border pt-5">
                  <h3 className="mb-2 font-semibold text-xl">{c.title}</h3>
                  <p className="leading-relaxed text-muted-foreground">{c.body}</p>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section tone="muted" id="classes" aria-labelledby="classes-title" className="scroll-mt-16">
        <SectionHeading id="classes-title" title="Class 1A, 1 and 2" intro={classes.intro} />
        <ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {classes.items.map((c, i) => (
            <Reveal as="li" key={c.name} delay={i * 0.08} className="rounded-lg bg-card shadow-card p-8">
              <p className="mb-3 font-semibold text-4xl">{c.name}</p>
              <p className="leading-relaxed text-muted-foreground">{c.body}</p>
            </Reveal>
          ))}
        </ul>
        <p className="mt-8 max-w-2xl text-muted-foreground">{classes.note}</p>
      </Section>

      <Section aria-labelledby="checklist" narrow>
        <SectionHeading
          id="checklist"
          title="Am I covered?"
          intro="Answer five yes-or-no questions. Nothing you choose is saved or sent."
        />
        <CoverageChecklist />
        <Notice className="mt-10">
          <p>
            This page summarises the scope clause of{" "}
            {currentMainAgreement ? (
              <Link href={`/labour-desk/cba-library/${currentMainAgreement.slug}`}>
                {currentMainAgreement.siNumber}
              </Link>
            ) : (
              "the main agreement"
            )}
            . The gazetted text decides in any case of doubt.
          </p>
        </Notice>
      </Section>
      <RelatedLinks items={[relatedPages.wages, relatedPages.conditions, relatedPages.membership, relatedPages.contact]} />
    </>
  )
}

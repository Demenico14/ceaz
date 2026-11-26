import Link from "next/link"
import { isPlaceholder } from "@/content/placeholder"
import { getLeadership } from "@/content/leadership"
import { pageMetadata } from "@/lib/seo"
import { PageHero } from "@/components/site/page-hero"
import { Section, SectionHeading } from "@/components/site/section"
import { PersonCard } from "@/components/site/person-card"
import { Notice } from "@/components/site/notice"
import { Reveal } from "@/components/site/reveal"
import { Text } from "@/components/site/text"

export const metadata = pageMetadata({
  title: "Leadership: CEAZ President and executive",
  description: "Meet the President, Presidium and Executive Committee of CEAZ: sector and regional representatives from across the catering and hospitality industry.",
  path: "/about/leadership",
})

export default async function LeadershipPage() {
  const { presidentTitle, president, presidentQuote, groups } = await getLeadership()
  return (
    <>
      <PageHero
        title="Leadership"
        breadcrumbs={[{ label: "About", href: "/about" }, { label: "Leadership" }]}
        intro={
          <p>
            Under the constitution, the Presidium and Executive Committee are made up of representatives of each sector of
            the industry and each region of the country.{" "}
            <Link href="/about/constitution#seats" className="font-medium text-primary underline underline-offset-4">
              See the seats
            </Link>
          </p>
        }
      />

      <Section aria-label={presidentTitle}>
        <div className="grid gap-12 md:grid-cols-[minmax(0,360px)_1fr] lg:gap-20">
          <PersonCard person={president} large showName={false} />
          <div>
            <SectionHeading id="president" title={president.name} className="lg:mb-8" />
            <div className="space-y-4 text-lg leading-relaxed text-muted-foreground">
              {president.bio.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            {president.approvalNote && (
              <Notice kind="draft" className="mt-8">
                <p>
                  <Text value={president.approvalNote} />
                </p>
              </Notice>
            )}
          </div>
        </div>
      </Section>

      {!isPlaceholder(presidentQuote.text) && (
        <section className="inverse bg-inverse px-6 py-20 text-inverse-foreground lg:px-8 lg:py-28">
          <Reveal className="mx-auto max-w-4xl text-center">
            <blockquote>
              <p className="mb-8 font-semibold text-2xl leading-relaxed text-balance lg:text-4xl">
                <Text value={presidentQuote.text} className="font-sans text-base" />
              </p>
              <footer className="text-base text-inverse-muted">{presidentQuote.attribution}</footer>
            </blockquote>
          </Reveal>
        </section>
      )}

      {groups.map((g, gi) => {
        // Long lists without photos (the executive committee, committees) show as short rows, not big "photo to come" tiles.
        const compact = gi > 0 && g.people.every((p) => !p.photo)
        return (
          <Section key={g.key} tone={gi % 2 === 1 ? "muted" : undefined} aria-labelledby={`group-${g.key}`}>
            <SectionHeading id={`group-${g.key}`} title={g.title} />
            <ul
              className={
                gi === 0
                  ? // Profile cards with bios: one per row on phones and tablets, two side by side from lg.
                    "grid grid-cols-1 gap-y-12 lg:grid-cols-2 lg:gap-x-16 lg:gap-y-14"
                  : compact
                    ? "grid grid-cols-1 gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-3"
                    : "grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-10 lg:grid-cols-3"
              }
            >
              {g.people.map((p, i) =>
                gi === 0 ? (
                  <Reveal as="li" key={i} delay={(i % 3) * 0.08}>
                    <PersonCard person={p} showBio />
                  </Reveal>
                ) : (
                  <li key={i}>
                    <PersonCard person={p} compact={compact} />
                  </li>
                ),
              )}
            </ul>
          </Section>
        )
      })}
    </>
  )
}

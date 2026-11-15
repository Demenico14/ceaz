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
  description: "Meet the President and executive of the Catering Employers' Association of Zimbabwe, drawn from member businesses across the catering and hospitality industry.",
  path: "/about/leadership",
})

export default async function LeadershipPage() {
  const { president, presidentQuote, executive, secretariat } = await getLeadership()
  return (
    <>
      <PageHero
        title="Leadership"
        breadcrumbs={[{ label: "About", href: "/about" }, { label: "Leadership" }]}
        intro={<p>CEAZ is led by an executive drawn from member businesses across the industry.</p>}
      />

      <Section aria-labelledby="president">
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

      <Section aria-labelledby="executive">
        <SectionHeading id="executive" title="Executive committee" />
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-10 lg:grid-cols-3">
          {executive.map((p, i) => (
            <Reveal as="li" key={i} delay={(i % 3) * 0.08}>
              <PersonCard person={p} />
            </Reveal>
          ))}
        </ul>
      </Section>

      <Section tone="muted" aria-labelledby="secretariat">
        <SectionHeading id="secretariat" title="Secretariat" />
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-10 lg:grid-cols-3">
          {secretariat.map((p, i) => (
            <li key={i}>
              <PersonCard person={p} />
            </li>
          ))}
        </ul>
      </Section>
    </>
  )
}

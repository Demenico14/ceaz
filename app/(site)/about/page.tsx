import Link from "next/link"
import { photos } from "@/content/images"
import { about } from "@/content/about"
import { mandate, priorities } from "@/content/services"
import { union } from "@/content/site"
import { pageMetadata } from "@/lib/seo"
import { PageHero } from "@/components/site/page-hero"
import { Section, SectionHeading } from "@/components/site/section"
import { Reveal } from "@/components/site/reveal"
import { Text } from "@/components/site/text"
import { LinkCard } from "@/components/site/link-card"
import { CtaBand } from "@/components/site/cta-band"

export const metadata = pageMetadata({
  title: "About CEAZ: Zimbabwe's catering employers' body",
  description:
    "CEAZ is the employer party to the National Employment Council for the Catering Industry, established in the 1930s and registered in 1979.",
  path: "/about",
})

export default function AboutPage() {
  return (
    <>
      <PageHero
        title="Who we are"
        photo={photos.teamDiscussion}
        breadcrumbs={[{ label: "About" }]}
        intro={<p>The employers&apos; side of the table in Zimbabwe&apos;s catering and hospitality industry.</p>}
      />

      <Section narrow>
        <Reveal className="space-y-6 text-lg leading-relaxed text-muted-foreground lg:text-xl">
          <p className="text-foreground">{about.intro}</p>
          {about.role.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </Reveal>
        <dl className="mt-12 grid gap-6 sm:grid-cols-2">
          <div className="border-t border-border pt-4">
            <dt className="mb-2 text-lg font-semibold text-primary">Mission</dt>
            <dd>
              <Text value={about.mission} />
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="mb-2 text-lg font-semibold text-primary">Vision</dt>
            <dd>
              <Text value={about.vision} />
            </dd>
          </div>
          <div className="border-t border-border pt-4 sm:col-span-2">
            <dt className="mb-2 text-lg font-semibold text-primary">Core values</dt>
            <dd>
              <ul className="flex flex-wrap gap-x-6 gap-y-2">
                {about.values.map((v) => (
                  <li key={v} className="flex items-center gap-2.5">
                    <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-primary" />
                    {v}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>
      </Section>

      <Section tone="muted" aria-labelledby="history">
        <SectionHeading id="history" title="A long record at the bargaining table" />
        <ol className="mx-auto max-w-4xl">
          {about.timeline.map((t, i) => (
            <Reveal
              as="li"
              key={t.title}
              delay={0.05 * i}
              className="grid gap-2 border-t border-border py-8 md:grid-cols-[200px_1fr] md:gap-12"
            >
              <span className="text-3xl font-semibold tabular-nums text-primary lg:text-4xl">
                <Text value={t.year} className={t.year.startsWith("[") ? "font-sans text-sm" : undefined} />
              </span>
              <div>
                <h3 className="mb-2 font-semibold text-xl lg:text-2xl">{t.title}</h3>
                <p className="leading-relaxed text-muted-foreground">
                  <Text value={t.body} />
                </p>
              </div>
            </Reveal>
          ))}
        </ol>
      </Section>

      <Section aria-labelledby="mandate">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <SectionHeading id="mandate" title="What CEAZ does" />
            <ul className="space-y-4">
              {mandate.map((m) => (
                <li key={m} className="flex gap-4 border-b border-border pb-4 text-lg">
                  <span aria-hidden className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  {m}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <SectionHeading title="Where we are focused" />
            <dl className="divide-y divide-border border-y border-border">
              {priorities.map((p) => (
                <div key={p.title} className="grid gap-1 py-4 sm:grid-cols-[180px_1fr] sm:gap-6">
                  <dt className="text-lg font-semibold">{p.title}</dt>
                  <dd className="leading-relaxed text-muted-foreground">{p.body}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Section>

      <Section tone="tint" aria-labelledby="nec-role">
        <SectionHeading
          id="nec-role"
          title="Two parties, one industry agreement"
          intro={
            <p>
              The National Employment Council for the Catering Industry brings together CEAZ for employers and the{" "}
              {union.name} ({union.shortName}) for workers. The agreements they reach are gazetted as Statutory
              Instruments and apply across the industry.
            </p>
          }
        />
      </Section>

      <Section aria-labelledby="governance">
        <SectionHeading id="governance" title="How CEAZ is run" />
        <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {about.governance.map((g) => (
            <div key={g.label} className="border-t border-border pt-4">
              <dt className="mb-2 font-semibold text-lg">{g.label}</dt>
              <dd className="text-sm">
                {"href" in g && g.href ? (
                  <Link href={g.href} className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4 hover:no-underline">
                    {g.value}
                  </Link>
                ) : (
                  <Text value={g.value} />
                )}
              </dd>
            </div>
          ))}
        </dl>
        <div className="mt-16 grid gap-6 md:grid-cols-3">
          <LinkCard href="/about/leadership" title="Leadership" description="Our President and executive." />
          <LinkCard href="/about/partners" title="Partners" description="The bodies we work with." />
          <LinkCard href="/about/constitution" title="Constitution" description="A summary of our rules." />
        </div>
      </Section>

      <CtaBand />
    </>
  )
}

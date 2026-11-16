import Link from "next/link"
import { constitutionIntro, constitutionNote, constitutionSeats, constitutionSections } from "@/content/constitution"
import { pageMetadata } from "@/lib/seo"
import { PageHero } from "@/components/site/page-hero"
import { Section, SectionHeading } from "@/components/site/section"
import { Notice } from "@/components/site/notice"
import { CtaBand } from "@/components/site/cta-band"

export const metadata = pageMetadata({
  title: "The CEAZ constitution: a summary of the rules",
  description:
    "A plain-language summary of the CEAZ constitution: who can join, associate membership, resigning, general meetings, the Executive Committee and finances.",
  path: "/about/constitution",
})

export default function ConstitutionPage() {
  return (
    <>
      <PageHero
        title="Constitution"
        breadcrumbs={[{ label: "About", href: "/about" }, { label: "Constitution" }]}
        intro={<p>{constitutionIntro}</p>}
      />

      <Section narrow>
        <Notice kind="info" title="A summary of the rules" className="mb-12">
          <p>
            {constitutionNote}{" "}
            <Link href="/contact" className="font-medium text-primary underline underline-offset-4">
              Contact CEAZ
            </Link>
          </p>
        </Notice>

        <nav aria-label="On this page" className="mb-14 border-y border-border py-5">
          <ul className="flex flex-wrap gap-x-6 gap-y-1 text-[15px]">
            {constitutionSections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="inline-flex min-h-11 items-center text-primary underline underline-offset-4 hover:no-underline">
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-14">
          {constitutionSections.map((s) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="scroll-mt-24">
              <h2 id={`${s.id}-title`} className="mb-5 text-2xl font-semibold lg:text-3xl">
                {s.title}
              </h2>
              {s.intro && <p className="mb-5 text-lg leading-relaxed text-muted-foreground">{s.intro}</p>}
              <ul className="space-y-4">
                {s.points.map((p) => (
                  <li key={p} className="flex gap-4 text-lg leading-relaxed">
                    <span aria-hidden className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    {p}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </Section>

      <Section tone="muted" aria-labelledby="seats">
        <SectionHeading
          id="seats"
          className="scroll-mt-24"
          title="Seats on the Executive Committee"
          intro={
            <p>
              The constitution sets {constitutionSeats.total} seats: 10 for the regions and 14 for the sectors. Members in each
              region and sector nominate and elect their own representatives.
            </p>
          }
        />
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          {(
            [
              ["By region", constitutionSeats.regions],
              ["By sector", constitutionSeats.sectors],
            ] as const
          ).map(([heading, rows]) => (
            <div key={heading}>
              <h3 className="mb-4 text-xl font-semibold">{heading}</h3>
              <dl className="divide-y divide-border border-y border-border">
                {rows.map((r) => (
                  <div key={r.name} className="flex items-baseline justify-between gap-6 py-3.5">
                    <dt className="leading-relaxed">{r.name}</dt>
                    <dd className="shrink-0 font-semibold tabular-nums text-primary">
                      {r.seats} {r.seats === 1 ? "seat" : "seats"}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </Section>

      <CtaBand />
    </>
  )
}

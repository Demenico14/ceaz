import { photos } from "@/content/images"
import { applicationSteps, benefits, feesNote, membershipIntro } from "@/content/membership"
import { getMembershipCategories } from "@/content/membership-fees"
import { pageMetadata } from "@/lib/seo"
import { PageHero } from "@/components/site/page-hero"
import { Section, SectionHeading } from "@/components/site/section"
import { Reveal } from "@/components/site/reveal"
import { Text } from "@/components/site/text"
import { Notice } from "@/components/site/notice"
import { ButtonLink } from "@/components/site/button-link"
import { MembershipForm } from "@/components/forms/membership-form"
import { Photo } from "@/components/site/photo"
import { getContact } from "@/content/site-settings"

export const metadata = pageMetadata({
  title: "Join CEAZ: membership for catering employers",
  description:
    "Join the Catering Employers' Association of Zimbabwe: membership for hotel groups, restaurants, fast food, clubs and small hospitality businesses. Apply online.",
  path: "/membership",
})

export default async function MembershipPage() {
  const [{ categories, note }, contact] = await Promise.all([getMembershipCategories(), getContact()])
  return (
    <>
      <PageHero
        title="Membership for hospitality employers"
        photo={photos.barista}
        breadcrumbs={[{ label: "Membership" }]}
        intro={<p>{membershipIntro}</p>}
      >
        <ButtonLink href="#apply" variant="primary">
          Apply online
        </ButtonLink>
      </PageHero>

      <Section aria-labelledby="why-join">
        <SectionHeading id="why-join" title="What members get" />
        <ul className="grid grid-cols-1 gap-x-12 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
          {benefits.map((b, i) => (
            <Reveal as="li" key={b.title} delay={(i % 3) * 0.08} className="border-t border-border pt-6">
              <h3 className="mb-3 font-semibold text-xl lg:text-2xl">{b.title}</h3>
              <p className="leading-relaxed text-muted-foreground">{b.body}</p>
            </Reveal>
          ))}
        </ul>
      </Section>

      <Section tone="muted" aria-labelledby="categories">
        <SectionHeading id="categories" title="Membership categories" />
        <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {categories.map((c, i) => (
            <Reveal
              as="li"
              key={c.name}
              delay={i * 0.08}
              className="flex flex-col overflow-hidden rounded-lg bg-card shadow-card"
            >
              <Photo
                photo={c.photo}
                rounded={false}
                className="aspect-[16/9] w-full rounded-none sm:aspect-[4/3]"
                sizes="(max-width: 768px) 100vw, 20vw"
              />
              <div className="flex flex-1 flex-col p-6 lg:p-7">
                <h3 className="mb-3 font-semibold text-2xl">{c.name}</h3>
                <p className="mb-6 text-sm leading-relaxed text-muted-foreground">{c.who}</p>
                <ul className="mb-8 space-y-2 text-sm">
                  {c.examples.map((e) => (
                    <li key={e} className="flex gap-3">
                      <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                      {e}
                    </li>
                  ))}
                </ul>
                <dl className="mt-auto space-y-2 border-t border-border pt-6 text-sm">
                  <div>
                    <dt className="mb-1 text-sm text-muted-foreground">Annual fee (USD)</dt>
                    <dd>
                      <Text value={c.feeUsd} />
                    </dd>
                  </div>
                  {c.feeZig && (
                    <div>
                      <dt className="mb-1 text-sm text-muted-foreground">Annual fee (ZiG)</dt>
                      <dd>
                        <Text value={c.feeZig} />
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            </Reveal>
          ))}
        </ul>
        <Notice kind="info" title="CEAZ fees are not NEC charges" className="mt-10">
          <p>{feesNote}</p>
          {note && <p className="mt-2">{note}</p>}
        </Notice>
      </Section>

      <Section aria-labelledby="how-it-works">
        <SectionHeading id="how-it-works" title="Four steps to membership" />
        <ol className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {applicationSteps.map((s, i) => (
            <Reveal as="li" key={s.title} delay={i * 0.08}>
              <span className="mb-3 block font-semibold text-4xl text-brand-accent lg:text-5xl">{i + 1}</span>
              <h3 className="mb-2 font-semibold text-xl">{s.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                <Text value={s.body} />
              </p>
            </Reveal>
          ))}
        </ol>
      </Section>

      <Section tone="card" id="apply" aria-labelledby="apply-title" className="scroll-mt-16 border-t border-border">
        <div className="grid gap-12 lg:grid-cols-[1fr_340px] lg:gap-20">
          <div>
            <SectionHeading id="apply-title" title="Membership application" className="lg:mb-10" />
            <MembershipForm accountsEmail={contact.emails.accounts} />
          </div>
          <aside className="h-fit space-y-6 border border-border bg-muted p-6 lg:sticky lg:top-28 lg:p-8">
            <h3 className="font-semibold text-xl">Before you start</h3>
            <ul className="space-y-3 text-sm leading-relaxed">
              <li>You will need your company details, number of employees and a contact person.</li>
              <li>Not sure of your establishment class? Choose &ldquo;Not sure&rdquo; and we will help.</li>
              <li>Your NEC registration number is optional.</li>
            </ul>
            <div className="border-t border-border pt-6">
              <h3 className="mb-3 text-xl font-semibold">After you send</h3>
              <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed marker:text-primary">
                {applicationSteps.slice(1).map((st) => (
                  <li key={st.title}>
                    <span className="font-medium">{st.title}.</span> <Text value={st.body} />
                  </li>
                ))}
              </ol>
            </div>
            <div className="border-t border-border pt-6 text-sm">
              <p className="mb-2">Questions about fees or invoices?</p>
              <a
                href={`mailto:${contact.emails.accounts}`}
                className="inline-flex min-h-11 items-center text-primary underline underline-offset-4"
              >
                {contact.emails.accounts}
              </a>
            </div>
          </aside>
        </div>
      </Section>
    </>
  )
}

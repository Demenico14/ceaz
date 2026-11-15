import Link from "next/link"
import { getFaqs } from "@/content/faqs"
import { pageMetadata } from "@/lib/seo"
import { PageHero } from "@/components/site/page-hero"
import { Section } from "@/components/site/section"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { CtaBand } from "@/components/site/cta-band"
import { LongRead } from "@/components/site/reading-progress"
import { RelatedLinks } from "@/components/site/related-links"
import { relatedPages } from "@/content/related"

export const metadata = pageMetadata({
  title: "FAQs: NEC levies, wages, overtime, membership",
  description:
    "Quick answers for HR managers in Zimbabwe's catering industry: the NEC and NEC levies, minimum wages, overtime, wage exemptions and joining CEAZ.",
  path: "/faqs",
})

export default async function FaqsPage() {
  const faqs = await getFaqs()
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.flatMap((g) =>
      g.items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    ),
  }
  return (
    <>
      <LongRead />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <PageHero
        title="Frequently asked questions"
        breadcrumbs={[{ label: "FAQs" }]}
        intro={<p>Short answers to the questions we hear most.</p>}
      />
      <Section narrow>
        <div className="space-y-16">
          {faqs.map((g) => (
            <section key={g.title} aria-labelledby={`faq-${g.title}`}>
              <h2 id={`faq-${g.title}`} className="mb-6 font-semibold text-2xl lg:text-3xl">
                {g.title}
              </h2>
              <Accordion type="multiple" className="border-t border-border">
                {g.items.map((f) => (
                  <AccordionItem key={f.q} value={f.q} className="border-b border-border">
                    <AccordionTrigger className="py-5 text-left text-base font-medium hover:no-underline lg:text-lg">
                      {f.q}
                    </AccordionTrigger>
                    <AccordionContent className="pb-6 text-base leading-relaxed text-muted-foreground">
                      <p>{f.a}</p>
                      {f.links && (
                        <ul className="mt-4 flex flex-wrap gap-4">
                          {f.links.map((l) => (
                            <li key={l.href}>
                              <Link
                                href={l.href}
                                className="text-[15px] font-semibold text-primary underline underline-offset-4"
                              >
                                {l.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </section>
          ))}
        </div>
      </Section>
      <RelatedLinks items={[relatedPages.wages, relatedPages.conditions, relatedPages.covered, relatedPages.cba]} />
      <CtaBand
        title="Still have a question?"
        body="Contact the CEAZ Labour Desk by email or phone."
        primary={{ label: "Contact us", href: "/contact" }}
        secondary={null}
      />
    </>
  )
}

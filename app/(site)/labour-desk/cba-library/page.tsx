import { getCurrentMainAgreement, getDocuments } from "@/content/documents"
import { necCatering } from "@/content/site"
import { pageMetadata } from "@/lib/seo"
import { PageHero } from "@/components/site/page-hero"
import { Section } from "@/components/site/section"
import { DocumentLibrary } from "@/components/site/document-library"
import { Notice } from "@/components/site/notice"
import { ButtonLink } from "@/components/site/button-link"

export const metadata = pageMetadata({
  title: "Catering industry CBAs and NEC circulars",
  description:
    "Collective bargaining agreements, amendments, policies and NEC circulars for Zimbabwe's catering industry, newest first, with links to the gazetted source.",
  path: "/labour-desk/cba-library",
})

export default async function CbaLibraryPage() {
  const currentMainAgreement = await getCurrentMainAgreement()
  return (
    <>
      <PageHero
        title="CBA library"
        breadcrumbs={[{ label: "Labour Desk", href: "/labour-desk" }, { label: "CBA library" }]}
        intro={
          <p>
            The catering industry&apos;s collective bargaining agreements, amendments, policies and NEC circulars in one
            place. Newest first.
          </p>
        }
      >
        {currentMainAgreement && (
          <ButtonLink href={`/labour-desk/cba-library/${currentMainAgreement.slug}`} variant="primary">
            Current main agreement
          </ButtonLink>
        )}
        <ButtonLink href="/labour-desk/wages" variant="outline">
          Wages and allowances
        </ButtonLink>
      </PageHero>

      <Section>
        <Notice kind="info" title="Always check the gazetted text" className="mb-12">
          <p>
            Summaries here are for guidance. The Statutory Instrument published in the Government Gazette is the legal
            text. Wage circulars are issued by the NEC; the latest originals are on the{" "}
            <a href={necCatering.downloads} target="_blank" rel="noopener noreferrer">
              NEC downloads page<span className="sr-only"> (opens in a new tab)</span>
            </a>
            .
          </p>
        </Notice>
        <DocumentLibrary documents={await getDocuments()} />
      </Section>
    </>
  )
}

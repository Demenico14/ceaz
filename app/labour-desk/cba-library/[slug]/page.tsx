import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, ExternalLink } from "@/components/site/icons"
import {
  documents,
  documentTypeLabels,
  getDocument,
  currentMainAgreement,
  type CbaDocument,
} from "@/content/documents"
import { site } from "@/content/site"
import { JsonLd } from "@/components/site/json-ld"
import { RelatedLinks } from "@/components/site/related-links"
import { relatedPages } from "@/content/related"
import { pageMetadata } from "@/lib/seo"
import { PageHero } from "@/components/site/page-hero"
import { Section } from "@/components/site/section"
import { Badge } from "@/components/site/badge"
import { Notice } from "@/components/site/notice"
import { Text } from "@/components/site/text"
import { DownloadLink } from "@/components/site/document-row"
import { LongRead } from "@/components/site/reading-progress"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return documents.map((d) => ({ slug: d.slug }))
}

/** Search title: "S.I. 25 of 2022: Catering CBA (General Conditions)", without repeating the number. */
function seoTitle(doc: CbaDocument) {
  const short = doc.title.replace("Collective Bargaining Agreement: Catering Industry", "Catering CBA")
  if (doc.type === "circular") {
    if (short.startsWith("NEC")) return short
    return short.startsWith("Circular") ? `NEC Catering ${short}` : `NEC Catering: ${short}`
  }
  const number = doc.siNumber?.replace(/^S\.I\.\s*/, "")
  return doc.siNumber && number && !short.includes(number) ? `${doc.siNumber}: ${short}` : short
}

/** 120–160 characters where possible: the summary, plus what and where if it is short. */
function seoDescription(doc: CbaDocument) {
  const base = doc.summary.startsWith("[")
    ? `${doc.title}: catering industry ${documentTypeLabels[doc.type].toLowerCase()}.`
    : doc.summary
  const extra = ` ${documentTypeLabels[doc.type]}${doc.siNumber ? `, ${doc.siNumber}` : ""}, Zimbabwe's catering industry: dates and source.`
  return base.length < 120 && base.length + extra.length <= 165 ? base + extra : base
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const doc = getDocument(slug)
  if (!doc) return {}
  return pageMetadata({
    title: seoTitle(doc),
    description: seoDescription(doc),
    path: `/labour-desk/cba-library/${doc.slug}`,
  })
}

/** Other documents to read next: same type first, then the newest. */
function relatedDocuments(doc: CbaDocument) {
  const others = documents.filter((d) => d.slug !== doc.slug)
  const sameType = others.filter((d) => d.type === doc.type)
  const rest = others.filter((d) => d.type !== doc.type)
  return [...sameType, ...rest].slice(0, 4)
}

export default async function DocumentPage({ params }: Props) {
  const { slug } = await params
  const doc = getDocument(slug)
  if (!doc) notFound()

  const facts: { label: string; value: React.ReactNode }[] = [
    { label: "Type", value: documentTypeLabels[doc.type] },
    { label: "Instrument", value: doc.siNumber ?? "NEC circular (no SI number)" },
    { label: "Year", value: doc.year },
    { label: "Effective", value: <Text value={doc.effectiveDate} /> },
    {
      label: "Source",
      value: doc.sourceUrl ? (
        <a
          href={doc.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-1 text-primary underline underline-offset-4"
        >
          {doc.sourceLabel ?? "External copy"}
          <ExternalLink aria-hidden className="h-3.5 w-3.5" />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      ) : (
        <Text value="[CEAZ to supply: link to the gazetted copy]" />
      ),
    },
  ]

  const url = `${site.url.replace(/\/$/, "")}/labour-desk/cba-library/${doc.slug}`
  // Statutory instruments are legislation; NEC circulars are documents issued by the NEC.
  const structured = doc.siNumber?.startsWith("S.I.")
    ? {
        "@context": "https://schema.org",
        "@type": "Legislation",
        name: doc.title,
        legislationIdentifier: doc.siNumber,
        legislationType: documentTypeLabels[doc.type],
        legislationJurisdiction: { "@type": "Country", name: "Zimbabwe" },
        inLanguage: "en-GB",
        url,
        ...(doc.sourceUrl ? { sameAs: doc.sourceUrl } : {}),
      }
    : {
        "@context": "https://schema.org",
        "@type": "DigitalDocument",
        name: doc.title,
        genre: documentTypeLabels[doc.type],
        inLanguage: "en-GB",
        url,
        ...(doc.type === "circular"
          ? { author: { "@type": "Organization", name: "National Employment Council for the Catering Industry" } }
          : {}),
        ...(doc.sourceUrl ? { sameAs: doc.sourceUrl } : {}),
      }

  return (
    <>
      <LongRead />
      <JsonLd data={structured} />
      <PageHero
        title={doc.title}
        breadcrumbs={[
          { label: "Labour Desk", href: "/labour-desk" },
          { label: "CBA library", href: "/labour-desk/cba-library" },
          { label: doc.siNumber ?? doc.title },
        ]}
      />
      <Section>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,68ch)_340px] lg:justify-between lg:gap-20">
          <div>
            <div className="mb-8 flex flex-wrap gap-2">
              {doc.isCurrentMainAgreement ? (
                <Badge tone="primary">Current main agreement</Badge>
              ) : (
                <Badge>{documentTypeLabels[doc.type]}</Badge>
              )}
              {doc.statusNote && <Badge tone="warning">Status unconfirmed</Badge>}
            </div>
            {doc.statusNote && (
              <Notice kind="draft" title="Status unconfirmed" className="mb-8">
                <p>{doc.statusNote}</p>
              </Notice>
            )}
            {/* On phones the document actions sit up here, not two screens down in the side panel. */}
            <div className="mb-8 flex flex-wrap gap-3 lg:hidden">
              <DownloadLink doc={doc} />
              {doc.sourceUrl && (
                <a
                  href={doc.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-md border border-primary/30 px-4 text-[15px] font-medium text-primary hover:border-primary hover:bg-tint"
                >
                  <ExternalLink aria-hidden className="h-5 w-5" />
                  {doc.sourceLabel ?? "Source"}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
            </div>
            <h2 className="mb-4 text-2xl lg:text-3xl">Summary</h2>
            <p className="mb-6 text-lg leading-relaxed">
              <Text value={doc.summary} />
            </p>
            {doc.details && doc.details.length > 0 && (
              <ul className="mb-8 space-y-3">
                {doc.details.map((d) => (
                  <li key={d} className="flex gap-3 leading-relaxed">
                    <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    <Text value={d} />
                  </li>
                ))}
              </ul>
            )}
            {!doc.isCurrentMainAgreement && doc.type !== "circular" && currentMainAgreement && (
              <p className="text-muted-foreground">
                Read with the current main agreement,{" "}
                <Link
                  href={`/labour-desk/cba-library/${currentMainAgreement.slug}`}
                  className="text-primary underline underline-offset-4"
                >
                  {currentMainAgreement.siNumber}
                </Link>
                .
              </p>
            )}
            <Notice kind="info" className="mt-10">
              <p>This is a plain-language summary. The gazetted instrument is the legal text.</p>
            </Notice>
          </div>

          <aside aria-label="Document details" className="h-fit rounded-lg bg-card shadow-card p-6 lg:sticky lg:top-28">
            <dl className="divide-y divide-border">
              {facts.map((f) => (
                <div key={f.label} className="py-3">
                  <dt className="mb-1 text-sm text-muted-foreground">{f.label}</dt>
                  <dd className="text-sm">{f.value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6">
              <DownloadLink doc={doc} />
            </div>
          </aside>
        </div>

        <Link
          href="/labour-desk/cba-library"
          className="mt-16 inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold hover:underline hover:underline-offset-4"
        >
          <ArrowLeft aria-hidden className="h-4 w-4" />
          Back to the CBA library
        </Link>
      </Section>
      <RelatedLinks
        id="related-documents"
        title="Related documents"
        items={relatedDocuments(doc).map((d) => ({
          href: `/labour-desk/cba-library/${d.slug}`,
          title: d.siNumber ? `${d.siNumber}: ${d.title}` : d.title,
          description: `${documentTypeLabels[d.type]}, ${d.year}`,
        }))}
      />
      <RelatedLinks
        title="Also on the Labour Desk"
        items={[relatedPages.wages, relatedPages.conditions, relatedPages.covered, relatedPages.faqs]}
      />
    </>
  )
}

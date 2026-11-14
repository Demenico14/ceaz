import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, ExternalLink } from "@/components/site/icons"
import { documents, documentTypeLabels, getDocument, currentMainAgreement } from "@/content/documents"
import { pageMetadata } from "@/lib/seo"
import { PageHero } from "@/components/site/page-hero"
import { Section } from "@/components/site/section"
import { Badge } from "@/components/site/badge"
import { Notice } from "@/components/site/notice"
import { Text } from "@/components/site/text"
import { DownloadLink } from "@/components/site/document-row"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return documents.map((d) => ({ slug: d.slug }))
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const doc = getDocument(slug)
  if (!doc) return {}
  return pageMetadata({
    title: `${doc.siNumber ? doc.siNumber + ": " : ""}${doc.title}`,
    description: doc.summary.startsWith("[")
      ? `${doc.title} — catering industry ${documentTypeLabels[doc.type].toLowerCase()}.`
      : doc.summary,
    path: `/labour-desk/cba-library/${doc.slug}`,
  })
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

  return (
    <>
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
    </>
  )
}

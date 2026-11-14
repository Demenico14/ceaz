import Link from "next/link"
import { ExternalLink, FilePdf, FileX } from "@/components/site/icons"
import { documentTypeLabels, type CbaDocument } from "@/content/documents"
import { Badge } from "./badge"
import { Text } from "./text"

/** One entry in the CBA library list. Server-safe (no hooks). */
export function DocumentRow({ doc }: { doc: CbaDocument }) {
  return (
    <article
      className={
        "card-link group relative grid gap-4 p-5 sm:p-6 lg:grid-cols-[1fr_auto] lg:gap-10 lg:p-7 " +
        (doc.isCurrentMainAgreement ? "ring-2 ring-primary/30" : "")
      }
    >
      <div>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {doc.isCurrentMainAgreement ? (
            <Badge tone="primary">Current main agreement</Badge>
          ) : (
            <Badge>{documentTypeLabels[doc.type]}</Badge>
          )}
          {doc.statusNote && <Badge tone="warning">Status unconfirmed</Badge>}
          <span className="text-sm font-medium text-muted-foreground">{doc.siNumber ?? "NEC circular"}</span>
        </div>
        <h3 className="font-semibold text-xl leading-snug lg:text-2xl">
          <Link
            href={`/labour-desk/cba-library/${doc.slug}`}
            className="after:absolute after:inset-0 after:rounded-lg group-hover:underline group-hover:underline-offset-4"
          >
            {doc.title}
          </Link>
        </h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Effective: <Text value={doc.effectiveDate} />
        </p>
        <p className="mt-3 line-clamp-3 max-w-3xl leading-relaxed text-foreground/85 sm:line-clamp-none">
          <Text value={doc.summary} />
        </p>
      </div>
      {/* Raised above the card's stretched link so these stay separately clickable. */}
      <div className="relative z-10 flex flex-row flex-wrap items-start gap-3 lg:flex-col lg:items-stretch">
        <DownloadLink doc={doc} />
        {doc.sourceUrl && (
          <a
            href={doc.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-md border border-primary/30 px-4 text-[15px] font-medium text-primary hover:border-primary hover:bg-tint"
          >
            <ExternalLink aria-hidden className="h-5 w-5" />
            Source
            <span className="sr-only">: {doc.sourceLabel ?? "external copy"} (opens in a new tab)</span>
          </a>
        )}
      </div>
    </article>
  )
}

export function DownloadLink({ doc }: { doc: CbaDocument }) {
  if (!doc.file) {
    return (
      <span className="inline-flex min-h-11 items-center gap-2 rounded-md border border-dashed border-brand-accent bg-brand-accent-soft px-4 text-[15px] font-medium text-brand-accent-ink">
        <FileX aria-hidden className="h-5 w-5" />
        PDF to be added
      </span>
    )
  }
  return (
    <a
      href={doc.file}
      download
      className="inline-flex min-h-11 items-center gap-2 rounded-md bg-primary px-4 text-[15px] font-semibold text-primary-foreground hover:bg-primary-hover"
    >
      <FilePdf aria-hidden className="h-5 w-5" />
      Download PDF<span className="sr-only">: {doc.title}</span>
    </a>
  )
}

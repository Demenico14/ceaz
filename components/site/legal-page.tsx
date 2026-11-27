import type { LegalPageContent } from "@/content/legal-pages"
import { formatDate } from "@/lib/format"
import { PageHero } from "./page-hero"
import { Section } from "./section"
import { Notice } from "./notice"
import { Markdown } from "./markdown"
import { LongRead } from "./reading-progress"

/** Shared layout for privacy, cookie and terms pages, with the draft banner. */
export function LegalPage({ doc, children }: { doc: LegalPageContent; children?: React.ReactNode }) {
  return (
    <>
      <LongRead />
      <PageHero title={doc.title} breadcrumbs={[{ label: doc.title }]} intro={<Markdown>{doc.intro}</Markdown>} />
      <Section narrow>
        {doc.isDraft && (
          <Notice kind="draft" title="Draft — to be reviewed" className="mb-10">
            <p>
              This page is a draft. It must be reviewed by a qualified data protection practitioner before the site
              launches.
            </p>
          </Notice>
        )}
        <p className="mb-10 text-sm text-muted-foreground">Last updated: {formatDate(doc.lastUpdated)}</p>
        <nav aria-label="Contents" className="mb-12 rounded-lg bg-card p-6 shadow-card">
          <p className="mb-3 font-semibold">On this page</p>
          <ol className="text-[15px]">
            {doc.sections.map((s, i) => (
              <li key={s.heading}>
                <a
                  href={`#s-${i + 1}`}
                  className="flex min-h-11 items-center text-primary underline-offset-4 hover:underline"
                >
                  {i + 1}. {s.heading}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="prose-ceaz">
          {doc.sections.map((s, i) => (
            <section key={s.heading} aria-labelledby={`s-${i + 1}`}>
              <h2 id={`s-${i + 1}`} className="scroll-mt-28">
                {i + 1}. {s.heading}
              </h2>
              <Markdown>{s.body}</Markdown>
            </section>
          ))}
        </div>
        {children && <div className="mt-12">{children}</div>}
      </Section>
    </>
  )
}

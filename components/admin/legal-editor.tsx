"use client"

import { useRef, useState, useTransition } from "react"
import Link from "next/link"
import { saveLegalPage, type ActionResult } from "@/app/admin/actions"
import { AutoGrow, BodyEditor, Switch, propertyInput } from "./fields"
import { EditorBar, ResultBanner, useSaveShortcut, useUnsavedWarning } from "./result-banner"
import { Callout, buttonClass } from "./ui"
import { ArrowSquareOut, CaretRight, Lock, Plus, Trash } from "./icons"
import { confirmAction, withReauth } from "./safety"

type Page = { title: string; intro: string; lastUpdated: string; isDraft: boolean; sections: { heading: string; body: string }[] }

/** A legal page: intro, then numbered sections, each a heading and its text. */
/** Admins edit; editors read (the database refuses their changes too). */
export function LegalEditor({ slug, initial, canEdit }: { slug: string; initial: Page; canEdit: boolean }) {
  const [page, setPage] = useState(initial)
  const [saved, setSaved] = useState(initial)
  const [result, setResult] = useState<ActionResult | null>(null)
  const [pending, start] = useTransition()
  const banner = useRef<HTMLDivElement>(null)
  const dirty = JSON.stringify(page) !== JSON.stringify(saved)
  useUnsavedWarning(dirty)

  const save = () =>
    start(async () => {
      const r = await withReauth(() => saveLegalPage(slug, page))
      setResult(r)
      if (r.ok) setSaved(page)
      requestAnimationFrame(() => banner.current?.focus())
    })
  useSaveShortcut(() => canEdit && !pending && save())

  const setSection = (i: number, patch: Partial<Page["sections"][number]>) =>
    setPage((p) => ({ ...p, sections: p.sections.map((s, j) => (j === i ? { ...s, ...patch } : s)) }))
  const move = (i: number, by: number) =>
    setPage((p) => {
      const s = [...p.sections]
      const [x] = s.splice(i, 1)
      s.splice(i + by, 0, x)
      return { ...p, sections: s }
    })

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        save()
      }}
      noValidate
    >
      <h1 className="sr-only">Edit {page.title}</h1>
      <EditorBar
        dirty={dirty}
        state={!canEdit ? "Read only" : pending ? "Saving…" : dirty ? "Unsaved changes" : "All changes saved"}
        crumbs={
          <>
            <Link href="/admin/settings" className="rounded px-1 hover:bg-ws-hover hover:text-ws-ink">
              Settings
            </Link>
            <CaretRight className="h-3.5 w-3.5" aria-hidden />
            <Link href="/admin/legal" className="rounded px-1 hover:bg-ws-hover hover:text-ws-ink">
              Legal pages
            </Link>
            <CaretRight className="h-3.5 w-3.5" aria-hidden />
            <span className="truncate text-ws-ink" aria-current="page">
              {page.title}
            </span>
          </>
        }
      >
        <a href={`/${slug}`} target="_blank" rel="noopener noreferrer" className={buttonClass("quiet")}>
          <ArrowSquareOut className="h-4 w-4" aria-hidden /> View<span className="sr-only"> on the website (opens in a new tab)</span>
        </a>
        {canEdit && (
          <button type="submit" disabled={pending || !dirty} className={buttonClass("primary")}>
            Save and publish
          </button>
        )}
      </EditorBar>

      <ResultBanner ref={banner} result={result} />
      {!canEdit && (
        <Callout icon={Lock} className="mb-8">
          <strong className="font-semibold">Admins only.</strong> Legal pages are changed by admins, after checking with a data
          protection practitioner. You can read the current version here.
        </Callout>
      )}

      <p className="mb-8 max-w-[62ch] text-[13px] leading-relaxed text-ws-muted">
        Words in double braces fill in from <Link href="/admin/contact-details" className="underline underline-offset-4 hover:text-ws-ink">Contact details</Link>:{" "}
        <code className="text-ws-ink">{"{{DPO name}}"}</code>, <code className="text-ws-ink">{"{{DPO email}}"}</code>,{" "}
        <code className="text-ws-ink">{"{{POTRAZ licence}}"}</code>, <code className="text-ws-ink">{"{{address}}"}</code>,{" "}
        <code className="text-ws-ink">{"{{email}}"}</code> and <code className="text-ws-ink">{"{{phone}}"}</code>.
      </p>
      <fieldset disabled={!canEdit} className="m-0 min-w-0 border-0 p-0">

      <label htmlFor="legal-title" className="sr-only">
        Title
      </label>
      <AutoGrow
        id="legal-title"
        value={page.title}
        onChange={(e) => setPage({ ...page, title: e.target.value.replace(/\n/g, " ") })}
        className="ws-doc-input text-[2.25rem] font-bold leading-[1.15] tracking-[-0.015em]"
      />

      <dl className="mt-6 space-y-0.5 border-b border-ws-line pb-6">
        <div className="grid gap-x-3 sm:grid-cols-[168px_minmax(0,1fr)]">
          <dt className="pt-2 text-[14px] text-ws-muted">
            <label htmlFor="legal-date">Version date</label>
          </dt>
          <dd>
            <input
              id="legal-date"
              type="date"
              value={page.lastUpdated}
              onChange={(e) => setPage({ ...page, lastUpdated: e.target.value })}
              className={propertyInput}
            />
          </dd>
        </div>
        <div className="grid gap-x-3 sm:grid-cols-[168px_minmax(0,1fr)]">
          <dt className="pt-2 text-[14px] text-ws-muted" id="legal-draft-label">
            Draft notice
          </dt>
          <dd>
            <Switch
              checked={page.isDraft}
              onChange={(isDraft) => setPage({ ...page, isDraft })}
              labelledBy="legal-draft-label"
              describedBy="legal-draft-hint"
              onLabel="Shown"
              offLabel="Hidden"
            />
            <p id="legal-draft-hint" className="px-2 pb-1 text-[13px] text-ws-muted">
              Shows “Draft — to be reviewed” on the page. Turn off once a practitioner has approved it.
            </p>
          </dd>
        </div>
        <div className="grid gap-x-3 sm:grid-cols-[168px_minmax(0,1fr)]">
          <dt className="pt-2 text-[14px] text-ws-muted">
            <label htmlFor="legal-intro">Introduction</label>
          </dt>
          <dd>
            <AutoGrow
              id="legal-intro"
              value={page.intro}
              onChange={(e) => setPage({ ...page, intro: e.target.value })}
              className={`${propertyInput} resize-none leading-relaxed`}
            />
          </dd>
        </div>
      </dl>

      <ol className="mt-10 space-y-12">
        {page.sections.map((s, i) => (
          <li key={i} className="group">
            <div className="flex items-start gap-3">
              <span className="pt-1.5 text-xl font-bold text-ws-muted" aria-hidden>
                {i + 1}.
              </span>
              <div className="min-w-0 flex-1">
                <label htmlFor={`sec-${i}`} className="sr-only">
                  Section {i + 1} heading
                </label>
                <AutoGrow
                  id={`sec-${i}`}
                  value={s.heading}
                  placeholder="Section heading"
                  onChange={(e) => setSection(i, { heading: e.target.value.replace(/\n/g, " ") })}
                  className="ws-doc-input text-xl font-bold"
                />
              </div>
              <div className="flex shrink-0 gap-0.5 opacity-100 sm:opacity-0 sm:transition-opacity sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
                <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className={buttonClass("quiet", "px-2")}>
                  Up<span className="sr-only"> (section {i + 1})</span>
                </button>
                <button
                  type="button"
                  disabled={i === page.sections.length - 1}
                  onClick={() => move(i, 1)}
                  className={buttonClass("quiet", "px-2")}
                >
                  Down<span className="sr-only"> (section {i + 1})</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await confirmAction({
                      title: `Remove "${s.heading || `section ${i + 1}`}"?`,
                      body: "The section and its text are removed from the page when you save.",
                      action: "Remove section",
                    })
                    if (ok) setPage((p) => ({ ...p, sections: p.sections.filter((_, j) => j !== i) }))
                  }}
                  className={buttonClass("danger", "px-2")}
                >
                  <Trash className="h-4 w-4" aria-hidden />
                  <span className="sr-only">Remove section {i + 1}</span>
                </button>
              </div>
            </div>
            <div className="mt-3 pl-8">
              <BodyEditor
                label={`Section ${i + 1} text`}
                value={s.body}
                onChange={(body) => setSection(i, { body })}
                placeholder="Text for this section."
              />
            </div>
          </li>
        ))}
      </ol>
      <button
        type="button"
        onClick={() => setPage((p) => ({ ...p, sections: [...p.sections, { heading: "", body: "" }] }))}
        className={buttonClass("quiet", "mt-8 text-ws-muted")}
      >
        <Plus className="h-4 w-4" aria-hidden /> Add a section
      </button>
      </fieldset>
    </form>
  )
}

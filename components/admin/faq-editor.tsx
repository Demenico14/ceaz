"use client"

import { useRef, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { saveFaqs, type ActionResult } from "@/app/admin/actions"
import { cn } from "@/lib/utils"
import { AutoGrow, propertyInput } from "./fields"
import { EditorBar, ResultBanner, useSaveShortcut, useUnsavedWarning } from "./result-banner"
import { WorkspaceHeader, buttonClass } from "./ui"
import { ArrowSquareOut, Plus, Trash } from "./icons"
import { confirmAction } from "./safety"

type Link = { label: string; href: string }
type Item = { id?: string; question: string; answer: string; links: Link[] }
export type FaqGroupDraft = { id?: string; title: string; items: Item[] }

/**
 * The whole FAQ page as one document: groups as headings, questions under
 * them. Edit in place, reorder, then save once.
 */
export function FaqEditor({ initial, isAdmin }: { initial: FaqGroupDraft[]; isAdmin: boolean }) {
  const router = useRouter()
  const [groups, setGroups] = useState(initial)
  const [saved, setSaved] = useState(initial)
  const [result, setResult] = useState<ActionResult | null>(null)
  const [pending, start] = useTransition()
  const banner = useRef<HTMLDivElement>(null)
  const dirty = JSON.stringify(groups) !== JSON.stringify(saved)
  useUnsavedWarning(dirty)

  const save = () =>
    start(async () => {
      const r = await saveFaqs(groups)
      setResult(r)
      if (r.ok) {
        setSaved(groups)
        // Fetch again so new questions get their ids (the page remounts this editor).
        router.refresh()
      }
      requestAnimationFrame(() => banner.current?.focus())
    })
  useSaveShortcut(() => !pending && dirty && save())

  const editGroup = (gi: number, patch: Partial<FaqGroupDraft>) =>
    setGroups((gs) => gs.map((g, i) => (i === gi ? { ...g, ...patch } : g)))
  const editItem = (gi: number, ii: number, patch: Partial<Item>) =>
    editGroup(gi, { items: groups[gi].items.map((it, j) => (j === ii ? { ...it, ...patch } : it)) })
  const moveIn = <T,>(list: T[], i: number, by: number) => {
    const next = [...list]
    const [x] = next.splice(i, 1)
    next.splice(i + by, 0, x)
    return next
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        save()
      }}
      noValidate
    >
      <EditorBar
        dirty={dirty}
        state={pending ? "Saving…" : dirty ? "Unsaved changes" : "All changes saved"}
        crumbs={<span className="text-ws-ink">FAQs</span>}
      >
        <a href="/faqs" target="_blank" rel="noopener noreferrer" className={buttonClass("quiet")}>
          <ArrowSquareOut className="h-4 w-4" aria-hidden /> View<span className="sr-only"> on the website (opens in a new tab)</span>
        </a>
        <button type="submit" disabled={pending || !dirty} className={buttonClass("primary")}>
          Save and publish
        </button>
      </EditorBar>

      <WorkspaceHeader
        title="FAQs"
        description={`Questions members ask, in groups. Answers are plain text; add links to pages that say more.${
          isAdmin ? "" : " Only admins can remove questions."
        }`}
      />
      <ResultBanner ref={banner} result={result} />

      <div className="space-y-14">
        {groups.map((g, gi) => (
          <section key={g.id ?? `new-${gi}`} aria-label={g.title || `Group ${gi + 1}`} className="group/g">
            <div className="flex items-start gap-2 border-b border-ws-line pb-2">
              <label htmlFor={`g-${gi}`} className="sr-only">
                Group {gi + 1} title
              </label>
              <AutoGrow
                id={`g-${gi}`}
                value={g.title}
                placeholder="Group title"
                onChange={(e) => editGroup(gi, { title: e.target.value.replace(/\n/g, " ") })}
                className="ws-doc-input text-2xl font-bold"
              />
              <Reorder
                label={`group ${gi + 1}`}
                first={gi === 0}
                last={gi === groups.length - 1}
                onMove={(by) => setGroups((gs) => moveIn(gs, gi, by))}
                onRemove={isAdmin ? () => setGroups((gs) => gs.filter((_, i) => i !== gi)) : undefined}
              />
            </div>

            <ol className="mt-2 divide-y divide-ws-line">
              {g.items.map((it, ii) => (
                <li key={it.id ?? `new-${ii}`} className="group/i py-4">
                  <div className="flex items-start gap-2">
                    <div className="min-w-0 flex-1 space-y-1">
                      <label htmlFor={`q-${gi}-${ii}`} className="sr-only">
                        Question
                      </label>
                      <AutoGrow
                        id={`q-${gi}-${ii}`}
                        value={it.question}
                        placeholder="Question"
                        onChange={(e) => editItem(gi, ii, { question: e.target.value.replace(/\n/g, " ") })}
                        className={cn(propertyInput, "resize-none text-base font-semibold")}
                      />
                      <label htmlFor={`a-${gi}-${ii}`} className="sr-only">
                        Answer
                      </label>
                      <AutoGrow
                        id={`a-${gi}-${ii}`}
                        value={it.answer}
                        placeholder="Answer"
                        onChange={(e) => editItem(gi, ii, { answer: e.target.value })}
                        className={cn(propertyInput, "resize-none leading-relaxed text-ws-ink/90")}
                      />
                      <Links links={it.links} onChange={(links) => editItem(gi, ii, { links })} idBase={`l-${gi}-${ii}`} />
                    </div>
                    <Reorder
                      label={`question ${ii + 1}`}
                      first={ii === 0}
                      last={ii === g.items.length - 1}
                      onMove={(by) => editGroup(gi, { items: moveIn(g.items, ii, by) })}
                      onRemove={isAdmin ? () => editGroup(gi, { items: g.items.filter((_, j) => j !== ii) }) : undefined}
                    />
                  </div>
                </li>
              ))}
            </ol>
            <button
              type="button"
              onClick={() => editGroup(gi, { items: [...g.items, { question: "", answer: "", links: [] }] })}
              className={buttonClass("quiet", "text-ws-muted")}
            >
              <Plus className="h-4 w-4" aria-hidden /> Add a question
            </button>
          </section>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setGroups((gs) => [...gs, { title: "", items: [{ question: "", answer: "", links: [] }] }])}
        className={buttonClass("outline", "mt-12")}
      >
        <Plus className="h-4 w-4" aria-hidden /> Add a group
      </button>
    </form>
  )
}

function Reorder({
  label,
  first,
  last,
  onMove,
  onRemove,
}: {
  label: string
  first: boolean
  last: boolean
  onMove: (by: number) => void
  onRemove?: () => void
}) {
  return (
    <div className="flex shrink-0 gap-0.5">
      <button type="button" disabled={first} onClick={() => onMove(-1)} className={buttonClass("quiet", "px-2 text-ws-muted")}>
        Up<span className="sr-only"> ({label})</span>
      </button>
      <button type="button" disabled={last} onClick={() => onMove(1)} className={buttonClass("quiet", "px-2 text-ws-muted")}>
        Down<span className="sr-only"> ({label})</span>
      </button>
      {onRemove && (
        <button
          type="button"
          onClick={async () => {
            if (await confirmAction({ title: `Remove ${label}?`, body: "It's removed from the FAQ page when you save.", action: "Remove" })) onRemove()
          }}
          className={buttonClass("danger", "px-2")}
        >
          <Trash className="h-4 w-4" aria-hidden />
          <span className="sr-only">Remove {label}</span>
        </button>
      )}
    </div>
  )
}

function Links({ links, onChange, idBase }: { links: Link[]; onChange: (l: Link[]) => void; idBase: string }) {
  return (
    <div className="pl-2">
      {links.map((l, i) => (
        <div key={i} className="mt-1 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-ws-muted">Link</span>
          <label className="sr-only" htmlFor={`${idBase}-${i}-label`}>
            Link text
          </label>
          <input
            id={`${idBase}-${i}-label`}
            value={l.label}
            placeholder="Link text"
            onChange={(e) => onChange(links.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))}
            className={cn(propertyInput, "w-48 text-sm")}
          />
          <label className="sr-only" htmlFor={`${idBase}-${i}-href`}>
            Page address
          </label>
          <input
            id={`${idBase}-${i}-href`}
            value={l.href}
            placeholder="/labour-desk/wages"
            onChange={(e) => onChange(links.map((x, j) => (j === i ? { ...x, href: e.target.value } : x)))}
            className={cn(propertyInput, "w-56 text-sm")}
          />
          <button type="button" onClick={() => onChange(links.filter((_, j) => j !== i))} className={buttonClass("quiet", "px-2 text-ws-muted")}>
            <Trash className="h-4 w-4" aria-hidden />
            <span className="sr-only">Remove link</span>
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...links, { label: "", href: "" }])}
        className="mt-1 inline-flex min-h-8 pointer-coarse:min-h-11 items-center gap-1 rounded-md px-1 text-[13px] text-ws-muted hover:bg-ws-hover hover:text-ws-ink"
      >
        <Plus className="h-3.5 w-3.5" aria-hidden /> Add a link
      </button>
    </div>
  )
}

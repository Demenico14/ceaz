"use client"

import { useRef, useState, useTransition } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { deleteLeader, saveLeader, saveQuote, type ActionResult } from "@/app/admin/actions"
import { cn } from "@/lib/utils"
import { AutoGrow, PropertyControl, propertyInput } from "./fields"
import { EditorBar, ResultBanner, useSaveShortcut, useUnsavedWarning } from "./result-banner"
import { buttonClass } from "./ui"
import { CaretRight, Trash } from "./icons"

type Leader = {
  section: string
  name: string
  role: string
  organisation: string
  bio: string[]
  photo_url: string
  approval_note: string
  position: number
}

/** One person on the Leadership page, as a short profile document. */
export function LeaderEditor({
  id,
  initial,
  canDelete,
  sections,
}: {
  id: string | null
  initial: Leader
  canDelete: boolean
  /** Leadership page sections, in page order. */
  sections: { key: string; title: string }[]
}) {
  const router = useRouter()
  const [p, setP] = useState(initial)
  const [saved, setSaved] = useState(initial)
  const [result, setResult] = useState<ActionResult | null>(null)
  const [pending, start] = useTransition()
  const [confirm, setConfirm] = useState(false)
  const banner = useRef<HTMLDivElement>(null)
  const dirty = JSON.stringify(p) !== JSON.stringify(saved)
  useUnsavedWarning(dirty)
  const errors = result && !result.ok ? (result.fields ?? {}) : {}

  const save = () =>
    start(async () => {
      const r = await saveLeader(id, p)
      setResult(r)
      if (r.ok) {
        setSaved(p)
        if (!id && r.id) router.replace(`/admin/leadership/${r.id}`)
      }
      requestAnimationFrame(() => banner.current?.focus())
    })
  useSaveShortcut(() => !pending && save())

  const row = "grid gap-x-3 sm:grid-cols-[168px_minmax(0,1fr)]"
  const dt = "pt-2 text-[14px] text-ws-muted"

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        save()
      }}
      noValidate
    >
      <h1 className="sr-only">{id ? `Edit ${p.name || "person"}` : "Add a person"}</h1>
      <EditorBar
        dirty={dirty}
        state={pending ? "Saving…" : dirty ? "Unsaved changes" : id ? "All changes saved" : "Not saved yet"}
        crumbs={
          <>
            <Link href="/admin/leadership" className="rounded px-1 hover:bg-ws-hover hover:text-ws-ink">
              Leadership
            </Link>
            <CaretRight className="h-3.5 w-3.5" aria-hidden />
            <span className="truncate text-ws-ink" aria-current="page">
              {p.name || "New person"}
            </span>
          </>
        }
      >
        <button type="submit" disabled={pending || (!dirty && Boolean(id))} className={buttonClass("primary")}>
          Save and publish
        </button>
      </EditorBar>
      <ResultBanner ref={banner} result={result} />

      <div className="flex items-start gap-5">
        {p.photo_url ? (
          <Image src={p.photo_url} alt="" width={88} height={88} className="h-[88px] w-[88px] shrink-0 rounded-full object-cover" />
        ) : (
          <span aria-hidden className="grid h-[88px] w-[88px] shrink-0 place-items-center rounded-full bg-ws-side text-2xl font-semibold text-ws-faint">
            {p.name && !p.name.startsWith("[") ? p.name.split(" ").map((w) => w[0]).slice(0, 2).join("") : "?"}
          </span>
        )}
        <div className="min-w-0 flex-1 pt-2">
          <label htmlFor="leader-name" className="sr-only">
            Name
          </label>
          <AutoGrow
            id="leader-name"
            value={p.name}
            placeholder="Full name"
            aria-invalid={Boolean(errors.name) || undefined}
            onChange={(e) => setP({ ...p, name: e.target.value.replace(/\n/g, " ") })}
            className="ws-doc-input text-[2rem] font-bold leading-tight"
          />
          {errors.name && <p className="mt-1 text-sm text-ws-danger">{errors.name}</p>}
        </div>
      </div>

      <dl className="mt-6 space-y-0.5 border-b border-ws-line pb-6">
        <div className={row}>
          <dt className={dt}>
            <label htmlFor="leader-section">Group</label>
          </dt>
          <dd>
            <select
              id="leader-section"
              value={p.section}
              onChange={(e) => setP({ ...p, section: e.target.value })}
              className={cn(propertyInput, "cursor-pointer")}
            >
              {sections.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.title}
                </option>
              ))}
            </select>
          </dd>
        </div>
        {(
          [
            ["role", "Role", "e.g. Vice-President"],
            ["organisation", "Organisation", "e.g. HR Executive, Tsebo Zimbabwe"],
          ] as const
        ).map(([k, label, ph]) => (
          <div key={k} className={row}>
            <dt className={dt}>
              <label htmlFor={`leader-${k}`}>{label}</label>
            </dt>
            <dd>
              <input
                id={`leader-${k}`}
                value={p[k]}
                placeholder={ph}
                aria-invalid={Boolean(errors[k]) || undefined}
                onChange={(e) => setP({ ...p, [k]: e.target.value })}
                className={propertyInput}
              />
              {errors[k] && <p className="px-2 text-sm text-ws-danger">{errors[k]}</p>}
            </dd>
          </div>
        ))}
        <div className={row}>
          <dt className={dt}>
            <label htmlFor="leader-photo">Photo</label>
          </dt>
          <dd>
            <PropertyControl
              id="leader-photo"
              field={{ name: "photo_url", label: "Photo", kind: "file", bucket: "images", accept: "image/jpeg,image/png,image/webp" }}
              value={p.photo_url}
              onChange={(v) => setP({ ...p, photo_url: String(v) })}
              invalid={false}
              describedBy="leader-photo-hint"
            />
            <p id="leader-photo-hint" className="px-2 pb-1 text-[13px] text-ws-muted">
              Head and shoulders, at least 800 px wide. Only with the person&rsquo;s agreement.
            </p>
          </dd>
        </div>
        <div className={row}>
          <dt className={dt}>
            <label htmlFor="leader-note">Approval note</label>
          </dt>
          <dd>
            <AutoGrow
              id="leader-note"
              value={p.approval_note}
              placeholder="Empty"
              aria-describedby="leader-note-hint"
              onChange={(e) => setP({ ...p, approval_note: e.target.value })}
              className={cn(propertyInput, "resize-none")}
            />
            <p id="leader-note-hint" className="px-2 pb-1 text-[13px] text-ws-muted">
              Shown on the page until CEAZ approves the entry. Clear it once approved.
            </p>
          </dd>
        </div>
      </dl>

      <label htmlFor="leader-bio" className="mt-8 block text-sm font-medium text-ws-muted">
        Bio
      </label>
      <AutoGrow
        id="leader-bio"
        value={p.bio.join("\n\n")}
        placeholder="A short bio. Leave a blank line between paragraphs."
        onChange={(e) => setP({ ...p, bio: e.target.value.split(/\n\s*\n/) })}
        className="ws-doc-input mt-2 min-h-32 text-base leading-[1.7]"
      />

      {id && canDelete && (
        <footer className="mt-16 flex flex-wrap items-center justify-end gap-2 border-t border-ws-line pt-6 text-sm">
          {confirm ? (
            <>
              <span>Remove {p.name || "this person"} from the website? This can&rsquo;t be undone.</span>
              <button
                type="button"
                onClick={() =>
                  start(async () => {
                    const r = await deleteLeader(id)
                    if (r.ok) router.replace("/admin/leadership")
                    else setResult(r)
                  })
                }
                className={buttonClass("primary", "bg-ws-danger hover:bg-ws-danger-hover")}
              >
                Remove
              </button>
              <button type="button" autoFocus onClick={() => setConfirm(false)} className={buttonClass("quiet")}>
                Keep
              </button>
            </>
          ) : (
            <button type="button" onClick={() => setConfirm(true)} className={buttonClass("danger")}>
              <Trash className="h-4 w-4" aria-hidden /> Remove person
            </button>
          )}
        </footer>
      )}
    </form>
  )
}

/** The President's quote on the About page, edited in place on the Leadership list. */
export function QuoteEditor({ initial, canEdit }: { initial: { text: string; attribution: string }; canEdit: boolean }) {
  const [q, setQ] = useState(initial)
  const [saved, setSaved] = useState(initial)
  const [result, setResult] = useState<ActionResult | null>(null)
  const [pending, start] = useTransition()
  const dirty = JSON.stringify(q) !== JSON.stringify(saved)
  return (
    <section aria-labelledby="quote-title" className="mt-4 rounded-lg bg-ws-side p-5">
      <h2 id="quote-title" className="text-lg font-semibold">
        President&rsquo;s quote
      </h2>
      <p className="mt-1 text-sm text-ws-muted">
        Shown on the Leadership and About pages. Only wording CEAZ has approved.{!canEdit && " Only admins can change it."}
      </p>
      <fieldset disabled={!canEdit} className="m-0 min-w-0 border-0 p-0">
      <label htmlFor="quote-text" className="sr-only">
        Quote
      </label>
      <AutoGrow
        id="quote-text"
        value={q.text}
        onChange={(e) => setQ({ ...q, text: e.target.value })}
        className={cn(propertyInput, "mt-3 resize-none bg-ws-page text-base italic")}
      />
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <label htmlFor="quote-by" className="text-sm text-ws-muted">
          By
        </label>
        <input id="quote-by" value={q.attribution} onChange={(e) => setQ({ ...q, attribution: e.target.value })} className={cn(propertyInput, "w-72 bg-ws-page")} />
        {canEdit && (
        <button
          type="button"
          disabled={!dirty || pending}
          onClick={() =>
            start(async () => {
              const r = await saveQuote(q)
              setResult(r)
              if (r.ok) setSaved(q)
            })
          }
          className={buttonClass("primary", "ml-auto")}
        >
          Save quote
        </button>
        )}
      </div>
      </fieldset>
      {result && (
        <p role={result.ok ? "status" : "alert"} className={cn("mt-2 text-sm", result.ok ? "text-ws-live-ink" : "text-ws-danger")}>
          {result.ok ? result.message : result.error}
        </p>
      )}
    </section>
  )
}

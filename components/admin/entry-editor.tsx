"use client"

import { useEffect, useId, useRef, useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { deleteEntry, requestPublish, saveEntry, type ActionResult } from "@/app/admin/actions"
import { collections, type Collection } from "@/lib/admin/collections"
import { slugify } from "@/lib/admin/validation"
import { AutoGrow, BodyEditor, PropertyControl } from "./fields"
import { Callout, StatusPill, buttonClass, shortDate } from "./ui"
import { EditorBar, ResultBanner } from "./result-banner"
import { ArrowSquareOut, CaretRight, CircleNotch, Lock, PaperPlaneTilt, Trash } from "./icons"
import { confirmAction } from "./safety"
import { NewsEmailControl } from "./news-email-prompt"

type Value = string | boolean | string[]
type Values = Record<string, Value>

function toValues(c: Collection, row: Record<string, unknown> | null): Values {
  const v: Values = { title: String(row?.title ?? ""), slug: String(row?.slug ?? "") }
  for (const f of c.fields) {
    const raw = row?.[f.name]
    if (f.kind === "boolean") v[f.name] = raw === true
    else if (f.kind === "list") v[f.name] = Array.isArray(raw) ? (raw as string[]) : []
    else v[f.name] = raw === null || raw === undefined ? "" : String(raw)
  }
  if (c.bodyField) v[c.bodyField.name] = String(row?.[c.bodyField.name] ?? "")
  if (!row) {
    const today = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Harare" })
    if (c.key === "news") v.date = today
    if (c.key === "documents") {
      v.year = String(new Date().getFullYear())
      v.sort_date = today
    }
  }
  return v
}

/**
 * One entry as a document: big title, a block of properties, then the body.
 * Admins save, publish and unpublish. Editors save drafts and "Ask to
 * publish"; a live entry opens read-only for them. Asks before leaving with
 * unsaved changes; Ctrl/⌘+S saves.
 */
export function EntryEditor({
  collectionKey,
  initial,
  editedBy,
  isAdmin,
  requestedBy,
}: {
  collectionKey: Collection["key"]
  initial: Record<string, unknown> | null
  editedBy: string | null
  isAdmin: boolean
  /** Who asked for this draft to be published, if anyone. */
  requestedBy: string | null
}) {
  const canDelete = isAdmin
  const c = collections[collectionKey]
  const router = useRouter()
  const formId = useId()
  const [values, setValues] = useState<Values>(() => toValues(c, initial))
  const [saved, setSaved] = useState<Values>(() => toValues(c, initial))
  const [status, setStatus] = useState(String(initial?.status ?? "draft"))
  const [slugTouched, setSlugTouched] = useState(Boolean(initial))
  const [editSlug, setEditSlug] = useState(false)
  const [result, setResult] = useState<ActionResult | null>(null)
  const [pending, start] = useTransition()
  // News: bumps after each publish, so the "Email this story to subscribers?" question opens.
  // A brand-new story published in one go arrives here with ?email=ask.
  const [askEmail, setAskEmail] = useState(() =>
    typeof window !== "undefined" && new URLSearchParams(window.location.search).get("email") === "ask" ? 1 : 0,
  )
  useEffect(() => {
    if (!askEmail) return
    const url = new URL(window.location.href)
    if (url.searchParams.has("email")) {
      url.searchParams.delete("email")
      window.history.replaceState(window.history.state, "", url)
    }
  }, [askEmail])
  const summaryRef = useRef<HTMLDivElement>(null)

  const id = (initial?.id as string | undefined) ?? null
  const dirty = JSON.stringify(values) !== JSON.stringify(saved)
  const errors = result && !result.ok ? (result.fields ?? {}) : {}
  const isLive = status === "published"
  const [requested, setRequested] = useState(Boolean(initial?.review_requested_at))
  const requestedAt = initial?.review_requested_at ? String(initial.review_requested_at) : null
  // Editors can't change what's live: the page opens read-only for them.
  const locked = !isAdmin && isLive

  // Ask before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [dirty])

  function set(name: string, v: Value) {
    setValues((prev) => {
      const next = { ...prev, [name]: v }
      if (name === "title" && !slugTouched) next.slug = slugify(String(v))
      return next
    })
  }

  function run(intent: "save" | "publish" | "unpublish") {
    start(async () => {
      const r = await saveEntry(c.key, id, values, intent)
      setResult(r)
      if (r.ok) {
        const next = { ...values, slug: r.slug ?? values.slug }
        setValues(next)
        setSaved(next)
        if (intent !== "save") setStatus(intent === "publish" ? "published" : "draft")
        if (intent === "publish" && c.key === "news" && id) setAskEmail((n) => n + 1)
        if (!id && r.id) router.replace(`/admin/${c.key}/${r.id}${intent === "publish" && c.key === "news" ? "?email=ask" : ""}`)
        else router.refresh()
      } else {
        // Take the reader to the problem.
        requestAnimationFrame(() => {
          const first = r.fields && Object.keys(r.fields)[0]
          const el = first ? document.getElementById(`${formId}-${first}`) : null
          ;(el ?? summaryRef.current)?.focus()
        })
      }
    })
  }

  /** Editors: save any changes, then ask an admin to publish. */
  function askToPublish() {
    start(async () => {
      let entryId = id
      if (dirty || !entryId) {
        const r = await saveEntry(c.key, id, values, "save")
        if (!r.ok) return setResult(r)
        const next = { ...values, slug: r.slug ?? values.slug }
        setValues(next)
        setSaved(next)
        entryId = r.id ?? entryId
      }
      if (!entryId) return
      const r = await requestPublish(c.key, entryId)
      setResult(r)
      if (r.ok) {
        setRequested(true)
        if (!id) router.replace(`/admin/${c.key}/${entryId}`)
        else router.refresh()
      }
    })
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault()
        if (!pending && !locked) run("save")
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  })

  const fieldId = (name: string) => `${formId}-${name}`
  const errorId = (name: string) => (errors[name] ? `${formId}-${name}-error` : undefined)
  const saveState = locked ? "Read only" : pending ? "Saving…" : dirty ? "Unsaved changes" : id ? "All changes saved" : "Not saved yet"

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        run("save")
      }}
      noValidate
    >
      <h1 className="sr-only">{id ? `Edit ${c.singular}: ${values.title || "Untitled"}` : `New ${c.singular}`}</h1>
      {/* Top bar: where you are, status, and what you can do. */}
      <EditorBar
        dirty={dirty}
        state={saveState}
        crumbs={
          <>
            <Link href={`/admin/${c.key}`} className="rounded px-1 hover:bg-ws-hover hover:text-ws-ink">
              {c.label}
            </Link>
            <CaretRight className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span className="truncate text-ws-ink" aria-current="page">
              {values.title || `New ${c.singular}`}
            </span>
            <StatusPill status={isLive ? "published" : requested ? "review" : "draft"} className="ml-2" />
          </>
        }
      >
        {isLive && values.slug && (
          <a href={c.publicPath(String(values.slug))} target="_blank" rel="noopener noreferrer" className={buttonClass("quiet")}>
            <ArrowSquareOut className="h-4 w-4" aria-hidden /> View<span className="sr-only"> on the website (opens in a new tab)</span>
          </a>
        )}
        {isAdmin && c.key === "news" && id && <NewsEmailControl newsId={id} live={isLive} askSignal={askEmail} onResult={setResult} />}
        {isAdmin && isLive && (
          <button type="button" disabled={pending} onClick={() => run("unpublish")} className={buttonClass("quiet")}>
            Unpublish
          </button>
        )}
        {!locked && (
          <button type="submit" disabled={pending || (!dirty && Boolean(id))} className={buttonClass("outline")}>
            {isLive ? "Save changes" : "Save draft"}
          </button>
        )}
        {isAdmin && !isLive && (
          <button type="button" disabled={pending} onClick={() => run("publish")} className={buttonClass("primary")}>
            {pending && <CircleNotch className="h-4 w-4 animate-spin" aria-hidden />} Publish
          </button>
        )}
        {!isAdmin && !isLive && (
          <button type="button" disabled={pending || (requested && !dirty)} onClick={askToPublish} className={buttonClass("primary")}>
            {pending ? <CircleNotch className="h-4 w-4 animate-spin" aria-hidden /> : <PaperPlaneTilt className="h-4 w-4" aria-hidden />}
            {requested && !dirty ? "Sent to admins" : "Ask to publish"}
          </button>
        )}
      </EditorBar>

      <ResultBanner ref={summaryRef} result={result} />

      {locked && (
        <Callout icon={Lock} className="mb-8">
          <strong className="font-semibold">This is live on the website.</strong> Only admins can change or unpublish published
          entries. If something needs correcting, ask an admin.
        </Callout>
      )}
      {!isLive && requested && (
        <Callout icon={PaperPlaneTilt} tone="wait" className="mb-8">
          {isAdmin ? (
            <>
              <strong className="font-semibold">{requestedBy ?? "An editor"} asked for this to be published</strong>
              {requestedAt ? ` ${shortDate(requestedAt, { relative: true })}` : ""}. Check it, then press Publish.
            </>
          ) : (
            <>
              <strong className="font-semibold">Waiting for an admin to publish.</strong> You can keep editing; they&rsquo;ll see your
              latest saved version.
            </>
          )}
        </Callout>
      )}

      <fieldset disabled={locked} className="m-0 min-w-0 border-0 p-0">

      {/* Title */}
      <label htmlFor={fieldId("title")} className="sr-only">
        Title
      </label>
      <AutoGrow
        id={fieldId("title")}
        value={String(values.title)}
        onChange={(e) => set("title", e.target.value.replace(/\n/g, " "))}
        onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
        placeholder="Untitled"
        aria-invalid={Boolean(errors.title) || undefined}
        aria-describedby={errorId("title")}
        className="ws-doc-input text-[2.25rem] font-bold leading-[1.15] tracking-[-0.015em] sm:text-[2.5rem]"
      />
      {errors.title && (
        <p id={errorId("title")} className="mt-1 text-sm text-ws-danger">
          {errors.title}
        </p>
      )}

      {/* Web address: made from the title, so it stays out of the way unless someone wants to change it. */}
      {editSlug || errors.slug ? (
        <div className="mt-2">
          <div className="flex min-w-0 flex-wrap items-center gap-x-1 text-[15px]">
            <label htmlFor={fieldId("slug")} className="text-ws-muted">
              Web address: {c.publicPath("").replace(/\/$/, "/")}
            </label>
            <input
              id={fieldId("slug")}
              value={String(values.slug)}
              autoFocus={editSlug}
              onChange={(e) => {
                setSlugTouched(true)
                set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))
              }}
              aria-invalid={Boolean(errors.slug) || undefined}
              aria-describedby={errorId("slug") ?? `${fieldId("slug")}-hint`}
              className="min-h-9 min-w-0 flex-1 basis-48 rounded-md border border-ws-line bg-ws-page px-2 py-1.5 text-[15px] focus:shadow-[0_0_0_3px_rgb(95_4_3/0.12)] focus:outline-none"
            />
          </div>
          {errors.slug ? (
            <p id={errorId("slug")} className="mt-1 text-sm text-ws-danger">
              {errors.slug}
            </p>
          ) : (
            <p id={`${fieldId("slug")}-hint`} className="mt-1 text-[13px] text-ws-muted">
              {isLive
                ? "Changing it breaks links people have already shared."
                : "Made from the title. Lowercase letters, numbers and hyphens only."}
            </p>
          )}
        </div>
      ) : (
        <p className="mt-2 flex min-w-0 flex-wrap items-center gap-x-2 text-[13px] text-ws-muted">
          <span className="min-w-0 truncate">
            Web address: {c.publicPath(String(values.slug) || "…")}
          </span>
          <button
            type="button"
            onClick={() => setEditSlug(true)}
            className="inline-flex min-h-8 pointer-coarse:min-h-11 items-center rounded px-1.5 font-medium text-ws-muted underline underline-offset-2 hover:bg-ws-hover hover:text-ws-ink"
          >
            Change<span className="sr-only"> the web address</span>
          </button>
        </p>
      )}

      {/* Properties */}
      <dl className="mt-6 space-y-0.5 border-b border-ws-line pb-6">
        {c.fields.map((f) => (
          <Property
            key={f.name}
            label={f.label}
            required={f.required}
            htmlFor={f.kind === "boolean" ? undefined : fieldId(f.name)}
            labelId={`${fieldId(f.name)}-label`}
            error={errors[f.name]}
            errorId={errorId(f.name)}
            hint={f.hint}
            hintId={`${fieldId(f.name)}-hint`}
          >
            <PropertyControl
              field={f}
              id={fieldId(f.name)}
              value={values[f.name]}
              onChange={(v) => set(f.name, v)}
              invalid={Boolean(errors[f.name])}
              describedBy={
                [f.kind === "boolean" ? `${fieldId(f.name)}-label` : "", errorId(f.name), f.hint ? `${fieldId(f.name)}-hint` : ""]
                  .filter(Boolean)
                  .join(" ") || undefined
              }
            />
          </Property>
        ))}
      </dl>

      {c.bodyField && (
        <div className="mt-8">
          <BodyEditor
            label={c.key === "news" ? "Story" : "Details"}
            media={c.key === "news" || c.key === "events"}
            value={String(values[c.bodyField.name])}
            onChange={(v) => set(c.bodyField!.name, v)}
            placeholder={c.bodyField.placeholder}
            invalid={Boolean(errors[c.bodyField.name])}
            error={errors[c.bodyField.name]}
          />
        </div>
      )}

      </fieldset>

      <footer className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-ws-line pt-6 text-[13px] text-ws-muted">
        <p>
          {initial?.updated_at
            ? `Last edited ${shortDate(String(initial.updated_at))}${editedBy ? ` by ${editedBy}` : ""}.`
            : isAdmin
              ? "A new draft. Nothing shows on the website until you publish it."
              : "A new draft. Nothing shows on the website until an admin publishes it."}
        </p>
        {id && canDelete && (
          <button
            type="button"
            disabled={pending}
            onClick={async () => {
              const ok = await confirmAction({
                title: `Delete "${values.title || `this ${c.singular}`}"?`,
                body: isLive ? "It's taken off the website and deleted for good. This can't be undone." : "This can't be undone.",
                action: `Delete ${c.singular}`,
              })
              if (!ok) return
              start(async () => {
                const r = await deleteEntry(c.key, id)
                if (r.ok) router.replace(`/admin/${c.key}?deleted=1`)
                else setResult(r)
              })
            }}
            className={buttonClass("danger")}
          >
            <Trash className="h-4 w-4" aria-hidden /> Delete {c.singular}
          </button>
        )}
      </footer>
    </form>
  )
}

/** A property row: quiet label on the left, the value on the right. */
function Property({
  label,
  htmlFor,
  labelId,
  required,
  error,
  errorId,
  hint,
  hintId,
  children,
}: {
  label: string
  htmlFor?: string
  labelId?: string
  required?: boolean
  error?: string
  errorId?: string
  hint?: string
  hintId?: string
  children: React.ReactNode
}) {
  return (
    <div className="grid gap-x-3 sm:grid-cols-[168px_minmax(0,1fr)]">
      <dt className="pt-2 text-[14px] text-ws-muted">
        {htmlFor ? (
          <label htmlFor={htmlFor} id={labelId}>
            {label}
            {required && <span className="sr-only"> (required)</span>}
          </label>
        ) : (
          <span id={labelId}>{label}</span>
        )}
      </dt>
      <dd className="min-w-0">
        {children}
        {error && (
          <p id={errorId} className="px-2 pb-1 text-sm text-ws-danger">
            {error}
          </p>
        )}
        {hint && !error && (
          <p id={hintId} className="px-2 pb-1 text-[13px] text-ws-muted">
            {hint}
          </p>
        )}
      </dd>
    </div>
  )
}

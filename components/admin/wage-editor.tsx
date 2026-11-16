"use client"

import { useRef, useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { deleteSchedule, saveSchedule, type ActionResult } from "@/app/admin/actions"
import { slugify } from "@/lib/admin/validation"
import { cn } from "@/lib/utils"
import { AutoGrow, propertyInput } from "./fields"
import { EditorBar, ResultBanner, useSaveShortcut, useUnsavedWarning } from "./result-banner"
import { StatusPill, buttonClass } from "./ui"
import { CaretRight, Plus, Trash, Warning } from "./icons"
import { confirmAction, withReauth } from "./safety"

type Rates = { "1A": string; "1": string; "2": string }
export type ScheduleDraft = {
  code: string
  title: string
  status: "draft" | "current" | "superseded"
  effective_from: string
  effective_to: string
  source_instrument: string
  source_document_slug: string
  currency: "USD" | "ZiG"
  payment_note: string
  rows: { grade: string; examples: string; rates: Rates }[]
  allowances: { name: string; amount: string; unit: string; note: string }[]
  notes: string[]
  verified_by: string
}

const classes = ["1A", "1", "2"] as const

/**
 * A wage schedule as a document with a table in it: grades down the side,
 * the three establishment classes across. Figures are typed exactly as in
 * the signed source; a named checker is required before it can go live.
 */
export function WageEditor({
  id,
  initial,
  isAdmin,
  documents,
}: {
  id: string | null
  initial: ScheduleDraft
  isAdmin: boolean
  documents: { value: string; label: string }[]
}) {
  const router = useRouter()
  const [s, setS] = useState(initial)
  const [saved, setSaved] = useState(initial)
  const [codeTouched, setCodeTouched] = useState(Boolean(id))
  const [result, setResult] = useState<ActionResult | null>(null)
  const [pending, start] = useTransition()
  const [confirm, setConfirm] = useState<"current" | "delete" | null>(null)
  const banner = useRef<HTMLDivElement>(null)
  const dirty = JSON.stringify(s) !== JSON.stringify(saved)
  useUnsavedWarning(dirty)
  const errors = result && !result.ok ? (result.fields ?? {}) : {}
  const live = s.status === "current"
  const editorLocked = !isAdmin && s.status !== "draft"

  const payload = () => ({
    ...s,
    rows: s.rows.map((r) => ({ ...r, rates: { "1A": r.rates["1A"], "1": r.rates["1"], "2": r.rates["2"] } })),
    allowances: s.allowances.map((a) => ({ ...a, amount: a.amount })),
  })

  const run = async (intent: "save" | "make-current" | "archive" | "back-to-draft") => {
    if (
      intent === "make-current" &&
      !(await confirmAction({
        title: "Make this schedule current?",
        body: "It goes live on the Wages page straight away and the schedule now in force moves to the archive.",
        action: "Make current",
        danger: false,
      }))
    )
      return
    start(async () => {
      const r = await withReauth(() => saveSchedule(id, payload(), intent))
      setResult(r)
      setConfirm(null)
      if (r.ok) {
        const status = intent === "make-current" ? "current" : intent === "archive" ? "superseded" : intent === "back-to-draft" ? "draft" : s.status
        const next = { ...s, status } as ScheduleDraft
        setS(next)
        setSaved(next)
        if (!id && r.id) router.replace(`/admin/wages/${r.id}`)
        else router.refresh()
      }
      requestAnimationFrame(() => banner.current?.focus())
    })
  }
  useSaveShortcut(() => !pending && !editorLocked && run("save"))

  const set = <K extends keyof ScheduleDraft>(k: K, v: ScheduleDraft[K]) =>
    setS((prev) => {
      const next = { ...prev, [k]: v }
      if (k === "title" && !codeTouched) next.code = slugify(String(v))
      return next
    })
  const setRow = (i: number, patch: Partial<ScheduleDraft["rows"][number]>) =>
    set("rows", s.rows.map((r, j) => (j === i ? { ...r, ...patch } : r)))
  const setAllowance = (i: number, patch: Partial<ScheduleDraft["allowances"][number]>) =>
    set("allowances", s.allowances.map((a, j) => (j === i ? { ...a, ...patch } : a)))

  const row = "grid gap-x-3 sm:grid-cols-[168px_minmax(0,1fr)]"
  const dt = "pt-2 text-[14px] text-ws-muted"
  const cell = "h-10 w-full rounded-md bg-transparent px-2 text-right text-[15px] tabular-nums hover:bg-ws-hover focus:bg-ws-page focus:shadow-[inset_0_0_0_1px_var(--color-ws-line),0_0_0_3px_rgb(95_4_3/0.12)] disabled:hover:bg-transparent"

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        run("save")
      }}
      noValidate
    >
      <h1 className="sr-only">{id ? `Edit wage schedule: ${s.title || "Untitled"}` : "New wage schedule"}</h1>
      <EditorBar
        dirty={dirty}
        state={pending ? "Saving…" : dirty ? "Unsaved changes" : id ? "All changes saved" : "Not saved yet"}
        crumbs={
          <>
            <Link href="/admin/wages" className="rounded px-1 hover:bg-ws-hover hover:text-ws-ink">
              Wages
            </Link>
            <CaretRight className="h-3.5 w-3.5" aria-hidden />
            <span className="truncate text-ws-ink" aria-current="page">
              {s.title || "New schedule"}
            </span>
            <StatusPill status={s.status === "draft" && !s.verified_by ? "check" : s.status} className="ml-2" />
          </>
        }
      >
        {isAdmin && live && (
          <button type="button" disabled={pending} onClick={() => run("archive")} className={buttonClass("quiet")}>
            Move to archive
          </button>
        )}
        {isAdmin && s.status === "superseded" && (
          <button type="button" disabled={pending} onClick={() => run("back-to-draft")} className={buttonClass("quiet")}>
            Back to draft
          </button>
        )}
        {!editorLocked && (
          <button type="submit" disabled={pending || (!dirty && Boolean(id))} className={buttonClass(isAdmin && !live ? "outline" : "primary")}>
            {live ? "Save changes" : "Save draft"}
          </button>
        )}
        {isAdmin && !live && (
          <button type="button" disabled={pending} onClick={() => setConfirm("current")} className={buttonClass("primary")}>
            Make current
          </button>
        )}
      </EditorBar>

      {confirm === "current" && (
        <div role="alertdialog" aria-labelledby="mc-title" aria-describedby="mc-body" className="mb-8 rounded-lg border border-ws-line bg-ws-side p-5">
          <p id="mc-title" className="font-semibold">
            Put this schedule live?
          </p>
          <p id="mc-body" className="mt-1 text-sm text-ws-muted">
            It replaces the current schedule on the wages page and the home page banner. The one it replaces moves to the archive.
            Only continue if {s.verified_by ? <strong className="text-ws-ink">{s.verified_by}</strong> : "a named person"} has checked
            every figure against the signed source.
          </p>
          <div className="mt-4 flex gap-2">
            <button type="button" disabled={pending} onClick={() => run("make-current")} className={buttonClass("primary")}>
              Yes, make it current
            </button>
            <button type="button" autoFocus onClick={() => setConfirm(null)} className={buttonClass("quiet")}>
              Not yet
            </button>
          </div>
        </div>
      )}

      <ResultBanner ref={banner} result={result} />
      {editorLocked && (
        <p className="mb-8 flex items-start gap-2 rounded-md bg-ws-check px-3.5 py-2.5 text-sm text-ws-check-ink">
          <Warning className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          This schedule is {live ? "live" : "archived"}. Only admins can change it. To propose changes, start a new draft.
        </p>
      )}

      <fieldset disabled={editorLocked} className="min-w-0">
        <legend className="sr-only">Wage schedule</legend>
        <label htmlFor="w-title" className="sr-only">
          Title
        </label>
        <AutoGrow
          id="w-title"
          value={s.title}
          placeholder="e.g. Minimum wages from 1 July 2026"
          aria-invalid={Boolean(errors.title) || undefined}
          onChange={(e) => set("title", e.target.value.replace(/\n/g, " "))}
          className="ws-doc-input text-[2.25rem] font-bold leading-[1.15] tracking-[-0.015em]"
        />
        {errors.title && <p className="mt-1 text-sm text-ws-danger">{errors.title}</p>}

        <dl className="mt-6 space-y-0.5 border-b border-ws-line pb-6">
          {(
            [
              ["effective_from", "In force from", "date", ""],
              ["effective_to", "In force until", "date", ""],
              ["source_instrument", "Source", "text", "e.g. NEC Circular NEC02/2025, or S.I. 51 of 2023"],
              ["payment_note", "Payment note", "text", "e.g. Payable in local currency at the interbank rate"],
            ] as const
          ).map(([k, label, type, ph]) => (
            <div key={k} className={row}>
              <dt className={dt}>
                <label htmlFor={`w-${k}`}>{label}</label>
              </dt>
              <dd>
                <input
                  id={`w-${k}`}
                  type={type}
                  value={s[k]}
                  placeholder={ph || "Empty"}
                  aria-invalid={Boolean(errors[k]) || undefined}
                  onChange={(e) => set(k, e.target.value)}
                  className={propertyInput}
                />
                {errors[k] && <p className="px-2 text-sm text-ws-danger">{errors[k]}</p>}
              </dd>
            </div>
          ))}
          <div className={row}>
            <dt className={dt}>
              <label htmlFor="w-doc">CBA library document</label>
            </dt>
            <dd>
              <select id="w-doc" value={s.source_document_slug} onChange={(e) => set("source_document_slug", e.target.value)} className={cn(propertyInput, "cursor-pointer")}>
                <option value="">None</option>
                {documents.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
            </dd>
          </div>
          <div className={row}>
            <dt className={dt}>
              <label htmlFor="w-currency">Currency</label>
            </dt>
            <dd>
              <select id="w-currency" value={s.currency} onChange={(e) => set("currency", e.target.value as "USD" | "ZiG")} className={cn(propertyInput, "cursor-pointer")}>
                <option value="USD">US dollars (USD)</option>
                <option value="ZiG">Zimbabwe Gold (ZiG)</option>
              </select>
            </dd>
          </div>
          <div className={row}>
            <dt className={dt}>
              <label htmlFor="w-code">Short ID</label>
            </dt>
            <dd>
              <input
                id="w-code"
                value={s.code}
                aria-invalid={Boolean(errors.code) || undefined}
                onChange={(e) => {
                  setCodeTouched(true)
                  set("code", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))
                }}
                className={propertyInput}
              />
              {errors.code && <p className="px-2 text-sm text-ws-danger">{errors.code}</p>}
            </dd>
          </div>
          <div className={row}>
            <dt className={dt}>
              <label htmlFor="w-checker">Checked by</label>
            </dt>
            <dd>
              <input
                id="w-checker"
                value={s.verified_by}
                placeholder="Name and date, e.g. T. Moyo, 15 November 2026"
                aria-invalid={Boolean(errors.verified_by) || undefined}
                aria-describedby="w-checker-hint"
                onChange={(e) => set("verified_by", e.target.value)}
                className={propertyInput}
              />
              <p id="w-checker-hint" className={cn("px-2 pb-1 text-[13px]", errors.verified_by ? "text-ws-danger" : "text-ws-muted")}>
                {errors.verified_by ?? "The person at CEAZ who checked every figure against the signed source. Required before it goes live."}
              </p>
            </dd>
          </div>
        </dl>

        {/* The table */}
        <section aria-labelledby="w-grid" className="mt-10">
          <h2 id="w-grid" className="text-xl font-bold">
            Monthly minimum wages
          </h2>
          <p className="mt-1 text-sm text-ws-muted">Numbers only, no currency sign. Leave a class empty if the source doesn&rsquo;t give it.</p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-[15px]">
              <thead>
                <tr className="border-b border-ws-line text-left text-[13px] text-ws-muted">
                  <th scope="col" className="w-40 px-2 py-2 font-medium">Grade</th>
                  <th scope="col" className="px-2 py-2 font-medium">Job examples</th>
                  {classes.map((c) => (
                    <th key={c} scope="col" className="w-28 px-2 py-2 text-right font-medium">
                      Class {c}
                    </th>
                  ))}
                  <th scope="col" className="w-10">
                    <span className="sr-only">Remove</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ws-line">
                {s.rows.map((r, i) => (
                  <tr key={i}>
                    <td className="px-0 py-1">
                      <input aria-label={`Grade, row ${i + 1}`} value={r.grade} onChange={(e) => setRow(i, { grade: e.target.value })} className={cn(cell, "text-left font-medium")} />
                    </td>
                    <td className="py-1">
                      <input
                        aria-label={`Job examples, ${r.grade || `row ${i + 1}`}`}
                        value={r.examples}
                        placeholder="Optional"
                        onChange={(e) => setRow(i, { examples: e.target.value })}
                        className={cn(cell, "text-left placeholder:text-ws-muted")}
                      />
                    </td>
                    {classes.map((c) => (
                      <td key={c} className="py-1">
                        <input
                          aria-label={`${r.grade || `Row ${i + 1}`}, Class ${c}`}
                          inputMode="decimal"
                          value={r.rates[c]}
                          onChange={(e) => setRow(i, { rates: { ...r.rates, [c]: e.target.value.replace(/[^\d.,]/g, "") } })}
                          className={cell}
                        />
                      </td>
                    ))}
                    <td className="py-1 text-center">
                      <button
                        type="button"
                        onClick={async () => {
                          const filled = r.grade || Object.values(r.rates).some(Boolean)
                          if (filled && !(await confirmAction({ title: `Remove ${r.grade || `row ${i + 1}`}?`, body: "Its figures are removed when you save.", action: "Remove row" }))) return
                          set("rows", s.rows.filter((_, j) => j !== i))
                        }}
                        disabled={s.rows.length === 1}
                        className="inline-flex h-8 w-8 pointer-coarse:h-11 pointer-coarse:w-11 items-center justify-center rounded-md text-ws-muted hover:bg-ws-hover hover:text-ws-danger disabled:opacity-30"
                      >
                        <Trash className="h-4 w-4" aria-hidden />
                        <span className="sr-only">Remove {r.grade || `row ${i + 1}`}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button
            type="button"
            onClick={() => set("rows", [...s.rows, { grade: `Grade ${s.rows.length + 1}`, examples: "", rates: { "1A": "", "1": "", "2": "" } }])}
            className={buttonClass("quiet", "mt-2 text-ws-muted")}
          >
            <Plus className="h-4 w-4" aria-hidden /> Add a grade
          </button>
        </section>

        <section aria-labelledby="w-allow" className="mt-10">
          <h2 id="w-allow" className="text-xl font-bold">
            Allowances
          </h2>
          <ul className="mt-3 divide-y divide-ws-line">
            {s.allowances.map((a, i) => (
              <li key={i} className="flex flex-wrap items-center gap-2 py-1.5">
                <input aria-label={`Allowance ${i + 1} name`} value={a.name} placeholder="e.g. Transport allowance" onChange={(e) => setAllowance(i, { name: e.target.value })} className={cn(propertyInput, "w-60")} />
                <input aria-label={`${a.name || `Allowance ${i + 1}`} amount`} inputMode="decimal" value={a.amount} placeholder="0" onChange={(e) => setAllowance(i, { amount: e.target.value.replace(/[^\d.]/g, "") })} className={cn(propertyInput, "w-24 text-right tabular-nums")} />
                <input aria-label={`${a.name || `Allowance ${i + 1}`} per`} value={a.unit} onChange={(e) => setAllowance(i, { unit: e.target.value })} className={cn(propertyInput, "w-32")} />
                <input aria-label={`${a.name || `Allowance ${i + 1}`} note`} value={a.note} placeholder="Note (optional)" onChange={(e) => setAllowance(i, { note: e.target.value })} className={cn(propertyInput, "min-w-40 flex-1")} />
                <button type="button" onClick={async () => {
                  if (!(await confirmAction({ title: "Remove this allowance?", body: "It's removed when you save.", action: "Remove allowance" }))) return
                  set("allowances", s.allowances.filter((_, j) => j !== i))
                }} className="inline-flex h-8 w-8 pointer-coarse:h-11 pointer-coarse:w-11 items-center justify-center rounded-md text-ws-muted hover:bg-ws-hover hover:text-ws-danger">
                  <Trash className="h-4 w-4" aria-hidden />
                  <span className="sr-only">Remove {a.name || `allowance ${i + 1}`}</span>
                </button>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => set("allowances", [...s.allowances, { name: "", amount: "", unit: "per month", note: "" }])} className={buttonClass("quiet", "mt-2 text-ws-muted")}>
            <Plus className="h-4 w-4" aria-hidden /> Add an allowance
          </button>
        </section>

        <section aria-labelledby="w-notes" className="mt-10">
          <h2 id="w-notes" className="text-xl font-bold">
            <label htmlFor="w-notes-input">Notes</label>
          </h2>
          <AutoGrow
            id="w-notes-input"
            value={s.notes.join("\n")}
            placeholder="One note per line, e.g. Only the Grade 1 figures are reproduced here."
            onChange={(e) => set("notes", e.target.value.split("\n"))}
            className="ws-doc-input mt-3 min-h-20 leading-[1.7]"
          />
        </section>
      </fieldset>

      {id && isAdmin && !live && (
        <footer className="mt-16 flex flex-wrap items-center justify-end gap-2 border-t border-ws-line pt-6 text-sm">
          {confirm === "delete" ? (
            <>
              <span>Delete this schedule permanently? This can&rsquo;t be undone.</span>
              <button
                type="button"
                onClick={() =>
                  start(async () => {
                    const r = await withReauth(() => deleteSchedule(id))
                    if (r.ok) router.replace("/admin/wages")
                    else setResult(r)
                  })
                }
                className={buttonClass("primary", "bg-ws-danger hover:bg-ws-danger-hover")}
              >
                Delete
              </button>
              <button type="button" autoFocus onClick={() => setConfirm(null)} className={buttonClass("quiet")}>
                Keep it
              </button>
            </>
          ) : (
            <button type="button" onClick={() => setConfirm("delete")} className={buttonClass("danger")}>
              <Trash className="h-4 w-4" aria-hidden /> Delete schedule
            </button>
          )}
        </footer>
      )}
    </form>
  )
}

"use client"

import { useRef, useState, useTransition } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { saveMembershipCategories, type ActionResult } from "@/app/admin/actions"
import { cn } from "@/lib/utils"
import { AutoGrow, PropertyControl, propertyInput } from "./fields"
import { EditorBar, ResultBanner, useSaveShortcut, useUnsavedWarning } from "./result-banner"
import { Callout, WorkspaceHeader, buttonClass } from "./ui"
import { ArrowDown, ArrowSquareOut, ArrowUp, Lock, Plus, Trash } from "./icons"

export type CategoryDraft = {
  id?: string
  /** Client-only key for categories not saved yet. */
  uid?: string
  name: string
  who: string
  examples: string[]
  fee_usd: string
  fee_zig: string
  photo: string | null
}
type SitePhoto = { key: string; label: string; src: string }

/**
 * Membership categories and their annual fees, as one document: each
 * category is a block (name, description, examples, fees, photo). Add,
 * reorder and remove blocks, then save once. Admins edit; editors read.
 */
export function FeesEditor({
  initial,
  note: initialNote,
  sitePhotos,
  canEdit,
  lastSaved,
}: {
  initial: CategoryDraft[]
  note: string
  sitePhotos: SitePhoto[]
  canEdit: boolean
  lastSaved: string
}) {
  const router = useRouter()
  const [list, setList] = useState(initial)
  const [note, setNote] = useState(initialNote)
  const [saved, setSaved] = useState({ list: initial, note: initialNote })
  const [result, setResult] = useState<ActionResult | null>(null)
  const [pending, start] = useTransition()
  const [removing, setRemoving] = useState<number | null>(null)
  const banner = useRef<HTMLDivElement>(null)
  const dirty = JSON.stringify({ list, note }) !== JSON.stringify(saved)
  useUnsavedWarning(dirty)

  const save = () =>
    start(async () => {
      const r = await saveMembershipCategories({ categories: list, note })
      setResult(r)
      if (r.ok) {
        setSaved({ list, note })
        router.refresh()
      }
      requestAnimationFrame(() => banner.current?.focus())
    })
  useSaveShortcut(() => canEdit && dirty && !pending && save())

  const edit = (i: number, patch: Partial<CategoryDraft>) => setList((l) => l.map((c, j) => (j === i ? { ...c, ...patch } : c)))
  const move = (i: number, by: number) =>
    setList((l) => {
      const next = [...l]
      const [x] = next.splice(i, 1)
      next.splice(i + by, 0, x)
      return next
    })
  const add = () => {
    setList((l) => [...l, { uid: crypto.randomUUID(), name: "", who: "", examples: [], fee_usd: "", fee_zig: "", photo: sitePhotos[0]?.key ?? null }])
    requestAnimationFrame(() => document.getElementById(`cat-name-${list.length}`)?.focus())
  }

  const row = "grid gap-1 py-1 sm:grid-cols-[160px_minmax(0,1fr)] sm:items-start sm:gap-3"
  const label = "pt-2 text-[15px] text-ws-muted"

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
        state={!canEdit ? "Read only" : pending ? "Saving…" : dirty ? "Unsaved changes" : "All changes saved"}
        crumbs={<span className="text-ws-ink">Membership fees</span>}
      >
        <a href="/membership#categories" target="_blank" rel="noopener noreferrer" className={buttonClass("quiet")}>
          <ArrowSquareOut className="h-4 w-4" aria-hidden /> View<span className="sr-only"> on the website (opens in a new tab)</span>
        </a>
        {canEdit && (
          <button type="submit" disabled={pending || !dirty} className={buttonClass("primary")}>
            Save and publish
          </button>
        )}
      </EditorBar>
      <WorkspaceHeader
        title="Membership fees"
        description="The membership categories on the website's Membership page, each with its annual fees. Add, reorder or remove categories, then save once. An empty fee shows as still to be confirmed."
      />
      <ResultBanner ref={banner} result={result} />
      {!canEdit && (
        <Callout icon={Lock} className="mb-8">
          <strong className="font-semibold">Admins only.</strong> Fees are money figures, so only admins change them, as with
          wages. Ask an admin if something needs updating.
        </Callout>
      )}

      <fieldset disabled={!canEdit} className="m-0 min-w-0 border-0 p-0">
        <legend className="sr-only">Membership categories</legend>
        {list.length === 0 && (
          <p className="rounded-lg bg-ws-side px-4 py-6 text-center text-[15px] text-ws-muted">
            No categories. The Membership page shows none until you add one.
          </p>
        )}
        <ol className="space-y-12">
          {list.map((c, i) => {
            const isUpload = Boolean(c.photo && !sitePhotos.some((p) => p.key === c.photo))
            const preview = isUpload ? c.photo : sitePhotos.find((p) => p.key === c.photo)?.src
            const title = c.name.trim() || `Category ${i + 1}`
            return (
              <li key={c.id ?? c.uid ?? `new-${i}`} aria-labelledby={`cat-name-${i}`} className="border-b border-ws-line pb-10">
                <div className="flex items-start gap-2">
                  <label htmlFor={`cat-name-${i}`} className="sr-only">
                    Category name
                  </label>
                  <input
                    id={`cat-name-${i}`}
                    value={c.name}
                    maxLength={80}
                    onChange={(e) => edit(i, { name: e.target.value })}
                    placeholder="Category name, e.g. Contract caterers"
                    className="ws-doc-input min-w-0 flex-1 text-[1.5rem] font-semibold leading-tight"
                  />
                  {canEdit && (
                    <div className="flex shrink-0 items-center gap-0.5 pt-1">
                      <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className={buttonClass("quiet", "w-9 px-0 text-ws-muted")}>
                        <ArrowUp className="h-4 w-4" aria-hidden />
                        <span className="sr-only">Move {title} up</span>
                      </button>
                      <button
                        type="button"
                        disabled={i === list.length - 1}
                        onClick={() => move(i, 1)}
                        className={buttonClass("quiet", "w-9 px-0 text-ws-muted")}
                      >
                        <ArrowDown className="h-4 w-4" aria-hidden />
                        <span className="sr-only">Move {title} down</span>
                      </button>
                      {removing === i ? (
                        <span className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setList((l) => l.filter((_, j) => j !== i))
                              setRemoving(null)
                            }}
                            className={buttonClass("primary", "bg-ws-danger hover:bg-ws-danger-hover")}
                          >
                            Remove
                          </button>
                          <button type="button" autoFocus onClick={() => setRemoving(null)} className={buttonClass("quiet")}>
                            Keep
                          </button>
                        </span>
                      ) : (
                        <button type="button" onClick={() => setRemoving(i)} className={buttonClass("danger", "w-9 px-0")}>
                          <Trash className="h-4 w-4" aria-hidden />
                          <span className="sr-only">Remove {title}</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <dl className="mt-3 space-y-0.5">
                  <div className={row}>
                    <dt className={label}>
                      <label htmlFor={`cat-who-${i}`}>Who it&rsquo;s for</label>
                    </dt>
                    <dd>
                      <AutoGrow
                        id={`cat-who-${i}`}
                        value={c.who}
                        maxLength={300}
                        onChange={(e) => edit(i, { who: e.target.value })}
                        placeholder="One sentence, e.g. Hotel chains, resorts and lodges."
                        className={cn(propertyInput, "resize-none leading-relaxed")}
                      />
                    </dd>
                  </div>
                  <div className={row}>
                    <dt className={label}>
                      <label htmlFor={`cat-ex-${i}`}>Examples</label>
                    </dt>
                    <dd>
                      <AutoGrow
                        id={`cat-ex-${i}`}
                        value={c.examples.join("\n")}
                        onChange={(e) => edit(i, { examples: e.target.value.split("\n") })}
                        placeholder="One per line"
                        className={cn(propertyInput, "resize-none leading-relaxed")}
                      />
                    </dd>
                  </div>
                  {(["fee_usd", "fee_zig"] as const).map((k) => (
                    <div key={k} className={row}>
                      <dt className={label}>
                        <label htmlFor={`cat-${k}-${i}`}>Annual fee ({k === "fee_usd" ? "USD" : "ZiG"})</label>
                      </dt>
                      <dd>
                        <input
                          id={`cat-${k}-${i}`}
                          value={c[k]}
                          maxLength={40}
                          onChange={(e) => edit(i, { [k]: e.target.value })}
                          placeholder="To be confirmed"
                          className={cn(propertyInput, "max-w-xs tabular-nums")}
                        />
                      </dd>
                    </div>
                  ))}
                  <div className={row}>
                    <dt className={label}>
                      <label htmlFor={`cat-photo-${i}`}>Photo</label>
                    </dt>
                    <dd className="flex flex-wrap items-center gap-3">
                      {preview && <Image src={preview} alt="" width={72} height={48} className="h-12 w-[72px] rounded object-cover" />}
                      <select
                        id={`cat-photo-${i}`}
                        value={isUpload ? "__upload" : (c.photo ?? "")}
                        onChange={(e) => e.target.value !== "__upload" && edit(i, { photo: e.target.value || null })}
                        className={cn(propertyInput, "w-auto max-w-full cursor-pointer")}
                      >
                        {isUpload && <option value="__upload">Your uploaded photo</option>}
                        {sitePhotos.map((p) => (
                          <option key={p.key} value={p.key}>
                            {p.label}
                          </option>
                        ))}
                      </select>
                      {canEdit && (
                        <PropertyControl
                          field={{ name: "photo", label: "Photo", kind: "file", bucket: "images", accept: "image/jpeg,image/png,image/webp" }}
                          id={`cat-upload-${i}`}
                          value={isUpload ? (c.photo ?? "") : ""}
                          onChange={(v) => edit(i, { photo: String(v) || sitePhotos[0]?.key || null })}
                          invalid={false}
                        />
                      )}
                    </dd>
                  </div>
                </dl>
              </li>
            )
          })}
        </ol>

        {canEdit && (
          <button
            type="button"
            onClick={add}
            className="-mx-2.5 mt-6 flex min-h-10 w-[calc(100%+20px)] items-center gap-2 rounded-md px-2.5 text-[15px] text-ws-muted transition-colors hover:bg-ws-hover hover:text-ws-ink"
          >
            <Plus className="h-4 w-4" aria-hidden /> Add a category
          </button>
        )}

        <label htmlFor="fees-note" className="mt-12 block text-sm font-medium">
          Note under the categories <span className="font-normal text-ws-muted">(optional)</span>
        </label>
        <AutoGrow
          id="fees-note"
          value={note}
          maxLength={300}
          onChange={(e) => setNote(e.target.value)}
          placeholder="e.g. Fees apply from 1 January 2027 and are invoiced once a year."
          className={cn(propertyInput, "mt-1 resize-none bg-ws-side leading-relaxed")}
        />
      </fieldset>

      <footer className="mt-16 border-t border-ws-line pt-6 text-[13px] text-ws-muted">{lastSaved}</footer>
    </form>
  )
}

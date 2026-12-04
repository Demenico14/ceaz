"use client"

import { useRef, useState, useTransition } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { savePartners, type ActionResult } from "@/app/admin/actions"
import { cn } from "@/lib/utils"
import { AutoGrow, PropertyControl, propertyInput } from "./fields"
import { EditorBar, ResultBanner, useSaveShortcut, useUnsavedWarning } from "./result-banner"
import { Callout, WorkspaceHeader, buttonClass } from "./ui"
import { ArrowDown, ArrowSquareOut, ArrowUp, Lock, Plus, Trash } from "./icons"
import { confirmAction } from "./safety"

export type PartnerDraft = {
  id?: string
  /** Client-only key for partners not saved yet. */
  uid?: string
  name: string
  short_name: string
  relationship: string
  url: string
  profile_url: string
  logo: string | null
  logo_permission: boolean
}

/**
 * The partners on the website ("Working with" on the home page, and the
 * Partners page), as one document: each partner is a block. Add, reorder
 * and remove blocks, then save once. Admins edit; editors read.
 */
export function PartnersEditor({ initial, canEdit, lastSaved }: { initial: PartnerDraft[]; canEdit: boolean; lastSaved: string }) {
  const router = useRouter()
  const [list, setList] = useState(initial)
  const [saved, setSaved] = useState(initial)
  const [result, setResult] = useState<ActionResult | null>(null)
  const [pending, start] = useTransition()
  const banner = useRef<HTMLDivElement>(null)
  const dirty = JSON.stringify(list) !== JSON.stringify(saved)
  useUnsavedWarning(dirty)

  const save = () =>
    start(async () => {
      const r = await savePartners({ partners: list })
      setResult(r)
      if (r.ok) {
        setSaved(list)
        router.refresh()
      }
      requestAnimationFrame(() => banner.current?.focus())
    })
  useSaveShortcut(() => canEdit && dirty && !pending && save())

  const edit = (i: number, patch: Partial<PartnerDraft>) => setList((l) => l.map((p, j) => (j === i ? { ...p, ...patch } : p)))
  const move = (i: number, by: number) =>
    setList((l) => {
      const next = [...l]
      const [x] = next.splice(i, 1)
      next.splice(i + by, 0, x)
      return next
    })
  const add = () => {
    setList((l) => [
      ...l,
      { uid: crypto.randomUUID(), name: "", short_name: "", relationship: "", url: "", profile_url: "", logo: null, logo_permission: false },
    ])
    requestAnimationFrame(() => document.getElementById(`partner-name-${list.length}`)?.focus())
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
        crumbs={<span className="text-ws-ink">Partners</span>}
      >
        <a href="/about/partners" target="_blank" rel="noopener noreferrer" className={buttonClass("quiet")}>
          <ArrowSquareOut className="h-4 w-4" aria-hidden /> View<span className="sr-only"> on the website (opens in a new tab)</span>
        </a>
        {canEdit && (
          <button type="submit" disabled={pending || !dirty} className={buttonClass("primary")}>
            Save and publish
          </button>
        )}
      </EditorBar>
      <WorkspaceHeader
        title="Partners"
        description="The bodies CEAZ works with, shown in “Working with” on the home page and on the Partners page, in this order. Add, reorder or remove partners, then save once."
      />
      <ResultBanner ref={banner} result={result} />
      {!canEdit && (
        <Callout icon={Lock} className="mb-8">
          <strong className="font-semibold">Admins only.</strong> Partner details and logos are changed by admins. Ask an admin if
          something needs updating.
        </Callout>
      )}

      <fieldset disabled={!canEdit} className="m-0 min-w-0 border-0 p-0">
        <legend className="sr-only">Partners</legend>
        {list.length === 0 && (
          <p className="rounded-lg bg-ws-side px-4 py-6 text-center text-[15px] text-ws-muted">
            No partners. The website shows none until you add one.
          </p>
        )}
        <ol className="space-y-12">
          {list.map((p, i) => {
            const title = p.short_name.trim() || p.name.trim() || `Partner ${i + 1}`
            return (
              <li key={p.id ?? p.uid ?? `new-${i}`} aria-labelledby={`partner-name-${i}`} className="border-b border-ws-line pb-10">
                <div className="flex items-start gap-2">
                  <label htmlFor={`partner-name-${i}`} className="sr-only">
                    Full name
                  </label>
                  <input
                    id={`partner-name-${i}`}
                    value={p.name}
                    maxLength={120}
                    onChange={(e) => edit(i, { name: e.target.value })}
                    placeholder="Full name, e.g. Hospitality Association of Zimbabwe"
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
                      <button
                        type="button"
                        onClick={async () => {
                          const ok = await confirmAction({
                            title: `Remove ${title}?`,
                            body: "The partner is removed from the home page and the Partners page when you save. Its logo is deleted unless something else uses it.",
                            action: "Remove partner",
                          })
                          if (ok) setList((l) => l.filter((_, j) => j !== i))
                        }}
                        className={buttonClass("danger", "w-9 px-0")}
                      >
                        <Trash className="h-4 w-4" aria-hidden />
                        <span className="sr-only">Remove {title}</span>
                      </button>
                    </div>
                  )}
                </div>

                <dl className="mt-3 space-y-0.5">
                  <div className={row}>
                    <dt className={label}>
                      <label htmlFor={`partner-short-${i}`}>Short name</label>
                    </dt>
                    <dd>
                      <input
                        id={`partner-short-${i}`}
                        value={p.short_name}
                        maxLength={30}
                        onChange={(e) => edit(i, { short_name: e.target.value })}
                        placeholder="e.g. HAZ"
                        className={cn(propertyInput, "max-w-xs")}
                      />
                    </dd>
                  </div>
                  <div className={row}>
                    <dt className={label}>
                      <label htmlFor={`partner-rel-${i}`}>How we work together</label>
                    </dt>
                    <dd>
                      <AutoGrow
                        id={`partner-rel-${i}`}
                        value={p.relationship}
                        maxLength={400}
                        onChange={(e) => edit(i, { relationship: e.target.value })}
                        placeholder="One or two sentences, shown on the Partners page."
                        className={cn(propertyInput, "resize-none leading-relaxed")}
                      />
                    </dd>
                  </div>
                  <div className={row}>
                    <dt className={label}>
                      <label htmlFor={`partner-url-${i}`}>Website</label>
                    </dt>
                    <dd>
                      <input
                        id={`partner-url-${i}`}
                        type="url"
                        inputMode="url"
                        value={p.url}
                        onChange={(e) => edit(i, { url: e.target.value.trim() })}
                        placeholder="https://… (optional)"
                        className={propertyInput}
                      />
                    </dd>
                  </div>
                  <div className={row}>
                    <dt className={label}>
                      <label htmlFor={`partner-profile-${i}`}>Profile page</label>
                    </dt>
                    <dd>
                      <input
                        id={`partner-profile-${i}`}
                        type="url"
                        inputMode="url"
                        value={p.profile_url}
                        onChange={(e) => edit(i, { profile_url: e.target.value.trim() })}
                        placeholder="Used when there's no website, e.g. a TBCZ directory page (optional)"
                        className={propertyInput}
                      />
                    </dd>
                  </div>
                  <div className={row}>
                    <dt className={label}>
                      <span id={`partner-logo-label-${i}`}>Logo</span>
                    </dt>
                    <dd className="flex flex-wrap items-center gap-3">
                      {p.logo && (
                        <span className="grid h-14 w-24 shrink-0 place-items-center overflow-hidden rounded-md bg-white p-1.5 ring-1 ring-ws-line">
                          <Image src={p.logo} alt="" width={84} height={44} className="h-11 w-[84px] object-contain" />
                        </span>
                      )}
                      {canEdit && (
                        <PropertyControl
                          field={{ name: "logo", label: "Logo", kind: "file", bucket: "images", accept: "image/jpeg,image/png,image/webp", noThumbnail: true }}
                          id={`partner-logo-${i}`}
                          value={p.logo ?? ""}
                          onChange={(v) => edit(i, { logo: String(v) || null })}
                          invalid={false}
                        />
                      )}
                    </dd>
                  </div>
                  <div className={row}>
                    <dt className={label}>Show the logo</dt>
                    <dd className="pt-2">
                      <label className="inline-flex min-h-10 cursor-pointer items-start gap-2.5 text-[15px]">
                        <input
                          type="checkbox"
                          checked={p.logo_permission}
                          onChange={(e) => edit(i, { logo_permission: e.target.checked })}
                          className="mt-1 h-4 w-4 accent-[var(--color-primary)]"
                        />
                        <span>
                          The partner has agreed to CEAZ showing its logo.{" "}
                          <span className="text-ws-muted">Until then the website shows the name only.</span>
                        </span>
                      </label>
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
            <Plus className="h-4 w-4" aria-hidden /> Add a partner
          </button>
        )}
      </fieldset>

      <footer className="mt-16 border-t border-ws-line pt-6 text-[13px] text-ws-muted">{lastSaved}</footer>
    </form>
  )
}

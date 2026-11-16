"use client"

import { useRef, useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { saveSiteSetting, type ActionResult } from "@/app/admin/actions"
import type { Compliance, Conditions, Contact, SiteSettingName } from "@/lib/admin/site-settings"
import { cn } from "@/lib/utils"
import { AutoGrow, Switch, propertyInput } from "./fields"
import { EditorBar, ResultBanner, useSaveShortcut, useUnsavedWarning } from "./result-banner"
import { Callout, WorkspaceHeader, buttonClass } from "./ui"
import { ArrowDown, ArrowSquareOut, ArrowUp, CaretRight, Lock, Plus, Trash } from "./icons"
import { confirmAction, withReauth } from "./safety"

/* ------------------------------------------------------------ shared frame */

/** State, save, unsaved warning and ⌘S for one site-wide record. */
function useSetting<T>(name: SiteSettingName, initial: T, canEdit: boolean) {
  const router = useRouter()
  const [value, setValue] = useState(initial)
  const [saved, setSaved] = useState(initial)
  const [result, setResult] = useState<ActionResult | null>(null)
  const [pending, start] = useTransition()
  const banner = useRef<HTMLDivElement>(null)
  const dirty = JSON.stringify(value) !== JSON.stringify(saved)
  useUnsavedWarning(dirty)
  const save = () =>
    start(async () => {
      const r = await withReauth(() => saveSiteSetting(name, value))
      setResult(r)
      if (r.ok) {
        setSaved(value)
        router.refresh()
      }
      requestAnimationFrame(() => banner.current?.focus())
    })
  useSaveShortcut(() => canEdit && dirty && !pending && save())
  return { value, setValue, result, pending, dirty, save, banner }
}

function Frame({
  title,
  description,
  viewHref,
  canEdit,
  dirty,
  pending,
  result,
  bannerRef,
  onSave,
  inSettings = false,
  children,
}: {
  inSettings?: boolean
  title: string
  description: string
  viewHref: string
  canEdit: boolean
  dirty: boolean
  pending: boolean
  result: ActionResult | null
  bannerRef: React.RefObject<HTMLDivElement | null>
  onSave: () => void
  children: React.ReactNode
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSave()
      }}
      noValidate
    >
      <EditorBar
        dirty={dirty}
        state={!canEdit ? "Read only" : pending ? "Saving…" : dirty ? "Unsaved changes" : "All changes saved"}
        crumbs={
          <>
            {inSettings && (
              <>
                <Link href="/admin/settings" className="rounded px-1 hover:bg-ws-hover hover:text-ws-ink">
                  Settings
                </Link>
                <CaretRight className="h-3.5 w-3.5 shrink-0" aria-hidden />
              </>
            )}
            <span className="text-ws-ink">{title}</span>
          </>
        }
      >
        <a href={viewHref} target="_blank" rel="noopener noreferrer" className={buttonClass("quiet")}>
          <ArrowSquareOut className="h-4 w-4" aria-hidden /> View<span className="sr-only"> on the website (opens in a new tab)</span>
        </a>
        {canEdit && (
          <button type="submit" disabled={pending || !dirty} className={buttonClass("primary")}>
            Save and publish
          </button>
        )}
      </EditorBar>
      <WorkspaceHeader title={title} description={description} />
      <ResultBanner ref={bannerRef} result={result} />
      {!canEdit && (
        <Callout icon={Lock} className="mb-8">
          <strong className="font-semibold">Admins only.</strong> Only admins change this, because it holds figures, legal
          obligations or official contact details. Ask an admin if something needs updating.
        </Callout>
      )}
      <fieldset disabled={!canEdit} className="m-0 min-w-0 border-0 p-0">
        {children}
      </fieldset>
    </form>
  )
}

/** A property row: quiet label left, control right, optional hint below. */
function Row({ label, htmlFor, hint, children }: { label: string; htmlFor?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 py-1 sm:grid-cols-[180px_minmax(0,1fr)] sm:items-start sm:gap-3">
      <div className="pt-2 text-[15px] text-ws-muted">{htmlFor ? <label htmlFor={htmlFor}>{label}</label> : label}</div>
      <div>
        {children}
        {hint && <p className="px-2 pt-0.5 text-[13px] text-ws-muted">{hint}</p>}
      </div>
    </div>
  )
}

const input = cn(propertyInput)
const area = cn(propertyInput, "resize-none leading-relaxed")

/** Up, down and remove (with Remove/Keep) for one block in a list. */
function BlockTools({
  name,
  first,
  last,
  onMove,
  onRemove,
}: {
  name: string
  first: boolean
  last: boolean
  onMove: (by: number) => void
  onRemove: () => void
}) {
  return (
    <div className="flex shrink-0 items-center gap-0.5">
      <button type="button" disabled={first} onClick={() => onMove(-1)} className={buttonClass("quiet", "w-9 px-0 text-ws-muted")}>
        <ArrowUp className="h-4 w-4" aria-hidden />
        <span className="sr-only">Move {name} up</span>
      </button>
      <button type="button" disabled={last} onClick={() => onMove(1)} className={buttonClass("quiet", "w-9 px-0 text-ws-muted")}>
        <ArrowDown className="h-4 w-4" aria-hidden />
        <span className="sr-only">Move {name} down</span>
      </button>
      <button
        type="button"
        onClick={async () => {
          if (await confirmAction({ title: `Remove ${name}?`, body: "It's removed from the page when you save.", action: "Remove" })) onRemove()
        }}
        className={buttonClass("danger", "w-9 px-0")}
      >
        <Trash className="h-4 w-4" aria-hidden />
        <span className="sr-only">Remove {name}</span>
      </button>
    </div>
  )
}

function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="-mx-2.5 mt-4 flex min-h-10 w-[calc(100%+20px)] items-center gap-2 rounded-md px-2.5 text-[15px] text-ws-muted transition-colors hover:bg-ws-hover hover:text-ws-ink"
    >
      <Plus className="h-4 w-4" aria-hidden /> {label}
    </button>
  )
}

function moveIn<T>(list: T[], i: number, by: number) {
  const next = [...list]
  const [x] = next.splice(i, 1)
  next.splice(i + by, 0, x)
  return next
}

const slugId = (text: string, taken: string[]) => {
  const base = text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 36) || "item"
  let id = base
  for (let n = 2; taken.includes(id); n++) id = `${base}-${n}`
  return id
}

/* ------------------------------------------------------------ contact details */

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const

export function ContactEditor({ initial, canEdit }: { initial: Contact; canEdit: boolean }) {
  const { value: c, setValue, result, pending, dirty, save, banner } = useSetting("contact", initial, canEdit)
  const set = (patch: Partial<Contact>) => setValue((v) => ({ ...v, ...patch }))
  return (
    <Frame
      title="Contact details"
      description="CEAZ's emails, phone numbers, address and office hours. They appear in the website's header and footer, the Contact page, the legal pages and search results, so one change updates them everywhere."
      viewHref="/contact"
      inSettings
      canEdit={canEdit}
      dirty={dirty}
      pending={pending}
      result={result}
      bannerRef={banner}
      onSave={save}
    >
      <h2 className="mb-2 border-b border-ws-line pb-2 text-lg font-semibold">How to reach CEAZ</h2>
      <Row label="General email" htmlFor="c-general">
        <input id="c-general" type="email" value={c.emails.general} onChange={(e) => set({ emails: { ...c.emails, general: e.target.value } })} className={input} />
      </Row>
      <Row label="Membership and fees email" htmlFor="c-accounts">
        <input id="c-accounts" type="email" value={c.emails.accounts} onChange={(e) => set({ emails: { ...c.emails, accounts: e.target.value } })} className={input} />
      </Row>
      <Row label="Phone numbers" htmlFor="c-phones" hint="One per line, as visitors should see it, e.g. +263 8644 020 947. The first is the main number.">
        <AutoGrow id="c-phones" value={c.phones.join("\n")} onChange={(e) => set({ phones: e.target.value.split("\n") })} className={area} />
      </Row>
      <Row label="Street address" htmlFor="c-address" hint="One line per row, without the city.">
        <AutoGrow id="c-address" value={c.address.lines.join("\n")} onChange={(e) => set({ address: { ...c.address, lines: e.target.value.split("\n") } })} className={area} />
      </Row>
      <Row label="City" htmlFor="c-city">
        <input id="c-city" value={c.address.city} onChange={(e) => set({ address: { ...c.address, city: e.target.value } })} className={cn(input, "max-w-xs")} />
      </Row>
      <Row label="Map" htmlFor="c-map" hint="Optional. In Google Maps: Share → Embed a map → copy the address inside src=&quot;…&quot;.">
        <input id="c-map" value={c.mapEmbedUrl ?? ""} onChange={(e) => set({ mapEmbedUrl: e.target.value })} placeholder="https://www.google.com/maps/embed?…" className={input} />
      </Row>

      <h2 className="mb-2 mt-12 border-b border-ws-line pb-2 text-lg font-semibold">Office hours</h2>
      <Row label="As visitors read it" htmlFor="c-hours">
        <input id="c-hours" value={c.officeHours} onChange={(e) => set({ officeHours: e.target.value })} placeholder="Monday to Friday, 8am to 4.30pm" className={input} />
      </Row>
      <Row label="Open days" hint="For Google and other search engines.">
        <div className="flex flex-wrap gap-1.5 px-1 py-1" role="group" aria-label="Open days">
          {DAYS.map((d) => {
            const on = c.openingHours.days.includes(d)
            return (
              <button
                key={d}
                type="button"
                aria-pressed={on}
                onClick={() =>
                  set({ openingHours: { ...c.openingHours, days: on ? c.openingHours.days.filter((x) => x !== d) : DAYS.filter((x) => x === d || c.openingHours.days.includes(x)) } })
                }
                className={cn(
                  "inline-flex h-8 pointer-coarse:h-11 items-center rounded-full border px-3 text-sm transition-colors",
                  on ? "border-primary bg-ws-select font-medium text-ws-ink" : "border-ws-line text-ws-muted hover:bg-ws-hover",
                )}
              >
                {d.slice(0, 3)}
                <span className="sr-only">{d.slice(3)}</span>
              </button>
            )
          })}
        </div>
      </Row>
      <Row label="Opens and closes" hint="24-hour clock.">
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="c-opens">Opens</label>
          <input id="c-opens" type="time" value={c.openingHours.opens} onChange={(e) => set({ openingHours: { ...c.openingHours, opens: e.target.value } })} className={cn(input, "w-32")} />
          <span className="text-ws-muted">to</span>
          <label className="sr-only" htmlFor="c-closes">Closes</label>
          <input id="c-closes" type="time" value={c.openingHours.closes} onChange={(e) => set({ openingHours: { ...c.openingHours, closes: e.target.value } })} className={cn(input, "w-32")} />
        </div>
      </Row>

      <h2 className="mb-2 mt-12 border-b border-ws-line pb-2 text-lg font-semibold">Data protection</h2>
      <p className="mb-2 max-w-[62ch] text-sm text-ws-muted">
        Shown in the Privacy Policy and Cookie Notice. While empty, those pages show &ldquo;to be supplied&rdquo;.
      </p>
      <Row label="Data Protection Officer" htmlFor="c-dpo">
        <input id="c-dpo" value={c.dpo.name} onChange={(e) => set({ dpo: { ...c.dpo, name: e.target.value } })} placeholder="Full name" className={input} />
      </Row>
      <Row label="DPO email" htmlFor="c-dpo-email">
        <input id="c-dpo-email" type="email" value={c.dpo.email} onChange={(e) => set({ dpo: { ...c.dpo, email: e.target.value } })} placeholder="e.g. dpo@ceaz.co.zw" className={input} />
      </Row>
      <Row label="POTRAZ licence number" htmlFor="c-licence">
        <input id="c-licence" value={c.potrazLicence} onChange={(e) => set({ potrazLicence: e.target.value })} className={cn(input, "max-w-sm")} />
      </Row>
    </Frame>
  )
}

/* ------------------------------------------------------------ conditions summary */

export function ConditionsEditor({ initial, canEdit }: { initial: Conditions; canEdit: boolean }) {
  const { value: v, setValue, result, pending, dirty, save, banner } = useSetting("conditions", initial, canEdit)
  const setGroups = (groups: Conditions["groups"]) => setValue((x) => ({ ...x, groups }))
  const editGroup = (gi: number, patch: Partial<Conditions["groups"][number]>) => setGroups(v.groups.map((g, j) => (j === gi ? { ...g, ...patch } : g)))
  return (
    <Frame
      title="Conditions summary"
      description="The conditions HR managers look up most often, shown on the Labour Desk. Check every figure against the gazetted Statutory Instrument before saving."
      viewHref="/labour-desk/conditions"
      canEdit={canEdit}
      dirty={dirty}
      pending={pending}
      result={result}
      bannerRef={banner}
      onSave={save}
    >
      <Row label="Based on" htmlFor="cond-source" hint="Shown in the warning at the top of the page.">
        <input id="cond-source" value={v.source} onChange={(e) => setValue((x) => ({ ...x, source: e.target.value }))} className={input} />
      </Row>

      <ol className="mt-10 space-y-12">
        {v.groups.map((g, gi) => {
          const name = g.title.trim() || `Group ${gi + 1}`
          return (
            <li key={g.id} className="border-b border-ws-line pb-10">
              <div className="flex items-start gap-2">
                <label htmlFor={`g-${gi}`} className="sr-only">Group heading</label>
                <input
                  id={`g-${gi}`}
                  value={g.title}
                  onChange={(e) => editGroup(gi, { title: e.target.value })}
                  placeholder="Heading, e.g. Leave"
                  className="ws-doc-input min-w-0 flex-1 text-[1.5rem] font-semibold leading-tight"
                />
                {canEdit && (
                  <BlockTools
                    name={name}
                    first={gi === 0}
                    last={gi === v.groups.length - 1}
                    onMove={(by) => setGroups(moveIn(v.groups, gi, by))}
                    onRemove={() => setGroups(v.groups.filter((_, j) => j !== gi))}
                  />
                )}
              </div>
              <label htmlFor={`g-${gi}-intro`} className="sr-only">Introduction (optional)</label>
              <AutoGrow
                id={`g-${gi}-intro`}
                value={g.intro}
                onChange={(e) => editGroup(gi, { intro: e.target.value })}
                placeholder="Optional introduction"
                className={cn(area, "mt-1 text-ws-muted")}
              />
              <div className="mt-4 -mx-2.5 overflow-x-auto">
                <table className="w-full min-w-[560px] border-collapse text-[15px]">
                  <thead>
                    <tr className="border-b border-ws-line text-left text-[13px] text-ws-muted">
                      <th scope="col" className="w-[30%] px-2.5 py-2 font-medium">Condition</th>
                      <th scope="col" className="w-[30%] px-2.5 py-2 font-medium">Value</th>
                      <th scope="col" className="px-2.5 py-2 font-medium">Note (optional)</th>
                      <th scope="col" className="w-11"><span className="sr-only">Remove</span></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ws-line">
                    {g.items.map((it, ii) => {
                      const editItem = (patch: Partial<typeof it>) => editGroup(gi, { items: g.items.map((x, k) => (k === ii ? { ...x, ...patch } : x)) })
                      return (
                        <tr key={ii} className="align-top">
                          <td className="px-1 py-1">
                            <AutoGrow aria-label={`${name}, row ${ii + 1}: condition`} value={it.label} onChange={(e) => editItem({ label: e.target.value })} className={area} />
                          </td>
                          <td className="px-1 py-1">
                            <AutoGrow aria-label={`${name}, row ${ii + 1}: value`} value={it.value} onChange={(e) => editItem({ value: e.target.value })} className={cn(area, "font-medium")} />
                          </td>
                          <td className="px-1 py-1">
                            <AutoGrow aria-label={`${name}, row ${ii + 1}: note`} value={it.note} onChange={(e) => editItem({ note: e.target.value })} className={cn(area, "text-ws-muted")} />
                          </td>
                          <td className="py-1">
                            {canEdit && (
                              <button
                                type="button"
                                onClick={async () => {
                                  const filled = it.label || it.value || it.note
                                  if (filled && !(await confirmAction({ title: `Remove "${it.label || `row ${ii + 1}`}"?`, body: "It's removed from the page when you save.", action: "Remove row" }))) return
                                  editGroup(gi, { items: g.items.filter((_, k) => k !== ii) })
                                }}
                                className={buttonClass("danger", "w-9 px-0")}
                              >
                                <Trash className="h-4 w-4" aria-hidden />
                                <span className="sr-only">Remove row {ii + 1} from {name}</span>
                              </button>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
              {canEdit && <AddButton label="Add a row" onClick={() => editGroup(gi, { items: [...g.items, { label: "", value: "", note: "" }] })} />}
            </li>
          )
        })}
      </ol>
      {canEdit && (
        <AddButton
          label="Add a group"
          onClick={() => setGroups([...v.groups, { id: slugId(`group-${v.groups.length + 1}`, v.groups.map((g) => g.id)), title: "", intro: "", items: [{ label: "", value: "", note: "" }] }])}
        />
      )}
    </Frame>
  )
}

/* ------------------------------------------------------------ compliance guide */

const groupTitles: Record<Compliance["items"][number]["group"], string> = {
  labour: "Labour law",
  tax: "Payroll taxes and levies",
  licensing: "Licensing and data",
}

export function ComplianceEditor({ initial, canEdit }: { initial: Compliance; canEdit: boolean }) {
  const { value, setValue, result, pending, dirty, save, banner } = useSetting("compliance", initial, canEdit)
  const items = value.items
  const setItems = (next: Compliance["items"]) => setValue({ items: next })
  const edit = (i: number, patch: Partial<Compliance["items"][number]>) => setItems(items.map((x, j) => (j === i ? { ...x, ...patch } : x)))
  return (
    <Frame
      title="Compliance hub"
      description="The rules beyond the industry agreement, shown on the Labour Desk. Labour law and payroll obligations only: business tax and licensing are HAZ's side. Only mark a rate verified once it has been checked with the official body (NSSA, ZIMRA, ZIMDEF)."
      viewHref="/labour-desk/compliance"
      canEdit={canEdit}
      dirty={dirty}
      pending={pending}
      result={result}
      bannerRef={banner}
      onSave={save}
    >
      {(Object.keys(groupTitles) as (keyof typeof groupTitles)[]).map((group) => (
        <section key={group} aria-labelledby={`cg-${group}`} className="mb-14">
          <h2 id={`cg-${group}`} className="mb-4 border-b border-ws-line pb-2 text-lg font-semibold">
            {groupTitles[group]}
          </h2>
          <ol className="space-y-10">
            {items.map((it, i) => {
              if (it.group !== group) return null
              const name = it.title.trim() || "this obligation"
              const sameGroup = items.map((x, j) => (x.group === group ? j : -1)).filter((j) => j >= 0)
              const pos = sameGroup.indexOf(i)
              return (
                <li key={it.id} className="border-b border-ws-line pb-8 last:border-b-0">
                  <div className="flex items-start gap-2">
                    <label htmlFor={`ci-${i}`} className="sr-only">Title</label>
                    <input
                      id={`ci-${i}`}
                      value={it.title}
                      onChange={(e) => edit(i, { title: e.target.value })}
                      placeholder="Title, e.g. NSSA contributions"
                      className="ws-doc-input min-w-0 flex-1 text-[1.25rem] font-semibold leading-tight"
                    />
                    {canEdit && (
                      <BlockTools
                        name={name}
                        first={pos === 0}
                        last={pos === sameGroup.length - 1}
                        onMove={(by) => setItems(moveIn(items, i, sameGroup[pos + by] - i))}
                        onRemove={() => setItems(items.filter((_, j) => j !== i))}
                      />
                    )}
                  </div>
                  <div className="mt-2 space-y-0.5">
                    <Row label="What it means" htmlFor={`ci-${i}-body`}>
                      <AutoGrow id={`ci-${i}-body`} value={it.body} onChange={(e) => edit(i, { body: e.target.value })} className={area} />
                    </Row>
                    <Row label="Key points" htmlFor={`ci-${i}-points`} hint="Optional. One per line.">
                      <AutoGrow id={`ci-${i}-points`} value={it.points.join("\n")} onChange={(e) => edit(i, { points: e.target.value.split("\n") })} className={area} />
                    </Row>
                    <Row label="Rate" htmlFor={`ci-${i}-rate`} hint="Optional. Leave empty if there is no rate to show.">
                      <input id={`ci-${i}-rate`} value={it.rate} onChange={(e) => edit(i, { rate: e.target.value })} className={input} />
                    </Row>
                    {it.rate && (
                      <Row label="Rate checked">
                        <Switch checked={it.verified} onChange={(on) => edit(i, { verified: on })} onLabel="Verified with the official body" offLabel="To be confirmed" />
                      </Row>
                    )}
                    <Row label="Source" htmlFor={`ci-${i}-src`}>
                      <input id={`ci-${i}-src`} value={it.sourceLabel} onChange={(e) => edit(i, { sourceLabel: e.target.value })} placeholder="e.g. Zimbabwe Revenue Authority" className={input} />
                    </Row>
                    <Row label="Source link" htmlFor={`ci-${i}-url`}>
                      <input id={`ci-${i}-url`} value={it.sourceUrl} onChange={(e) => edit(i, { sourceUrl: e.target.value })} placeholder="https://" className={input} />
                    </Row>
                  </div>
                </li>
              )
            })}
          </ol>
          {canEdit && (
            <AddButton
              label={`Add to ${groupTitles[group].toLowerCase()}`}
              onClick={() =>
                setItems([
                  ...items,
                  {
                    id: slugId(`${group}-item`, items.map((x) => x.id)),
                    group,
                    title: "",
                    body: "",
                    points: [],
                    rate: "",
                    verified: false,
                    sourceLabel: "",
                    sourceUrl: "",
                  },
                ])
              }
            />
          )}
        </section>
      ))}
    </Frame>
  )
}

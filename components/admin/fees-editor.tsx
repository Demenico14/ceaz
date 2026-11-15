"use client"

import { useRef, useState, useTransition } from "react"
import { saveMembershipFees, type ActionResult } from "@/app/admin/actions"
import { cn } from "@/lib/utils"
import { AutoGrow, propertyInput } from "./fields"
import { EditorBar, ResultBanner, useSaveShortcut, useUnsavedWarning } from "./result-banner"
import { Callout, WorkspaceHeader, buttonClass } from "./ui"
import { ArrowSquareOut, Lock } from "./icons"

type Fees = { fees: Record<string, { usd: string; zig: string }>; note: string }

/**
 * The fee table, edited in place like a Notion table: one row per category,
 * a USD and a ZiG column. Admins save; editors see it read-only.
 */
export function FeesEditor({
  categories,
  initial,
  canEdit,
  lastSaved,
}: {
  categories: { key: string; name: string; who: string }[]
  initial: Fees
  canEdit: boolean
  lastSaved: string
}) {
  const [value, setValue] = useState(initial)
  const [saved, setSaved] = useState(initial)
  const [result, setResult] = useState<ActionResult | null>(null)
  const [pending, start] = useTransition()
  const banner = useRef<HTMLDivElement>(null)
  const dirty = JSON.stringify(value) !== JSON.stringify(saved)
  useUnsavedWarning(dirty)

  const save = () =>
    start(async () => {
      const r = await saveMembershipFees(value)
      setResult(r)
      if (r.ok) setSaved(value)
      requestAnimationFrame(() => banner.current?.focus())
    })
  useSaveShortcut(() => canEdit && dirty && !pending && save())

  const set = (key: string, cur: "usd" | "zig", v: string) =>
    setValue((s) => ({ ...s, fees: { ...s.fees, [key]: { ...s.fees[key], [cur]: v } } }))

  const cell = cn(propertyInput, "tabular-nums")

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
        description="The annual fees on the website's Membership page, for each category. Leave a fee empty and the page shows it as still to be confirmed."
      />
      <ResultBanner ref={banner} result={result} />
      {!canEdit && (
        <Callout icon={Lock} className="mb-6">
          <strong className="font-semibold">Admins only.</strong> Fees are money figures, so only admins change them, as with
          wages. Ask an admin if a fee needs updating.
        </Callout>
      )}

      <fieldset disabled={!canEdit} className="m-0 min-w-0 border-0 p-0">
        <legend className="sr-only">Annual fees by category</legend>
        <div className="-mx-2.5 overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-[15px]">
            <thead>
              <tr className="border-b border-ws-line text-left text-[13px] text-ws-muted">
                <th scope="col" className="px-2.5 py-2 font-medium">Category</th>
                <th scope="col" className="w-44 px-2.5 py-2 font-medium">Annual fee (USD)</th>
                <th scope="col" className="w-44 px-2.5 py-2 font-medium">Annual fee (ZiG)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ws-line">
              {categories.map((c) => (
                <tr key={c.key}>
                  <th scope="row" className="px-2.5 py-2.5 text-left align-top font-normal">
                    <span className="block font-medium">{c.name}</span>
                    <span className="block text-[13px] text-ws-muted">{c.who}</span>
                  </th>
                  {(["usd", "zig"] as const).map((cur) => (
                    <td key={cur} className="px-1 py-1.5 align-top">
                      <input
                        value={value.fees[c.key]?.[cur] ?? ""}
                        onChange={(e) => set(c.key, cur, e.target.value)}
                        maxLength={40}
                        aria-label={`${c.name}: annual fee in ${cur === "usd" ? "US dollars" : "ZiG"}`}
                        placeholder="To be confirmed"
                        className={cell}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[13px] text-ws-muted">
          Type the amount as it should read, e.g. <span className="text-ws-ink">250</span> or{" "}
          <span className="text-ws-ink">On request</span>. Empty fees show as &ldquo;to be confirmed&rdquo; on the website.
        </p>

        <label htmlFor="fees-note" className="mt-8 block text-sm font-medium">
          Note under the fees <span className="font-normal text-ws-muted">(optional)</span>
        </label>
        <AutoGrow
          id="fees-note"
          value={value.note}
          maxLength={300}
          onChange={(e) => setValue((s) => ({ ...s, note: e.target.value }))}
          placeholder="e.g. Fees apply from 1 January 2027 and are invoiced once a year."
          className={cn(propertyInput, "mt-1 resize-none bg-ws-side leading-relaxed")}
        />
      </fieldset>

      <footer className="mt-16 border-t border-ws-line pt-6 text-[13px] text-ws-muted">{lastSaved}</footer>
    </form>
  )
}

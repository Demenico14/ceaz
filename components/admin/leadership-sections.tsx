"use client"

import { useRef, useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { createLeadershipSection, deleteLeadershipSection, moveLeader, moveLeadershipSection, type ActionResult } from "@/app/admin/actions"
import { cn } from "@/lib/utils"
import { InlineHeading } from "./inline-heading"
import { RowMenu, type Confirm, type MenuItem } from "./menu"
import { confirmAction } from "./safety"
import { Banner } from "./list-toolbar"
import { buttonClass } from "./ui"
import { ArrowDown, ArrowUp, Plus, Trash } from "./icons"

/**
 * A section's heading row on the dashboard's Leadership page: the heading
 * (click to rename), "Add person", and a "⋯" menu to move or delete it.
 */
export function SectionHeader({
  sectionKey,
  title,
  people,
  first,
  last,
  isAdmin,
  canAdd,
}: {
  sectionKey: string
  title: string
  people: number
  first: boolean
  last: boolean
  isAdmin: boolean
  canAdd: boolean
}) {
  const router = useRouter()
  const [result, setResult] = useState<ActionResult | null>(null)
  const [pending, start] = useTransition()
  const president = sectionKey === "president"

  const run = (fn: () => Promise<ActionResult>, after?: () => void) =>
    start(async () => {
      const r = await fn()
      if (!r.ok) setResult(r)
      else {
        setResult(null)
        after?.()
        router.refresh()
      }
    })

  const setConfirm = (c: Confirm) =>
    void confirmAction({ title: c.title, body: c.body, action: c.action, danger: c.danger ?? true }).then((ok) => ok && run(c.run))

  const items: MenuItem[] = president
    ? []
    : [
        ...(!first ? [{ label: "Move up", Icon: ArrowUp, onSelect: () => run(() => moveLeadershipSection(sectionKey, "up")) }] : []),
        ...(!last ? [{ label: "Move down", Icon: ArrowDown, onSelect: () => run(() => moveLeadershipSection(sectionKey, "down")) }] : []),
        ...(isAdmin
          ? [
              {
                label: "Delete section",
                Icon: Trash,
                danger: true,
                separated: !first || !last,
                onSelect: () =>
                  setConfirm({
                    title: `Delete "${title}"?`,
                    body:
                      people > 0
                        ? `This also removes the ${people === 1 ? "person" : `${people} people`} in it from the Leadership page. This can't be undone.`
                        : "The section is empty, so nothing else changes.",
                    action: people > 0 ? `Delete section and ${people === 1 ? "1 person" : `${people} people`}` : "Delete section",
                    danger: true,
                    run: () => deleteLeadershipSection(sectionKey),
                  }),
              },
            ]
          : []),
      ]

  return (
    <>
      <div className={cn("mb-2 flex items-start justify-between gap-2 border-b border-ws-line pb-2", pending && "opacity-70")}>
        <InlineHeading id={`sec-${sectionKey}`} sectionKey={sectionKey} initial={title} />
        <div className="flex shrink-0 items-center gap-0.5">
          {canAdd && (
            <Link href={`/admin/leadership/new?section=${sectionKey}`} className={buttonClass("quiet", "text-ws-muted")}>
              <Plus className="h-4 w-4" aria-hidden /> Add person<span className="sr-only"> to {title}</span>
            </Link>
          )}
          {items.length > 0 && <RowMenu label={`More for the ${title} section`} items={items} />}
        </div>
      </div>
      {result && !result.ok && <Banner kind="error">{result.error}</Banner>}
    </>
  )
}

/** The "⋯" beside a person: move them up or down within their section. */
export function PersonMenu({ id, name, first, last }: { id: string; name: string; first: boolean; last: boolean }) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [said, setSaid] = useState("")
  const [pending, start] = useTransition()
  const move = (direction: "up" | "down") =>
    start(async () => {
      const r = await moveLeader(id, direction)
      if (!r.ok) setError(r.error)
      else {
        setError(null)
        setSaid(`Moved ${name} ${direction}.`)
        router.refresh()
        // Keep focus on this person's menu button at their new place in the list.
        requestAnimationFrame(() => document.getElementById(`pm-${id}`)?.querySelector<HTMLElement>("button")?.focus())
      }
    })
  const items: MenuItem[] = [
    ...(!first ? [{ label: "Move up", Icon: ArrowUp, onSelect: () => move("up") }] : []),
    ...(!last ? [{ label: "Move down", Icon: ArrowDown, onSelect: () => move("down") }] : []),
  ]
  if (items.length === 0) return null
  return (
    <div id={`pm-${id}`} className={cn("flex shrink-0 items-center gap-2", pending && "opacity-50")}>
      <span role="status" className="sr-only">
        {said}
      </span>
      {error && (
        <span role="alert" className="text-[13px] text-ws-danger">
          {error}
        </span>
      )}
      <RowMenu label={`Move ${name}`} items={items} />
    </div>
  )
}

/** "+ Add a section" at the bottom of the list; turns into a heading you type, like a new block in Notion. */
export function AddSection() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [pending, start] = useTransition()
  const input = useRef<HTMLInputElement>(null)

  function create() {
    const t = title.trim()
    if (!t) {
      setOpen(false)
      return
    }
    start(async () => {
      const r = await createLeadershipSection(t)
      if (!r.ok) return setError(r.error)
      setTitle("")
      setError(null)
      setOpen(false)
      router.refresh()
    })
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="-mx-2.5 mb-12 flex min-h-10 w-[calc(100%+20px)] items-center gap-2 rounded-md px-2.5 text-[15px] text-ws-muted transition-colors hover:bg-ws-hover hover:text-ws-ink"
      >
        <Plus className="h-4 w-4" aria-hidden /> Add a section
      </button>
    )
  }
  return (
    <form
      className="mb-12 border-b border-ws-line pb-2"
      onSubmit={(e) => {
        e.preventDefault()
        create()
      }}
    >
      <label htmlFor="new-section" className="sr-only">
        New section heading
      </label>
      <input
        ref={input}
        id="new-section"
        autoFocus
        value={title}
        maxLength={60}
        disabled={pending}
        placeholder="Section heading, e.g. Past Presidents"
        onChange={(e) => {
          setTitle(e.target.value)
          setError(null)
        }}
        onBlur={() => !pending && create()}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            setTitle("")
            setOpen(false)
          }
        }}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby="new-section-hint"
        className="-ml-1.5 block w-full max-w-md rounded-md bg-ws-page px-1.5 py-0.5 text-lg font-semibold text-ws-ink shadow-[inset_0_0_0_1px_var(--color-ws-line),0_0_0_3px_rgb(95_4_3/0.12)] placeholder:font-normal placeholder:text-ws-muted focus:outline-none"
      />
      <p id="new-section-hint" aria-live="polite" className={cn("mt-1 text-xs", error ? "text-ws-danger" : "text-ws-muted")}>
        {error ?? "Press Enter to add, Escape to cancel."}
      </p>
    </form>
  )
}

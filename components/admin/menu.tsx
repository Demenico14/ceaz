"use client"

import { useEffect, useRef, useState } from "react"
import type { ActionResult } from "@/app/admin/actions"
import { cn } from "@/lib/utils"
import { buttonClass } from "./ui"
import { DotsThree } from "./icons"

/** A question before an action worth a second thought. */
export type Confirm = { title: string; body: string; action: string; danger?: boolean; run: () => Promise<ActionResult> }

/* ------------------------------------------------------------ row menu */

export type MenuItem = { label: string; Icon: React.ComponentType<{ className?: string }>; onSelect: () => void; danger?: boolean; separated?: boolean }

/** A "⋯" button that opens a small menu. Arrow keys move, Escape closes and returns focus. */
export function RowMenu({ label, items }: { label: string; items: MenuItem[] }) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    root.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus()
    const onDown = (e: MouseEvent) => root.current && !root.current.contains(e.target as Node) && setOpen(false)
    window.addEventListener("mousedown", onDown)
    return () => window.removeEventListener("mousedown", onDown)
  }, [open])

  function onKey(e: React.KeyboardEvent) {
    const all = [...(root.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? [])]
    const i = all.indexOf(document.activeElement as HTMLElement)
    if (e.key === "Escape") {
      e.preventDefault()
      setOpen(false)
      trigger.current?.focus()
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault()
      all[(i + (e.key === "ArrowDown" ? 1 : -1) + all.length) % all.length]?.focus()
    } else if (e.key === "Tab") setOpen(false)
  }

  return (
    <div ref={root} className="relative inline-block text-left" onKeyDown={onKey}>
      <button
        ref={trigger}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex h-8 w-8 pointer-coarse:h-11 pointer-coarse:w-11 items-center justify-center rounded-md text-ws-muted hover:bg-ws-hover hover:text-ws-ink aria-expanded:bg-ws-hover"
      >
        <DotsThree weight="bold" className="h-5 w-5" aria-hidden />
        <span className="sr-only">{label}</span>
      </button>
      {open && (
        <div
          role="menu"
          aria-label={label}
          className="ws-pop absolute right-0 top-full z-40 mt-1 w-56 origin-top-right rounded-lg border border-ws-line bg-ws-page p-1 shadow-[0_2px_6px_rgb(0_0_0/0.06),0_16px_36px_-12px_rgb(0_0_0/0.25)]"
          style={{ transformOrigin: "top right" }}
        >
          {items.map(({ label: l, Icon, onSelect, danger, separated }) => (
            <div key={l}>
              {separated && <div role="separator" className="my-1 h-px bg-ws-line" />}
              <button
                type="button"
                role="menuitem"
                tabIndex={-1}
                onClick={() => {
                  setOpen(false)
                  onSelect()
                }}
                className={cn(
                  "flex min-h-8 pointer-coarse:min-h-11 w-full items-center gap-2.5 rounded-md px-2.5 text-left text-sm outline-none hover:bg-ws-hover focus:bg-ws-hover",
                  danger ? "text-ws-danger" : "text-ws-ink",
                )}
              >
                <Icon className={cn("h-4 w-4 shrink-0", danger ? "" : "text-ws-muted")} />
                {l}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------ confirm dialog */

/** A small modal for actions worth a second thought. Native <dialog>: focus is kept inside, Escape cancels. */
export function ConfirmDialog({ confirm, busy, onCancel, onConfirm }: { confirm: Confirm | null; busy: boolean; onCancel: () => void; onConfirm: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (confirm && !d.open) d.showModal()
    if (!confirm && d.open) d.close()
  }, [confirm])
  return (
    <dialog
      ref={ref}
      onClose={onCancel}
      onClick={(e) => e.target === ref.current && onCancel()}
      aria-labelledby="confirm-title"
      className="ws-pop m-auto w-[min(420px,calc(100vw-32px))] rounded-xl border border-ws-line bg-ws-page p-0 text-ws-ink shadow-[0_24px_60px_-20px_rgb(0_0_0/0.35)] backdrop:bg-black/25"
    >
      {confirm && (
        <div className="p-5">
          <h2 id="confirm-title" className="text-[17px] font-semibold text-pretty">{confirm.title}</h2>
          <p className="mt-2 text-sm leading-relaxed text-ws-muted text-pretty">{confirm.body}</p>
          <div className="mt-5 flex justify-end gap-2">
            <button type="button" autoFocus onClick={onCancel} className={buttonClass("outline")}>
              Cancel
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={onConfirm}
              className={buttonClass("primary", confirm.danger ? "bg-ws-danger hover:bg-ws-danger-hover" : undefined)}
            >
              {confirm.action}
            </button>
          </div>
        </div>
      )}
    </dialog>
  )
}


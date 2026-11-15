"use client"

import { forwardRef, useEffect } from "react"
import type { ActionResult } from "@/app/admin/actions"
import { cn } from "@/lib/utils"
import { FavouriteButton } from "./favourite-button"
import { Warning } from "./icons"

/** The outcome of the last save, announced to screen readers and focusable on error. */
export const ResultBanner = forwardRef<HTMLDivElement, { result: ActionResult | null }>(function ResultBanner({ result }, ref) {
  if (!result) return null
  return (
    <div
      ref={ref}
      tabIndex={-1}
      role={result.ok ? "status" : "alert"}
      className={cn(
        "mb-8 flex items-start gap-2 rounded-md px-3.5 py-2.5 text-sm outline-none",
        result.ok ? "bg-ws-live text-ws-live-ink" : "bg-ws-danger-soft text-ws-danger",
      )}
    >
      {!result.ok && <Warning className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />}
      <span>{result.ok ? result.message : result.error}</span>
    </div>
  )
})

/** Sticky bar at the top of an editor: breadcrumb on the left, save state and actions on the right. */
export function EditorBar({
  crumbs,
  state,
  dirty,
  children,
}: {
  crumbs: React.ReactNode
  state: string
  dirty: boolean
  children: React.ReactNode
}) {
  return (
    <div className="sticky top-12 z-20 -mx-5 mb-10 flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-ws-line bg-ws-page/95 px-5 py-2.5 backdrop-blur-[2px] sm:-mx-10 sm:px-10 lg:top-0 lg:-mx-16 lg:px-16">
      <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1 text-sm text-ws-muted">
        {crumbs}
      </nav>
      <span className={cn("text-[13px]", dirty ? "text-ws-check-ink" : "text-ws-muted")} aria-live="polite">
        {state}
      </span>
      <div className="ml-auto flex flex-wrap items-center gap-2">
        <FavouriteButton />
        {children}
      </div>
    </div>
  )
}

/** Warn before leaving a page with unsaved changes. */
export function useUnsavedWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [dirty])
}

/** Ctrl/⌘+S runs the save. */
export function useSaveShortcut(save: () => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault()
        save()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  })
}

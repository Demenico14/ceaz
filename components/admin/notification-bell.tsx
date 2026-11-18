"use client"

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { getNotifications, markNotificationsRead, type Notice } from "@/app/admin/actions"
import { cn } from "@/lib/utils"
import { shortDate } from "./ui"
import { Bell, EnvelopeSimple, IdentificationCard } from "./icons"

/* One shared poller for every bell on the page (sidebar and phone bar). */
type State = { unread: number; items: Notice[]; loaded: boolean }
let state: State = { unread: 0, items: [], loaded: false }
const listeners = new Set<() => void>()
let timer: ReturnType<typeof setInterval> | null = null
const POLL_MS = 60_000

function emit(next: State) {
  state = next
  for (const l of listeners) l()
}
async function refresh() {
  try {
    const data = await getNotifications()
    if (data) emit({ ...data, loaded: true })
  } catch {
    // Offline or signed out: keep what we have; the next poll tries again.
  }
}
function subscribe(cb: () => void) {
  listeners.add(cb)
  if (listeners.size === 1) {
    void refresh()
    timer = setInterval(() => document.visibilityState === "visible" && void refresh(), POLL_MS)
    document.addEventListener("visibilitychange", onVisible)
  }
  return () => {
    listeners.delete(cb)
    if (listeners.size === 0) {
      if (timer) clearInterval(timer)
      timer = null
      document.removeEventListener("visibilitychange", onVisible)
    }
  }
}
function onVisible() {
  if (document.visibilityState === "visible") void refresh()
}
const getState = () => state
const serverState: State = { unread: 0, items: [], loaded: false }

/**
 * The notification bell: new membership applications and contact messages.
 * Checks every minute while the tab is open; opening it marks everything as
 * seen (items stay highlighted until it closes). The tab title shows the count.
 */
export function NotificationBell({ align = "left" }: { align?: "left" | "right" }) {
  const s = useSyncExternalStore(subscribe, getState, () => serverState)
  const [open, setOpen] = useState(false)
  const [shown, setShown] = useState<Notice[] | null>(null)
  const panelId = useId()
  const root = useRef<HTMLDivElement>(null)
  const path = usePathname()

  // Close when moving to another page.
  const [lastPath, setLastPath] = useState(path)
  if (path !== lastPath) {
    setLastPath(path)
    setOpen(false)
  }

  // "(3) Home · CEAZ dashboard" while there's something new.
  useEffect(() => {
    const base = document.title.replace(/^\(\d+\)\s/, "")
    document.title = s.unread > 0 ? `(${s.unread}) ${base}` : base
  }, [s.unread, path])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    const onDown = (e: MouseEvent) => root.current && !root.current.contains(e.target as Node) && setOpen(false)
    window.addEventListener("keydown", onKey)
    window.addEventListener("mousedown", onDown)
    return () => {
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("mousedown", onDown)
    }
  }, [open])

  function toggle() {
    if (open) {
      setOpen(false)
      return
    }
    // Keep this view's unread highlights while it's open, then mark all as seen.
    setShown(s.items)
    setOpen(true)
    if (s.unread > 0) {
      void markNotificationsRead().then(() => emit({ ...state, unread: 0, items: state.items.map((i) => ({ ...i, unread: false })) }))
    }
  }

  const items = open ? (shown ?? s.items) : s.items

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls={panelId}
        className="relative inline-flex h-9 w-9 pointer-coarse:h-11 pointer-coarse:w-11 items-center justify-center rounded-md text-ws-muted hover:bg-ws-hover hover:text-ws-ink"
      >
        <Bell className="h-[19px] w-[19px]" aria-hidden />
        <span className="sr-only">Notifications{s.unread > 0 ? `, ${s.unread} new` : ""}</span>
        {s.unread > 0 && (
          <span
            aria-hidden
            className="ws-bell-dot absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-primary px-1 text-[11px] font-semibold leading-none text-primary-foreground tabular-nums ring-2 ring-ws-side"
          >
            {s.unread > 9 ? "9+" : s.unread}
          </span>
        )}
      </button>
      <span className="sr-only" aria-live="polite">
        {s.loaded && s.unread > 0 ? `${s.unread} new ${s.unread === 1 ? "notification" : "notifications"}` : ""}
      </span>

      {open && (
        <div
          id={panelId}
          role="region"
          aria-label="Notifications"
          className={cn(
            "ws-pop absolute top-11 z-[60] w-[min(360px,calc(100vw-24px))] overflow-hidden rounded-xl border border-ws-line bg-ws-page text-left shadow-[0_2px_6px_rgb(0_0_0/0.06),0_20px_44px_-16px_rgb(0_0_0/0.28)]",
            align === "right" ? "right-0" : "left-0",
          )}
        >
          <p className="border-b border-ws-line px-4 py-3 text-[15px] font-semibold">Notifications</p>
          {items.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-ws-muted">
              Nothing yet. New membership applications and contact messages will appear here.
            </p>
          ) : (
            <ul className="max-h-[60vh] divide-y divide-ws-line overflow-y-auto">
              {items.map((n) => (
                <li key={n.id}>
                  <Link href={n.href} className={cn("ws-focus-inset flex gap-3 px-4 py-3 hover:bg-ws-hover active:bg-ws-press", n.unread && "bg-ws-select/50")}>
                    <span
                      aria-hidden
                      className={cn(
                        "mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full",
                        n.kind === "application" ? "bg-ws-select text-primary" : "bg-ws-side text-ws-muted",
                      )}
                    >
                      {n.kind === "application" ? <IdentificationCard className="h-4 w-4" /> : <EnvelopeSimple className="h-4 w-4" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[14px] font-medium leading-snug">
                        {n.title}
                        {n.unread && <span className="sr-only"> (new)</span>}
                      </span>
                      <span className="mt-0.5 block truncate text-[13px] text-ws-muted">
                        {n.detail} · {shortDate(n.at, { relative: true })}
                      </span>
                    </span>
                    {n.unread && <span aria-hidden className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary" />}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <div className="flex border-t border-ws-line text-[13px]">
            <Link href="/admin/applications" className="ws-focus-inset flex-1 px-4 py-2.5 text-center text-ws-muted hover:bg-ws-hover hover:text-ws-ink">
              Applications
            </Link>
            <Link href="/admin/messages" className="ws-focus-inset flex-1 border-l border-ws-line px-4 py-2.5 text-center text-ws-muted hover:bg-ws-hover hover:text-ws-ink">
              Messages
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}

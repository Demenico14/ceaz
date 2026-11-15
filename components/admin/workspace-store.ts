"use client"

import { useSyncExternalStore } from "react"

/**
 * Per-person conveniences kept in this browser: recently opened pages (shown
 * in ⌘K search) and favourites (shown in the sidebar). Nothing here is
 * important data, so if storage is blocked the dashboard just works without.
 */
export type PageRef = { href: string; title: string }

const KEYS = { recent: "ceaz-ws-recent", favourites: "ceaz-ws-favourites", collapsed: "ceaz-ws-sidebar-hidden" } as const
type Key = keyof typeof KEYS

const listeners = new Set<() => void>()
const cache = new Map<Key, unknown>()

function read<T>(key: Key, fallback: T): T {
  if (cache.has(key)) return cache.get(key) as T
  let value = fallback
  try {
    const raw = localStorage.getItem(KEYS[key])
    if (raw) value = JSON.parse(raw) as T
  } catch {
    // Storage blocked or bad data: use the fallback.
  }
  cache.set(key, value)
  return value
}
function write(key: Key, value: unknown) {
  cache.set(key, value)
  try {
    localStorage.setItem(KEYS[key], JSON.stringify(value))
  } catch {
    // Not saved, but the change still applies for this visit.
  }
  for (const l of listeners) l()
}
function subscribe(cb: () => void) {
  listeners.add(cb)
  const onStorage = (e: StorageEvent) => {
    const key = (Object.keys(KEYS) as Key[]).find((k) => KEYS[k] === e.key)
    if (key) {
      cache.delete(key)
      cb()
    }
  }
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(cb)
    window.removeEventListener("storage", onStorage)
  }
}

const EMPTY: PageRef[] = []

export function useRecent(): PageRef[] {
  return useSyncExternalStore(subscribe, () => read<PageRef[]>("recent", EMPTY), () => EMPTY)
}
export function useFavourites(): PageRef[] {
  return useSyncExternalStore(subscribe, () => read<PageRef[]>("favourites", EMPTY), () => EMPTY)
}
export function useSidebarHidden(): boolean {
  return useSyncExternalStore(subscribe, () => read<boolean>("collapsed", false), () => false)
}

export function rememberVisit(page: PageRef) {
  const list = read<PageRef[]>("recent", EMPTY).filter((p) => p.href !== page.href)
  write("recent", [page, ...list].slice(0, 8))
}
export function toggleFavourite(page: PageRef) {
  const list = read<PageRef[]>("favourites", EMPTY)
  write("favourites", list.some((p) => p.href === page.href) ? list.filter((p) => p.href !== page.href) : [...list, page].slice(0, 12))
}
export function setSidebarHidden(hidden: boolean) {
  write("collapsed", hidden)
}

/** The current page's name, from its main heading ("Edit news story: X" becomes "X"). */
export function currentPageTitle(): string {
  const h1 = document.querySelector("#main h1")?.textContent?.trim() ?? ""
  const fromTitle = document.title.replace(/^\(\d+\)\s/, "").replace(/\s·\s.*$/, "")
  return (h1.replace(/^Edit [^:]+:\s*/, "").replace(/^Edit\s+/, "") || fromTitle || "Untitled").slice(0, 80)
}

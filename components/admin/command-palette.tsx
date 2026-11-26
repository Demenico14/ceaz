"use client"

import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react"
import { usePathname, useRouter } from "next/navigation"
import { searchDashboard, type SearchHit } from "@/app/admin/actions"
import { cn } from "@/lib/utils"
import { currentPageTitle, rememberVisit, useRecent } from "./workspace-store"
import { ClockCounterClockwise, CircleNotch, FileText, MagnifyingGlass, Plus } from "./icons"

/** Opens search from anywhere (the sidebar's Search button uses this). */
export function openSearch() {
  window.dispatchEvent(new Event("ceaz:search"))
}

/** "⌘K" on a Mac, "Ctrl K" elsewhere. */
const noop = () => () => {}
export function useShortcutLabel(key: string) {
  const mac = useSyncExternalStore(noop, () => /Mac|iPhone|iPad/.test(navigator.platform), () => true)
  return mac ? `⌘${key}` : `Ctrl ${key}`
}

type Item = { id: string; group: string; title: string; detail?: string; href: string; Icon: typeof FileText }

const pages = (isAdmin: boolean) =>
  [
    ["Home", "/admin"],
    ["Settings", "/admin/settings", "account tour password two-step people audit contact legal"],
    ["Applications", "/admin/applications"],
    ["Messages", "/admin/messages"],
    ["Registrations", "/admin/registrations", "event bookings attendees sign up rsvp places"],
    ["Contacts", "/admin/contacts"],
    ["News", "/admin/news"],
    ["Events", "/admin/events"],
    ["CBA library", "/admin/documents", "documents circulars agreements pdf statutory instruments"],
    ["Wages", "/admin/wages", "minimum wages schedules grades"],
    ["Membership fees", "/admin/membership-fees", "annual fees subscriptions prices usd zig"],
    ["FAQs", "/admin/faqs"],
    ["Leadership", "/admin/leadership", "president executive secretariat"],
    ["Partners", "/admin/partners", "working with logos nec cipf haz tbcz roaz emcoz"],
    ["Legal pages", "/admin/legal", "privacy terms cookies"],
    ["Conditions summary", "/admin/conditions", "hours overtime leave levies nec deductions exemptions"],
    ["Contact details", "/admin/contact-details", "phone email address office hours dpo potraz licence map"],
    ...(isAdmin
      ? [
          ["People", "/admin/people"],
          ["Audit log", "/admin/activity"],
        ]
      : []),
  ] as [string, string, string?][]

const creates: [string, string][] = [
  ["Write a news story", "/admin/news/new"],
  ["Add a document or NEC circular", "/admin/documents/new"],
  ["Add an event", "/admin/events/new"],
  ["Type in new wages", "/admin/wages/new"],
]

/**
 * Quick search: press ⌘K (Ctrl K) or the sidebar's Search button, type a few
 * words, press Enter. Empty, it shows recent pages and the common jobs, so it
 * is useful before you know what to type.
 */
export function CommandPalette({ isAdmin }: { isAdmin: boolean }) {
  const router = useRouter()
  const path = usePathname()
  const recent = useRecent()
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const listId = useId()
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState("")
  const [found, setFound] = useState<{ term: string; hits: SearchHit[] }>({ term: "", hits: [] })
  const term = q.trim()
  const hits = useMemo(() => (term.length >= 2 && found.term === term ? found.hits : []), [term, found])
  const loading = term.length >= 2 && found.term !== term
  const [active, setActive] = useState(0)

  // Remember each page visited, for "Recent".
  useEffect(() => {
    if (path.endsWith("/new")) return
    const t = setTimeout(() => rememberVisit({ href: path, title: currentPageTitle() }), 400)
    return () => clearTimeout(t)
  }, [path])

  // ⌘K / Ctrl K, and the Search button.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    const onOpen = () => setOpen(true)
    window.addEventListener("keydown", onKey)
    window.addEventListener("ceaz:search", onOpen)
    return () => {
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("ceaz:search", onOpen)
    }
  }, [])

  useEffect(() => {
    const d = dialog.current
    if (!d) return
    if (open && !d.open) {
      d.showModal()
      input.current?.focus()
    }
    if (!open && d.open) d.close()
  }, [open])

  // Search the database as you type (a short pause first).
  useEffect(() => {
    if (term.length < 2) return
    let live = true
    const t = setTimeout(async () => {
      const r = await searchDashboard(term).catch(() => [] as SearchHit[])
      if (live) setFound({ term, hits: r })
    }, 200)
    return () => {
      live = false
      clearTimeout(t)
    }
  }, [term])

  const items: Item[] = useMemo(() => {
    const lower = term.toLowerCase()
    const match = (s: string) => !lower || s.toLowerCase().includes(lower)
    const out: Item[] = []
    if (!lower) {
      recent
        .filter((r) => r.href !== path)
        .slice(0, 5)
        .forEach((r) => out.push({ id: `r${r.href}`, group: "Recent", title: r.title, href: r.href, Icon: ClockCounterClockwise }))
    }
    creates.filter(([t]) => match(t)).forEach(([t, href]) => out.push({ id: `c${href}`, group: "Start something", title: t, href, Icon: Plus }))
    pages(isAdmin)
      .filter(([t, , words]) => match(t) || Boolean(lower && words?.includes(lower)))
      .forEach(([t, href]) => out.push({ id: `p${href}`, group: "Go to", title: t, href, Icon: FileText }))
    hits.forEach((h, i) => out.push({ id: `h${i}${h.href}`, group: h.kind, title: h.title, detail: h.detail, href: h.href, Icon: FileText }))
    return out
  }, [term, recent, hits, isAdmin, path])

  // Keep the highlight on something that exists.
  const current = Math.min(active, Math.max(0, items.length - 1))

  function go(item: Item | undefined) {
    if (!item) return
    setOpen(false)
    router.push(item.href)
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault()
      const next = (current + (e.key === "ArrowDown" ? 1 : -1) + items.length) % Math.max(1, items.length)
      setActive(next)
      document.getElementById(`${listId}-${next}`)?.scrollIntoView({ block: "nearest" })
    } else if (e.key === "Enter") {
      e.preventDefault()
      go(items[current])
    }
  }

  let lastGroup = ""
  return (
    <dialog
      ref={dialog}
      aria-label="Search the dashboard"
      onClose={() => {
        setOpen(false)
        setQ("")
        setActive(0)
      }}
      onClick={(e) => e.target === dialog.current && setOpen(false)}
      className="ws-pop mx-auto mt-[12vh] w-[min(620px,calc(100vw-24px))] overflow-hidden rounded-xl border border-ws-line bg-ws-page p-0 text-ws-ink shadow-[0_2px_6px_rgb(0_0_0/0.06),0_28px_64px_-20px_rgb(0_0_0/0.35)] backdrop:bg-black/25"
    >
      <div className="flex items-center gap-3 border-b border-ws-line px-4">
        {loading ? (
          <CircleNotch className="h-5 w-5 shrink-0 animate-spin text-ws-muted" aria-hidden />
        ) : (
          <MagnifyingGlass className="h-5 w-5 shrink-0 text-ws-muted" aria-hidden />
        )}
        <input
          ref={input}
          value={q}
          onChange={(e) => {
            setQ(e.target.value)
            setActive(0)
          }}
          onKeyDown={onKeyDown}
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={items[current] ? `${listId}-${current}` : undefined}
          aria-autocomplete="list"
          aria-label="Search or jump to"
          placeholder="Search documents, stories, people… (a title, name, S.I. number or reference)"
          className="ws-focus-none h-14 w-full bg-transparent text-[17px] placeholder:text-ws-muted focus:outline-none"
        />
      </div>

      <ul id={listId} role="listbox" aria-label="Results" className="max-h-[min(60vh,440px)] overflow-y-auto p-1.5">
        {items.length === 0 && (
          <li role="presentation" className="px-3 py-8 text-center text-sm text-ws-muted">
            {loading ? "Searching…" : `Nothing found for "${q.trim()}". Try a shorter word, a name or a reference.`}
          </li>
        )}
        {items.map((item, i) => {
          const heading = item.group !== lastGroup ? item.group : null
          lastGroup = item.group
          return (
            <li key={item.id} role="presentation">
              {heading && (
                <p role="presentation" className="px-2.5 pb-1 pt-2.5 text-xs font-semibold text-ws-muted">
                  {heading}
                </p>
              )}
              <div
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === current}
                onMouseMove={() => i !== current && setActive(i)}
                onClick={() => go(item)}
                className={cn(
                  "flex min-h-10 pointer-coarse:min-h-11 cursor-pointer items-center gap-3 rounded-md px-2.5 py-1.5",
                  i === current && "bg-ws-hover",
                )}
              >
                <item.Icon className="h-4 w-4 shrink-0 text-ws-muted" aria-hidden />
                <span className="min-w-0 flex-1 truncate text-[15px]">{item.title}</span>
                {item.detail && <span className="shrink-0 truncate text-[13px] text-ws-muted">{item.detail}</span>}
              </div>
            </li>
          )
        })}
      </ul>

      <p className="flex flex-wrap gap-x-4 gap-y-1 border-t border-ws-line bg-ws-side px-4 py-2 text-xs text-ws-muted">
        <span>
          <Kbd>↑</Kbd> <Kbd>↓</Kbd> to move
        </span>
        <span>
          <Kbd>Enter</Kbd> to open
        </span>
        <span>
          <Kbd>Esc</Kbd> to close
        </span>
      </p>
    </dialog>
  )
}

export function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="inline-grid min-w-5 place-items-center rounded border border-ws-line bg-ws-page px-1 font-sans text-[11px] leading-[18px] text-ws-muted">
      {children}
    </kbd>
  )
}

"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import Image from "next/image"
import { usePathname } from "next/navigation"
import type { Staff } from "@/lib/admin/session"
import { signOut } from "@/app/admin/actions"
import { cn } from "@/lib/utils"
import { NavLink } from "./nav-link"
import { NotificationBell } from "./notification-bell"
import { Kbd, openSearch, useShortcutLabel } from "./command-palette"
import { setSidebarHidden, toggleFavourite, useFavourites, useSidebarHidden } from "./workspace-store"
import {
  AddressBook,
  ArrowSquareOut,
  Books,
  CalendarBlank,
  CaretDoubleLeft,
  CaretDoubleRight,
  ClipboardText,
  Gear,
  EnvelopeSimple,
  Coins,
  House,
  IdentificationCard,
  Lifebuoy,
  List,
  Lock,
  MagnifyingGlass,
  Star,
  Tag,
  Newspaper,
  Question,
  SignOut,
  User,
  Handshake,
  X,
} from "./icons"

type Item = { href: string; label: string; Icon: typeof Newspaper; adminOnly?: boolean; count?: "applications" | "messages" }

/**
 * Sidebar order, most-used first: what's come in from members, then the
 * website's pages, then the Labour Desk. Settings sits at the foot, beside
 * the account, as in Notion.
 */
const sections: { title: string; items: Item[] }[] = [
  {
    title: "Members",
    items: [
      { href: "/admin/applications", label: "Applications", Icon: IdentificationCard, count: "applications" },
      { href: "/admin/messages", label: "Messages", Icon: EnvelopeSimple, count: "messages" },
      { href: "/admin/registrations", label: "Registrations", Icon: ClipboardText },
      { href: "/admin/contacts", label: "Contacts", Icon: AddressBook },
      { href: "/admin/membership-fees", label: "Membership fees", Icon: Tag, adminOnly: true },
    ],
  },
  {
    title: "Content",
    items: [
      { href: "/admin/news", label: "News", Icon: Newspaper },
      { href: "/admin/events", label: "Events", Icon: CalendarBlank },
      { href: "/admin/faqs", label: "FAQs", Icon: Question },
      { href: "/admin/leadership", label: "Leadership", Icon: User },
      { href: "/admin/partners", label: "Partners", Icon: Handshake, adminOnly: true },
    ],
  },
  {
    title: "Labour Desk",
    items: [
      { href: "/admin/documents", label: "CBA library", Icon: Books },
      { href: "/admin/wages", label: "Wages", Icon: Coins },
      { href: "/admin/conditions", label: "Conditions", Icon: ClipboardText, adminOnly: true },
    ],
  },
]

/** Pages that live inside Settings. */
const settingsPages = ["/admin/contact-details", "/admin/legal", "/admin/people", "/admin/activity"]

/** True on wide screens (lg and up), where the sidebar is always shown. */
const WIDE = "(min-width: 1024px)"
function subscribeWide(cb: () => void) {
  const mq = window.matchMedia(WIDE)
  mq.addEventListener("change", cb)
  return () => mq.removeEventListener("change", cb)
}
const isWide = () => window.matchMedia(WIDE).matches

/**
 * Workspace sidebar: the content types as pages. On phones it folds behind a
 * menu button and opens over the page as a dialog: while closed it is inert
 * (out of the keyboard and screen-reader order); while open, focus moves into
 * it, the page behind is inert, and closing returns focus to the menu button.
 */
export function Sidebar({ staff, newApplications, newMessages }: { staff: Staff; newApplications: number; newMessages: number }) {
  const [open, setOpen] = useState(false)
  const wide = useSyncExternalStore(subscribeWide, isWide, () => true)
  const hidden = useSidebarHidden()
  const favourites = useFavourites()
  const searchKey = useShortcutLabel("K")
  const hideKey = useShortcutLabel("\\")
  const showButton = useRef<HTMLButtonElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const drawer = useRef<HTMLElement>(null)
  const path = usePathname()
  // Close the drawer after moving to another page.
  const [lastPath, setLastPath] = useState(path)
  if (path !== lastPath) {
    setLastPath(path)
    setOpen(false)
  }
  // Phone drawer as a dialog: focus in, page behind inert, Escape closes, focus back on close.
  const drawerOpen = open && !wide
  useEffect(() => {
    if (!drawerOpen) return
    const behind = [document.getElementById("main"), document.getElementById("ws-phone-bar")].filter(Boolean) as HTMLElement[]
    for (const el of behind) el.inert = true
    // First control that is actually shown (the desktop-only bell is hidden here).
    const first = [...(drawer.current?.querySelectorAll<HTMLElement>("a, button") ?? [])].find((el) => el.offsetParent !== null)
    first?.focus()
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    window.addEventListener("keydown", onKey)
    const button = menuButton.current
    return () => {
      window.removeEventListener("keydown", onKey)
      for (const el of behind) el.inert = false
      button?.focus()
    }
  }, [drawerOpen])
  // ⌘\ hides or shows the sidebar on wide screens, as in Notion.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "\\" && window.matchMedia(WIDE).matches) {
        e.preventDefault()
        setSidebarHidden(!hidden)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [hidden])
  const collapsed = wide && hidden

  // Growing to desktop width with the drawer open: just close it.
  if (open && wide) setOpen(false)

  const close = () => setOpen(false)
  const icon = "h-[18px] w-[18px] shrink-0 text-ws-muted"

  return (
    <>
      {/* Phone bar */}
      <header id="ws-phone-bar" className="sticky top-0 z-30 flex h-12 items-center gap-2 border-b border-ws-line bg-ws-page px-3 lg:hidden">
        <button
          ref={menuButton}
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={open}
          aria-controls="ws-sidebar"
          className="inline-flex h-9 w-9 pointer-coarse:h-11 pointer-coarse:w-11 items-center justify-center rounded-md hover:bg-ws-hover"
        >
          <List className="h-5 w-5" aria-hidden />
          <span className="sr-only">Open menu</span>
        </button>
        <span className="text-[15px] font-semibold">CEAZ dashboard</span>
        <div className="ml-auto">
          <NotificationBell align="right" />
        </div>
      </header>

      {open && <div className="fixed inset-0 z-40 bg-black/20 lg:hidden" onClick={close} aria-hidden />}

      {/* Wide screens with the sidebar hidden: one button brings it back. */}
      {collapsed && (
        <button
          ref={showButton}
          type="button"
          onClick={() => setSidebarHidden(false)}
          title={`Show sidebar (${hideKey})`}
          className="fixed left-3 top-3 z-30 hidden h-9 items-center gap-1.5 rounded-md bg-ws-page/90 px-2.5 text-sm text-ws-muted border border-ws-line shadow-[0_2px_8px_-2px_rgb(0_0_0/0.12)] hover:bg-ws-hover hover:text-ws-ink lg:inline-flex"
        >
          <CaretDoubleRight className="h-4 w-4" aria-hidden /> Menu
          <span className="sr-only"> (show sidebar)</span>
        </button>
      )}

      <nav
        ref={drawer}
        id="ws-sidebar"
        aria-label="Dashboard"
        // Closed on a phone: off-screen AND out of the tab order and accessibility tree.
        inert={(!wide && !open) || collapsed}
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-ws-side px-2.5 py-3 transition-transform duration-200 ease-out motion-reduce:transition-none lg:sticky lg:top-0 lg:z-30 lg:h-dvh lg:translate-x-0",
          collapsed && "lg:hidden",
          open ? "translate-x-0 shadow-[0_8px_32px_rgb(0_0_0/0.16)]" : "-translate-x-full",
        )}
      >
        <div className="mb-2 flex items-center gap-2.5 px-2 py-1.5">
          <Image src="/brand/ceaz-mark.png" alt="" width={28} height={28} className="rounded" />
          <div className="min-w-0 leading-tight">
            <p className="truncate text-[15px] font-semibold">CEAZ</p>
            <p className="truncate text-xs text-ws-muted">Website content</p>
          </div>
          <div className="ml-auto hidden items-center lg:flex">
            <NotificationBell />
            <button
              type="button"
              onClick={() => {
                setSidebarHidden(true)
                requestAnimationFrame(() => showButton.current?.focus())
              }}
              title={`Hide sidebar (${hideKey})`}
              className="inline-flex h-9 w-8 items-center justify-center rounded-md text-ws-muted hover:bg-ws-hover hover:text-ws-ink"
            >
              <CaretDoubleLeft className="h-4 w-4" aria-hidden />
              <span className="sr-only">Hide sidebar</span>
            </button>
          </div>
          <button
            type="button"
            onClick={close}
            className="ml-auto inline-flex h-8 w-8 pointer-coarse:h-11 pointer-coarse:w-11 items-center justify-center rounded-md hover:bg-ws-hover lg:hidden"
          >
            <X className="h-4 w-4" aria-hidden />
            <span className="sr-only">Close menu</span>
          </button>
        </div>

        {/* Only the menu scrolls, so the bell's panel can open over the page.
            The top padding leaves room for the first item's focus ring. */}
        <div className="-mx-2.5 min-h-0 flex-1 overflow-y-auto px-2.5 pb-3 pt-1">
        <ul className="space-y-0.5">
          <li>
            <NavLink href="/admin" exact onNavigate={close}>
              <House className={icon} aria-hidden /> Home
            </NavLink>
          </li>
          <li>
            <button
              type="button"
              onClick={() => {
                close()
                openSearch()
              }}
              className="flex min-h-9 pointer-coarse:min-h-11 w-full items-center gap-2.5 rounded-md px-2.5 text-[15px] text-ws-ink/85 hover:bg-ws-hover active:bg-ws-press"
            >
              <MagnifyingGlass className={icon} aria-hidden /> Search
              <span className="ml-auto hidden lg:inline" aria-hidden>
                <Kbd>{searchKey}</Kbd>
              </span>
            </button>
          </li>
        </ul>

        {favourites.length > 0 && (
          <>
            <p className="mb-1 mt-5 px-2.5 text-xs font-semibold text-ws-muted">Favourites</p>
            <ul className="space-y-0.5">
              {favourites.map((f) => (
                <li key={f.href} className="group/fav relative">
                  <NavLink href={f.href} exact onNavigate={close}>
                    <Star weight="fill" className="h-[18px] w-[18px] shrink-0 text-ws-muted" aria-hidden />
                    <span className="truncate pr-6">{f.title}</span>
                  </NavLink>
                  <button
                    type="button"
                    onClick={() => toggleFavourite(f)}
                    className="absolute right-1 top-1/2 inline-flex h-7 w-7 pointer-coarse:h-11 pointer-coarse:w-11 -translate-y-1/2 items-center justify-center rounded text-ws-muted opacity-0 hover:bg-ws-hover hover:text-ws-ink focus-visible:opacity-100 group-hover/fav:opacity-100 pointer-coarse:opacity-100"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden />
                    <span className="sr-only">Remove {f.title} from favourites</span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}

        {sections.map((section) => (
          <div key={section.title}>
            <p className="mb-1 mt-5 px-2.5 text-xs font-semibold text-ws-muted">{section.title}</p>
            <ul className="space-y-0.5">
              {section.items.map(({ href, label, Icon, adminOnly, count }) => (
                <li key={href}>
                  <NavLink href={href} onNavigate={close}>
                    <Icon className={icon} aria-hidden /> {label}
                    {count && <NewCount n={count === "applications" ? newApplications : newMessages} />}
                    {adminOnly && !staff.isAdmin && (
                      <>
                        <Lock className="ml-auto h-3.5 w-3.5 text-ws-muted" aria-hidden />
                        <span className="sr-only"> (read only)</span>
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
        </div>
        <div className="shrink-0 space-y-0.5 border-t border-ws-line pt-3">
          <NavLink href="/admin/help" onNavigate={close}>
            <Lifebuoy className={icon} aria-hidden /> Help
          </NavLink>
          <NavLink href="/admin/settings" also={settingsPages} onNavigate={close}>
            <Gear className={icon} aria-hidden /> Settings
          </NavLink>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-9 pointer-coarse:min-h-11 items-center gap-2.5 rounded-md px-2.5 text-[15px] text-ws-ink/85 hover:bg-ws-hover active:bg-ws-press"
          >
            <ArrowSquareOut className={icon} aria-hidden /> View the website
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          <div className="flex items-center gap-2.5 px-2.5 py-2">
            <span
              aria-hidden
              className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ws-select text-xs font-semibold text-primary"
            >
              {initials(staff.name)}
            </span>
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-sm font-medium">{staff.name}</p>
              <p className="truncate text-xs text-ws-muted">{staff.isSuperAdmin ? "Super admin · manages people" : staff.isAdmin ? "Admin · publishes" : "Editor · writes drafts"}</p>
            </div>
            <form action={signOut}>
              <button
                type="submit"
                className="inline-flex h-8 w-8 pointer-coarse:h-11 pointer-coarse:w-11 items-center justify-center rounded-md text-ws-muted hover:bg-ws-hover hover:text-ws-ink"
              >
                <SignOut className="h-4 w-4" aria-hidden />
                <span className="sr-only">Sign out</span>
              </button>
            </form>
          </div>
        </div>
      </nav>
    </>
  )
}

/** Count of new items beside a sidebar entry. */
function NewCount({ n }: { n: number }) {
  if (n <= 0) return null
  return (
    <span className="ml-auto rounded bg-primary px-1.5 text-xs font-semibold leading-5 text-primary-foreground tabular-nums">
      {n}
      <span className="sr-only"> new</span>
    </span>
  )
}

function initials(name: string) {
  const parts = name.replace(/@.*/, "").split(/[\s._-]+/).filter(Boolean)
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "C"
}

"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronDown, Menu, X } from "@/components/site/icons"
import { mainNav, type NavGroup } from "@/content/navigation"
import { cn } from "@/lib/utils"
import { site } from "@/content/site"
import { Logo } from "./logo"
import { FacebookLink } from "./facebook-link"

function isActive(pathname: string, group: NavGroup) {
  if (pathname === group.href || pathname.startsWith(group.href + "/")) return true
  return group.children?.some((c) => pathname === c.href || pathname.startsWith(c.href + "/")) ?? false
}

/**
 * Solid maroon header carrying the white CEAZ logo. Desktop: disclosure
 * dropdowns (Escape returns focus to the trigger; they close when focus or a
 * click leaves them). Mobile: a drawer that slides in from the right, beside
 * its button, and keeps focus inside while open (the page behind is inert).
 * Animations are CSS only, to keep client JavaScript small.
 */
export function SiteHeader() {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [openGroup, setOpenGroup] = useState<string | null>(null)
  const navRef = useRef<HTMLDivElement>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const menuBtnRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  // Close menus when the route changes.
  const [lastPath, setLastPath] = useState(pathname)
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setMenuOpen(false)
    setOpenGroup(null)
  }

  useEffect(() => {
    if (!openGroup) return
    const onDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenGroup(null)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      // Return focus to the trigger so keyboard users aren't left on a hidden link.
      navRef.current
        ?.querySelector<HTMLButtonElement>(`[aria-controls="nav-${openGroup.toLowerCase().replace(/\W+/g, "-")}"]`)
        ?.focus()
      setOpenGroup(null)
    }
    document.addEventListener("mousedown", onDown)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [openGroup])

  useEffect(() => {
    if (!menuOpen) return
    const btn = menuBtnRef.current
    document.body.style.overflow = "hidden"
    // Keep focus inside the drawer: everything behind it becomes inert.
    const behind = Array.from(document.querySelectorAll<HTMLElement>("body > *")).filter(
      (el) => el.id !== "mobile-menu" && el.id !== "mobile-menu-scrim" && el.tagName !== "SCRIPT",
    )
    const inertEls = behind
    inertEls.forEach((el) => el.setAttribute("inert", ""))
    closeBtnRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false)
    document.addEventListener("keydown", onKey)
    return () => {
      inertEls.forEach((el) => el.removeAttribute("inert"))
      document.body.style.overflow = ""
      document.removeEventListener("keydown", onKey)
      btn?.focus()
    }
  }, [menuOpen])

  const tone = "text-inverse-foreground"

  return (
    <>
      <header
        className={cn(
          "inverse fixed inset-x-0 top-0 z-50 bg-inverse text-inverse-foreground transition-shadow duration-300",
          scrolled && "shadow-[0_6px_20px_-10px_rgb(35_26_25/0.55)]",
        )}
      >
        {/* Inside the header landmark, so all content sits in a landmark (WCAG best practice). */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:text-foreground"
        >
          Skip to main content
        </a>
        <div
          ref={navRef}
          className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-6 lg:h-20 lg:px-8"
        >
          <Logo className={tone} priority />

          <nav aria-label="Main" className="hidden xl:block">
            <ul className="flex items-center gap-1 2xl:gap-2">
              {mainNav.map((group) => {
                const active = isActive(pathname, group)
                const linkCls = cn(
                  "relative flex min-h-11 items-center gap-1 whitespace-nowrap rounded-md px-2.5 text-[15px] font-medium transition-colors duration-200 hover:bg-white/10",
                  active
                    ? "text-white after:absolute after:inset-x-2.5 after:bottom-1 after:h-0.5 after:rounded-full after:bg-white"
                    : "text-inverse-muted hover:text-white",
                )
                if (!group.children) {
                  return (
                    <li key={group.label}>
                      <Link href={group.href} className={linkCls} aria-current={active ? "page" : undefined}>
                        {group.label}
                      </Link>
                    </li>
                  )
                }
                const open = openGroup === group.label
                const panelId = `nav-${group.label.toLowerCase().replace(/\W+/g, "-")}`
                return (
                  <li
                    key={group.label}
                    className="relative"
                    onBlur={(e) => {
                      // Close when keyboard focus moves outside this menu.
                      if (open && !e.currentTarget.contains(e.relatedTarget as Node | null)) setOpenGroup(null)
                    }}
                  >
                    <button
                      type="button"
                      className={linkCls}
                      aria-expanded={open}
                      aria-controls={panelId}
                      onClick={() => setOpenGroup(open ? null : group.label)}
                    >
                      {group.label}
                      <ChevronDown
                        aria-hidden
                        className={cn("h-3.5 w-3.5 transition-transform duration-200 ease-out", open && "rotate-180")}
                      />
                    </button>
                    <div
                      id={panelId}
                      hidden={!open}
                      className="animate-in fade-in slide-in-from-top-1 absolute top-full left-1/2 mt-2 w-80 -translate-x-1/2 rounded-lg bg-card p-2 text-foreground shadow-raised duration-200 ease-out"
                    >
                      <ul>
                        {group.children.map((c) => (
                          <li key={c.href + c.label}>
                            <Link
                              href={c.href}
                              aria-current={pathname === c.href ? "page" : undefined}
                              className="block rounded-md px-4 py-3 text-foreground transition-colors hover:bg-tint aria-[current=page]:bg-tint"
                            >
                              <span className="block text-[15px] font-medium">{c.label}</span>
                              {c.description && (
                                <span className="mt-0.5 block text-sm text-muted-foreground">{c.description}</span>
                              )}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </li>
                )
              })}
            </ul>
          </nav>

          <div className={cn("flex items-center gap-2", tone)}>
            {site.social.facebook && <FacebookLink className="hidden sm:inline-flex" />}
            <Link
              href="/membership#apply"
              className="hidden min-h-11 items-center whitespace-nowrap rounded-md bg-white px-5 text-[15px] font-semibold text-primary transition-colors hover:bg-tint md:inline-flex"
            >
              Become a member
            </Link>
            <button
              ref={menuBtnRef}
              type="button"
              onClick={() => setMenuOpen(true)}
              className="-mr-2 grid h-11 w-11 place-items-center rounded-md hover:bg-white/10 xl:hidden"
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
            >
              <Menu aria-hidden className="h-6 w-6 stroke-[1.5]" />
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <>
          <div
            aria-hidden
            id="mobile-menu-scrim"
            className="animate-in fade-in fixed inset-0 z-50 bg-foreground/40 duration-300 ease-out xl:hidden"
            onClick={() => setMenuOpen(false)}
          />
          <div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="animate-in slide-in-from-right ease-[cubic-bezier(0.22,1,0.36,1)] fixed inset-y-0 right-0 z-50 flex w-[88vw] max-w-sm flex-col bg-background shadow-raised duration-300 xl:hidden"
          >
            <div className="inverse flex h-16 shrink-0 items-center justify-between bg-inverse px-6 text-inverse-foreground">
              <span className="text-lg font-semibold">Menu</span>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => setMenuOpen(false)}
                className="-mr-2 grid h-11 w-11 place-items-center rounded-md hover:bg-white/10"
                aria-label="Close menu"
              >
                <X aria-hidden className="h-6 w-6 stroke-[1.5]" />
              </button>
            </div>
            <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-6 py-4">
              {/* Single pages first, then grouped sections: one link style throughout, groups get a clear label. */}
              <ul className="border-b border-border pb-3">
                {mainNav
                  .filter((g) => !g.children)
                  .map((g) => (
                    <li key={g.label}>
                      <Link
                        href={g.href}
                        aria-current={pathname === g.href ? "page" : undefined}
                        className="flex min-h-11 items-center text-base text-foreground hover:text-primary aria-[current=page]:font-semibold aria-[current=page]:text-primary"
                      >
                        {g.label}
                      </Link>
                    </li>
                  ))}
              </ul>
              {mainNav
                .filter((g) => g.children)
                .map((group) => (
                  <section
                    key={group.label}
                    aria-label={group.label}
                    className="border-b border-border py-3 last:border-0"
                  >
                    <h2 className="pt-1 pb-1 text-sm font-semibold text-muted-foreground">{group.label}</h2>
                    <ul>
                      {group.children!.map((c) => (
                        <li key={c.href + c.label}>
                          <Link
                            href={c.href}
                            aria-current={pathname === c.href ? "page" : undefined}
                            className="flex min-h-11 items-center text-base text-foreground hover:text-primary aria-[current=page]:font-semibold aria-[current=page]:text-primary"
                          >
                            {c.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
            </nav>
            <div className="space-y-3 border-t border-border p-6">
              <Link
                href="/membership#apply"
                className="flex min-h-12 items-center justify-center rounded-md bg-primary text-base font-semibold text-primary-foreground shadow-button hover:bg-primary-hover"
              >
                Become a member
              </Link>
              {site.social.facebook && <FacebookLink withLabel className="text-foreground" />}
            </div>
          </div>
        </>
      )}
    </>
  )
}

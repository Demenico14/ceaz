"use client"

import { useEffect, useRef, useState } from "react"
import { usePathname } from "next/navigation"
import { BreathingLoader } from "./breathing-loader"

/**
 * Shows the breathing CEAZ loader while moving between pages.
 *
 * Why not app/loading.tsx? A route loading file makes every page's HTML ship
 * the loader first, with the real content hidden until a script swaps it in.
 * Without JavaScript (or while scripts load) visitors would see only
 * "Loading…". This keeps pages fully readable in their HTML and shows the
 * loader only after an internal link is clicked. The loader itself fades in
 * after 300ms, so quick page changes never flash it.
 *
 * It also marks each page change (link, back or forward) with
 * <html data-nav="enter"> for one short entrance of the new page's content
 * (see "Page change" in globals.css). The first load never animates.
 */
export function NavigationLoader() {
  const pathname = usePathname()
  const [loadingFrom, setLoadingFrom] = useState<string | null>(null)

  // Hide as soon as the new page has rendered.
  if (loadingFrom !== null && loadingFrom !== pathname) setLoadingFrom(null)

  const lastPath = useRef(pathname)
  useEffect(() => {
    if (lastPath.current === pathname) return
    lastPath.current = pathname
    const root = document.documentElement
    const main = document.getElementById("main")
    delete root.dataset.nav
    void main?.offsetWidth // restart the animation if pages change quickly
    root.dataset.nav = "enter"
    const done = () => delete root.dataset.nav
    main?.addEventListener("animationend", done, { once: true })
    const t = setTimeout(done, 600)
    return () => {
      clearTimeout(t)
      main?.removeEventListener("animationend", done)
    }
  }, [pathname])

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.("a")
      if (!a || a.target || a.hasAttribute("download")) return
      const url = new URL(a.href, location.href)
      if (url.origin !== location.origin || url.pathname === location.pathname) return
      setLoadingFrom(location.pathname)
    }
    document.addEventListener("click", onClick)
    return () => document.removeEventListener("click", onClick)
  }, [])

  // Safety net: never leave the loader up if a navigation is abandoned.
  useEffect(() => {
    if (loadingFrom === null) return
    const t = setTimeout(() => setLoadingFrom(null), 10000)
    return () => clearTimeout(t)
  }, [loadingFrom])

  if (loadingFrom === null) return null
  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-background/80 backdrop-blur-[2px] loader-appear">
      <BreathingLoader label="Loading the page…" size="lg" />
    </div>
  )
}

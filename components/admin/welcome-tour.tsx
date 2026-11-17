"use client"

import { useEffect, useRef, useTransition } from "react"
import { useRouter } from "next/navigation"
import { setOnboarded } from "@/app/admin/actions"
import { buttonClass } from "./ui"
import { startTour } from "./guided-tour"
import { Compass, HandWaving } from "./icons"

/**
 * Shown once, after someone's first sign-in (once two-step sign-in is set
 * up): a welcome, then "Show me around" starts the guided tour of the real
 * screen (components/admin/guided-tour.tsx). Skip or Esc ends it; the tour
 * can be taken again from Settings, Help, or any page's "Show me around".
 */
export function WelcomeTour({ name, isAdmin }: { name: string; isAdmin: boolean }) {
  const router = useRouter()
  const dialog = useRef<HTMLDialogElement>(null)
  const [, start] = useTransition()
  const first = name.split(/[\s@]/)[0]

  useEffect(() => {
    const d = dialog.current
    if (d && !d.open) d.showModal()
  }, [])

  function finish(tour: boolean) {
    dialog.current?.close()
    start(async () => {
      await setOnboarded(true)
      router.refresh()
      if (!tour) return
      // Already on Home: start straight away; anywhere else, open Home with the tour.
      if (window.location.pathname === "/admin") startTour("home")
      else router.push("/admin?tour=home")
    })
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="welcome-title"
      aria-describedby="welcome-body"
      // Esc counts as skipping.
      onCancel={(e) => {
        e.preventDefault()
        finish(false)
      }}
      className="ws-pop m-auto w-[min(500px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-ws-line bg-ws-page p-0 text-ws-ink shadow-[0_2px_6px_rgb(0_0_0/0.06),0_32px_72px_-24px_rgb(0_0_0/0.4)] backdrop:bg-black/30"
    >
      <div className="bg-ws-select/70 px-7 pt-7 pb-6">
        <span aria-hidden className="grid h-14 w-14 place-items-center rounded-2xl bg-ws-page text-primary shadow-[0_1px_3px_rgb(0_0_0/0.08)]">
          <HandWaving className="h-7 w-7" weight="duotone" />
        </span>
        <h2 id="welcome-title" className="mt-5 text-[1.6rem] leading-tight font-bold tracking-[-0.01em] text-balance">
          Welcome, {first}
        </h2>
      </div>
      <div id="welcome-body" className="space-y-3 px-7 py-6 text-[15px] leading-relaxed text-pretty">
        <p>This dashboard is where CEAZ keeps its website up to date: news, events, the CBA library, wages and more.</p>
        <p>
          {isAdmin
            ? "You can write, publish and look after the people who use it."
            : "You write and edit; an admin publishes. Nothing you save as a draft goes on the website."}
        </p>
        <p>
          A one-minute tour points out each part of the screen. Later, every page has a{" "}
          <strong className="font-semibold">Show me around</strong> button in its bottom corner.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-ws-line px-7 py-4">
        <button type="button" onClick={() => finish(false)} className={buttonClass("quiet")}>
          Skip for now
        </button>
        <button type="button" autoFocus onClick={() => finish(true)} className={buttonClass("primary")}>
          <Compass className="h-4 w-4" aria-hidden /> Show me around
        </button>
      </div>
    </dialog>
  )
}

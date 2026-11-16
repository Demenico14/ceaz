"use client"

import { useEffect, useRef, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { setOnboarded } from "@/app/admin/actions"
import { cn } from "@/lib/utils"
import { buttonClass } from "./ui"
import { Kbd, useShortcutLabel } from "./command-palette"
import {
  Gear,
  HandWaving,
  MagnifyingGlass,
  PaperPlaneTilt,
  ShieldCheck,
  SidebarSimple,
  Star,
  UsersThree,
} from "./icons"

type Step = { Icon: typeof Gear; title: string; body: React.ReactNode }

/**
 * A short first-time tour of the dashboard, shown once after someone's first
 * sign-in (after they have set up two-step sign-in). Six or seven small
 * steps, written for their role; Skip or Esc ends it, and it can be taken
 * again from Settings.
 */
export function WelcomeTour({ name, isAdmin }: { name: string; isAdmin: boolean }) {
  const router = useRouter()
  const dialog = useRef<HTMLDialogElement>(null)
  const [step, setStep] = useState(0)
  const [, start] = useTransition()
  const searchKey = useShortcutLabel("K")
  const first = name.split(/[\s@]/)[0]

  const steps: Step[] = [
    {
      Icon: HandWaving,
      title: `Welcome, ${first}`,
      body: (
        <>
          <p>This dashboard is where CEAZ keeps its website up to date: news, events, the CBA library, wages and more.</p>
          <p>This quick tour takes about a minute. You can skip it and take it again any time from Settings.</p>
        </>
      ),
    },
    {
      Icon: SidebarSimple,
      title: "Everything is in the sidebar",
      body: (
        <ul className="space-y-2">
          <li><strong className="font-semibold">Members:</strong> membership applications, messages from the website and everyone who has been in touch.</li>
          <li><strong className="font-semibold">Content</strong> and <strong className="font-semibold">Labour Desk:</strong> the website&rsquo;s pages, each opened like a document. <strong className="font-semibold">Media</strong> holds every uploaded PDF and photo.</li>
          <li><strong className="font-semibold">Settings:</strong> contact details, legal pages{isAdmin ? ", people and the audit log" : " and your account"}.</li>
        </ul>
      ),
    },
    {
      Icon: PaperPlaneTilt,
      title: isAdmin ? "Write, check, publish" : "Write, then ask to publish",
      body: isAdmin ? (
        <>
          <p>Open an entry and type: the title, a few details, then the text. <strong className="font-semibold">Save draft</strong> keeps it private; <strong className="font-semibold">Publish</strong> puts it on the website within seconds.</p>
          <p>When an editor asks you to publish something, it appears on Home under <strong className="font-semibold">Ready to publish</strong>.</p>
        </>
      ) : (
        <>
          <p>Open an entry and type: the title, a few details, then the text. <strong className="font-semibold">Save draft</strong> keeps it private.</p>
          <p>When it&rsquo;s ready, press <strong className="font-semibold">Ask to publish</strong>. An admin checks it and puts it on the website. Nothing you write goes live by itself.</p>
        </>
      ),
    },
    {
      Icon: MagnifyingGlass,
      title: "Find anything fast",
      body: (
        <ul className="space-y-2">
          <li>
            Press <Kbd>{searchKey}</Kbd> or <strong className="font-semibold">Search</strong> in the sidebar, type a few words, press Enter.
          </li>
          <li>Press the <Star className="inline h-4 w-4 align-[-2px]" aria-label="star" /> beside a page&rsquo;s title to keep it under <strong className="font-semibold">Favourites</strong>.</li>
          <li>Lists switch between <strong className="font-semibold">List</strong> and <strong className="font-semibold">Table</strong>; click a column to sort.</li>
        </ul>
      ),
    },
    {
      Icon: ShieldCheck,
      title: "Keeping it safe",
      body: (
        <ul className="space-y-2">
          <li>Every sign-in needs your password and the 6-digit code from your phone. Never share either.</li>
          <li>Sign-ins end after 12 hours. Sign out (bottom of the sidebar) on shared computers.</li>
          <li>New phone? Ask an admin to reset your two-step sign-in from People.</li>
        </ul>
      ),
    },
    ...(isAdmin
      ? [
          {
            Icon: UsersThree,
            title: "Looking after the team",
            body: (
              <ul className="space-y-2">
                <li>Invite staff, set their role, or <strong className="font-semibold">Revoke access</strong> when someone leaves, from Settings → People.</li>
                <li>Keep at least two admins, so someone can always take over.</li>
                <li>The Audit log records every change: who, what and when.</li>
              </ul>
            ),
          },
        ]
      : []),
    {
      Icon: Gear,
      title: "You're all set",
      body: (
        <>
          <p>Home shows what needs attention today. If you get stuck, take this tour again from <strong className="font-semibold">Settings</strong>{isAdmin ? "" : ", or ask an admin"}.</p>
        </>
      ),
    },
  ]
  const last = step === steps.length - 1
  const s = steps[step]

  useEffect(() => {
    const d = dialog.current
    if (d && !d.open) d.showModal()
  }, [])

  function finish() {
    dialog.current?.close()
    start(async () => {
      await setOnboarded(true)
      router.refresh()
    })
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="tour-title"
      aria-describedby="tour-body"
      // Esc counts as skipping.
      onCancel={(e) => {
        e.preventDefault()
        finish()
      }}
      className="ws-pop m-auto w-[min(540px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-ws-line bg-ws-page p-0 text-ws-ink shadow-[0_2px_6px_rgb(0_0_0/0.06),0_32px_72px_-24px_rgb(0_0_0/0.4)] backdrop:bg-black/30"
    >
      <div className="relative bg-ws-select/70 px-7 pb-6 pt-7">
        <button type="button" onClick={finish} className="absolute right-3 top-3 inline-flex min-h-9 pointer-coarse:min-h-11 items-center rounded-md px-2.5 text-sm text-ws-muted hover:bg-ws-hover hover:text-ws-ink">
          Skip tour
        </button>
        <span key={step} aria-hidden className="ws-pop grid h-14 w-14 place-items-center rounded-2xl bg-ws-page text-primary shadow-[0_1px_3px_rgb(0_0_0/0.08)]">
          <s.Icon className="h-7 w-7" weight="duotone" />
        </span>
        <p className="mt-5 text-[13px] font-medium text-ws-muted tabular-nums">
          Step {step + 1} of {steps.length}
        </p>
        <h2 id="tour-title" className="mt-1 text-[1.6rem] font-bold leading-tight tracking-[-0.01em] text-balance">
          {s.title}
        </h2>
      </div>

      <div id="tour-body" key={`b${step}`} aria-live="polite" className="min-h-[168px] space-y-3 px-7 py-6 text-[15px] leading-relaxed text-pretty">
        {s.body}
      </div>

      <div className="flex items-center gap-3 border-t border-ws-line px-7 py-4">
        <div className="flex gap-1.5" aria-hidden>
          {steps.map((_, i) => (
            <span key={i} className={cn("h-1.5 rounded-full transition-all duration-300", i === step ? "w-5 bg-primary" : "w-1.5 bg-ws-line-strong")} />
          ))}
        </div>
        <div className="ml-auto flex gap-2">
          {step > 0 && (
            <button type="button" onClick={() => setStep(step - 1)} className={buttonClass("quiet")}>
              Back
            </button>
          )}
          <button type="button" autoFocus onClick={() => (last ? finish() : setStep(step + 1))} className={buttonClass("primary", "min-w-24")}>
            {last ? "Start using the dashboard" : "Next"}
          </button>
        </div>
      </div>
    </dialog>
  )
}

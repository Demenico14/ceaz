"use client"

import { useCallback, useEffect, useRef, useState, useTransition } from "react"
import { emailNewsToSubscribers, newsEmailInfo, type ActionResult, type NewsEmailInfo } from "@/app/admin/actions"
import { buttonClass, shortDate } from "./ui"
import { CircleNotch, EnvelopeSimple } from "./icons"

/**
 * News stories, admins only: after publishing, asks "Email this story to
 * subscribers?" (the people who ticked "Send me CEAZ news and wage alerts").
 * If they choose Not now, an "Email subscribers" button stays in the editor
 * bar; once sent, it says when and to how many. Each story is emailed once.
 */
export function NewsEmailControl({
  newsId,
  live,
  askSignal,
  onResult,
}: {
  newsId: string
  live: boolean
  /** Changes each time the story is published from this screen: opens the question. */
  askSignal: number
  onResult: (r: ActionResult) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [info, setInfo] = useState<NewsEmailInfo | null>(null)
  const [pending, start] = useTransition()

  const load = useCallback(async () => {
    const i = await newsEmailInfo(newsId).catch(() => null)
    setInfo(i)
    return i
  }, [newsId])

  useEffect(() => {
    if (!live) return
    let on = true
    newsEmailInfo(newsId)
      .catch(() => null)
      .then((i) => on && setInfo(i))
    return () => {
      on = false
    }
  }, [live, newsId])

  // Just published: ask, if there's anyone to send to.
  useEffect(() => {
    if (!askSignal) return
    let on = true
    newsEmailInfo(newsId)
      .catch(() => null)
      .then((i) => {
        if (!on) return
        setInfo(i)
        if (i?.canSend) dialog.current?.showModal()
      })
    return () => {
      on = false
    }
  }, [askSignal, newsId])

  const send = () =>
    start(async () => {
      const r = await emailNewsToSubscribers(newsId)
      dialog.current?.close()
      onResult(r)
      await load()
    })

  if (!live || !info) return null
  const n = info.subscribers

  return (
    <>
      {info.emailedAt ? (
        <span className="inline-flex min-h-9 items-center gap-1.5 px-2 text-sm text-ws-muted" title={`Emailed ${shortDate(info.emailedAt)}`}>
          <EnvelopeSimple className="h-4 w-4" aria-hidden />
          Emailed to {info.emailedCount ?? 0}
        </span>
      ) : info.canSend ? (
        <button type="button" onClick={() => dialog.current?.showModal()} className={buttonClass("quiet")}>
          <EnvelopeSimple className="h-4 w-4" aria-hidden /> Email subscribers
        </button>
      ) : null}

      <dialog
        ref={dialog}
        aria-labelledby="news-email-title"
        aria-describedby="news-email-body"
        className="ws-pop m-auto w-[min(460px,calc(100vw-32px))] rounded-xl border border-ws-line bg-ws-page p-0 text-ws-ink shadow-[0_2px_6px_rgb(0_0_0/0.06),0_28px_64px_-20px_rgb(0_0_0/0.35)] backdrop:bg-black/25"
      >
        <div className="p-6">
          <div className="flex gap-3.5">
            <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ws-select text-primary">
              <EnvelopeSimple weight="fill" className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h2 id="news-email-title" className="text-[17px] font-semibold leading-snug text-pretty">
                Email this story to subscribers?
              </h2>
              <p id="news-email-body" className="mt-1.5 text-sm leading-relaxed text-ws-muted text-pretty">
                It goes to the {n} {n === 1 ? "person" : "people"} who asked for CEAZ news and wage alerts, with the photo,
                headline, summary and a link to the full story. Each story can be emailed once.
              </p>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <button type="button" autoFocus disabled={pending} onClick={() => dialog.current?.close()} className={buttonClass("outline")}>
              Not now
            </button>
            <button type="button" disabled={pending} onClick={send} className={buttonClass("primary")}>
              {pending ? <CircleNotch className="h-4 w-4 animate-spin" aria-hidden /> : <EnvelopeSimple className="h-4 w-4" aria-hidden />}
              {pending ? "Sending…" : `Send to ${n} ${n === 1 ? "subscriber" : "subscribers"}`}
            </button>
          </div>
        </div>
      </dialog>
    </>
  )
}

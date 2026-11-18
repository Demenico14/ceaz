"use server"

import { redirect } from "next/navigation"
import { clientIp, rateLimit } from "@/lib/rate-limit"

/** The "Stop the emails" button on /unsubscribe. */
export async function unsubscribeAction(form: FormData) {
  const token = String(form.get("t") ?? "")
  if (!rateLimit(`unsubscribe:${await clientIp()}`, 20, 10 * 60_000).ok) redirect(`/unsubscribe?t=${encodeURIComponent(token)}&error=busy`)
  const { unsubscribe } = await import("@/lib/news-mailer")
  const ok = await unsubscribe(token).catch(() => false)
  redirect(ok ? "/unsubscribe?done=1" : `/unsubscribe?error=link`)
}

import "server-only"
import { site } from "@/content/site"
import { renderNewsEmail, type NewsEmailStory } from "@/lib/news-email"
import { serviceClient } from "@/lib/supabase/service"

/**
 * Emails a published news story to everyone on the news list
 * (public.news_subscribers, filled from the "Send me CEAZ news and wage
 * alerts" boxes on the membership and contact forms). Each person gets their
 * own unsubscribe link, plus the List-Unsubscribe headers that let Gmail and
 * Outlook show their own one-click Unsubscribe button.
 *
 * Each story goes out once: the story is claimed (news.emailed_at) before
 * sending, so two admins pressing Send together can't send it twice.
 */

const BATCH = 100 // Resend's batch limit

export function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || site.url).replace(/\/$/, "")
}

/** A link to stop the emails, unique to one subscriber. */
export function unsubscribeUrl(token: string) {
  return `${siteUrl()}/unsubscribe?t=${encodeURIComponent(token)}`
}

const longDate = (iso: string) =>
  new Date(`${iso.slice(0, 10)}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Harare" })

const absolute = (url: string | null | undefined) => (!url ? null : url.startsWith("/") ? `${siteUrl()}${url}` : url)

export async function activeSubscriberCount(): Promise<number> {
  const { count } = await serviceClient().from("news_subscribers").select("id", { count: "exact", head: true }).is("unsubscribed_at", null)
  return count ?? 0
}

type Result = { ok: true; sent: number; failed: number } | { ok: false; error: string }

export async function sendNewsToSubscribers(newsId: string, staffId: string): Promise<Result> {
  const key = process.env.RESEND_API_KEY
  if (!key) return { ok: false, error: "Email isn't set up on the server yet (RESEND_API_KEY)." }
  const db = serviceClient()

  const { data: story } = await db
    .from("news")
    .select("id, slug, title, date, category, excerpt, image_url, image_caption, status, is_sample, emailed_at")
    .eq("id", newsId)
    .maybeSingle()
  if (!story) return { ok: false, error: "That story no longer exists." }
  if (story.status !== "published") return { ok: false, error: "Publish the story first, then email it." }
  if (story.is_sample) return { ok: false, error: "This is a sample story, so it can't be emailed. Replace it with a real one." }
  if (story.emailed_at) return { ok: false, error: "This story has already been emailed to subscribers." }

  const { data: people } = await db.from("news_subscribers").select("email, token").is("unsubscribed_at", null).order("subscribed_at")
  if (!people?.length) return { ok: false, error: "Nobody has signed up for news emails yet." }

  // Claim the story, so it can't go out twice.
  const { data: claimed } = await db
    .from("news")
    .update({ emailed_at: new Date().toISOString(), emailed_by: staffId })
    .eq("id", newsId)
    .is("emailed_at", null)
    .select("id")
    .maybeSingle()
  if (!claimed) return { ok: false, error: "This story has already been emailed to subscribers." }

  const { data: others } = await db
    .from("news")
    .select("slug, title, date, category, excerpt")
    .eq("status", "published")
    .eq("is_sample", false)
    .neq("id", newsId)
    .order("date", { ascending: false })
    .limit(3)

  const lead: NewsEmailStory = {
    title: story.title,
    summary: story.excerpt || "Read the full story on the CEAZ website.",
    section: story.category,
    date: longDate(story.date),
    url: `${siteUrl()}/news/${story.slug}`,
    imageUrl: absolute(story.image_url),
    imageAlt: story.image_caption ?? "",
  }
  const more = (others ?? []).map((o) => ({
    title: o.title,
    summary: o.excerpt,
    section: o.category,
    date: longDate(o.date),
    url: `${siteUrl()}/news/${o.slug}`,
  }))
  const issueDate = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Harare" })
  const address = [...site.address.lines, site.address.city].join(", ")
  const from = process.env.EMAIL_FROM || `${site.shortName} website <no-reply@${site.domain}>`

  let sent = 0
  let failed = 0
  let lastError = ""
  for (let i = 0; i < people.length; i += BATCH) {
    const emails = people.slice(i, i + BATCH).map((p) => {
      const unsubscribe = unsubscribeUrl(p.token)
      const r = renderNewsEmail({ lead, more, siteUrl: siteUrl(), unsubscribeUrl: unsubscribe, address, issueDate })
      return {
        from: from.replace(/ website </, " News <"),
        to: [p.email],
        subject: r.subject.replace(/[\r\n]+/g, " ").slice(0, 200),
        html: r.html,
        text: r.text,
        headers: {
          "List-Unsubscribe": `<${siteUrl()}/api/unsubscribe?t=${encodeURIComponent(p.token)}>`,
          "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
        },
      }
    })
    try {
      const res = await fetch("https://api.resend.com/emails/batch", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "Idempotency-Key": `news-${newsId}-${i}` },
        body: JSON.stringify(emails),
        signal: AbortSignal.timeout(30_000),
      })
      if (res.ok) sent += emails.length
      else {
        failed += emails.length
        lastError = `${res.status} ${(await res.text()).slice(0, 200)}`
      }
    } catch (error) {
      failed += emails.length
      lastError = String(error)
    }
  }

  if (sent === 0) {
    // Nothing went: release the claim so it can be tried again.
    await db.from("news").update({ emailed_at: null, emailed_by: null }).eq("id", newsId)
    console.error(`[news email] nothing sent for ${newsId}: ${lastError}`)
    return {
      ok: false,
      error: /429|quota|limit/i.test(lastError)
        ? "Resend's sending limit was reached. Try again tomorrow, or move to a paid Resend plan."
        : "The emails couldn't be sent. Try again in a few minutes.",
    }
  }
  await db.from("news").update({ emailed_count: sent }).eq("id", newsId)
  if (failed) console.error(`[news email] ${failed} of ${people.length} failed for ${newsId}: ${lastError}`)
  return { ok: true, sent, failed }
}

/** Stops the emails for the person with this unsubscribe token. True when the token was real. */
export async function unsubscribe(token: string): Promise<boolean> {
  if (!/^[0-9a-f]{48}$/.test(token)) return false
  const { data } = await serviceClient()
    .from("news_subscribers")
    .update({ unsubscribed_at: new Date().toISOString() })
    .eq("token", token)
    .is("unsubscribed_at", null)
    .select("id")
    .maybeSingle()
  if (data) return true
  // Already unsubscribed counts as success.
  const { data: known } = await serviceClient().from("news_subscribers").select("id").eq("token", token).maybeSingle()
  return Boolean(known)
}

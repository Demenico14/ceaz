import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { requireStaff } from "@/lib/admin/session"
import { staffClient } from "@/lib/supabase/server"
import { auditAreas } from "@/lib/admin/audit"
import { Callout, StatusPill, shortDate } from "@/components/admin/ui"
import { Banner } from "@/components/admin/list-toolbar"
import { photoPlaceholders } from "@/content/photo-placeholders"
import {
  ArrowSquareOut,
  Books,
  CalendarBlank,
  Coins,
  EnvelopeSimple,
  IdentificationCard,
  Info,
  Lock,
  ClipboardText,
  Newspaper,
  Question,
  ShieldCheck,
  User,
} from "@/components/admin/icons"

export const metadata: Metadata = { title: "Home" }

const COVER = "/images/kitchen-team.jpg"

/** "Good morning" by the time in Harare. */
function greeting(now: Date) {
  const hour = Number(now.toLocaleString("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: "Africa/Harare" }))
  return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"
}

/**
 * The workspace's front page: a cover and the CEAZ mark, a greeting, the four
 * jobs staff come here for, anything that needs attention, and what changed.
 */
export default async function AdminHome({ searchParams }: { searchParams: Promise<{ welcome?: string; denied?: string }> }) {
  const staff = await requireStaff()
  const { welcome, denied } = await searchParams
  const supabase = await staffClient()
  const isAdmin = staff.role === "admin"

  const counts = (table: "news" | "events" | "documents", status: string) =>
    supabase.from(table).select("id", { count: "exact", head: true }).eq("status", status)
  const [{ count: newMessages }, apps, newsLive, eventsLive, docsLive, newsDraft, eventsDraft, docsDraft, wages, activity, recent, queue] = await Promise.all([
    supabase.from("contact_messages").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("membership_applications").select("id", { count: "exact", head: true }).eq("status", "new"),
    counts("news", "published"),
    counts("events", "published"),
    counts("documents", "published"),
    counts("news", "draft"),
    counts("events", "draft"),
    counts("documents", "draft"),
    supabase.from("wage_schedules").select("status, verified_by, title, effective_from"),
    isAdmin
      ? supabase.from("audit_log").select("id, at, actor_name, action, table_name, row_id, label").order("at", { ascending: false }).limit(6)
      : Promise.resolve({ data: null }),
    Promise.all(
      (["news", "events", "documents"] as const).map((t) =>
        supabase.from(t).select("id, title, updated_at").order("updated_at", { ascending: false }).limit(4),
      ),
    ),
    // Drafts editors have asked an admin to publish.
    Promise.all(
      (["news", "events", "documents"] as const).map((t) =>
        supabase
          .from(t)
          .select("id, title, review_requested_at")
          .eq("status", "draft")
          .not("review_requested_at", "is", null)
          .order("review_requested_at", { ascending: false })
          .limit(6),
      ),
    ),
  ])
  const waiting = queue
    .flatMap((r, i) => (r.data ?? []).map((row) => ({ ...row, type: (["news", "events", "documents"] as const)[i] })))
    .sort((a, b) => String(b.review_requested_at).localeCompare(String(a.review_requested_at)))

  const current = (wages.data ?? []).find((w) => w.status === "current")
  const unchecked = (wages.data ?? []).filter((w) => w.status === "draft" && !w.verified_by).length
  const drafts = (newsDraft.count ?? 0) + (eventsDraft.count ?? 0) + (docsDraft.count ?? 0)
  const newApps = apps.count ?? 0

  const attention = [
    isAdmin && waiting.length > 0 && {
      href: "#ready",
      text: `${waiting.length} ${waiting.length === 1 ? "draft is" : "drafts are"} waiting for you to publish.`,
    },
    newApps > 0 && {
      href: "/admin/applications",
      text: `${newApps} new membership ${newApps === 1 ? "application is" : "applications are"} waiting for a reply.`,
    },
    (newMessages ?? 0) > 0 && {
      href: "/admin/messages",
      text: `${newMessages} new ${newMessages === 1 ? "message from the contact page needs" : "messages from the contact page need"} a reply.`,
    },
    !current && {
      href: "/admin/wages",
      text: "No wage schedule is live yet, so the wages page says the current figures are to be published.",
    },
    unchecked > 0 && {
      href: "/admin/wages",
      text: `${unchecked} draft wage ${unchecked === 1 ? "schedule needs" : "schedules need"} someone to check the figures.`,
    },
    drafts > 0 && {
      href: "/admin/news?status=draft",
      text: `${drafts} ${drafts === 1 ? "draft is" : "drafts are"} saved but not published.`,
    },
  ].filter(Boolean) as { href: string; text: string }[]

  const actions = [
    { href: "/admin/news/new", label: "Write a news story", Icon: Newspaper },
    { href: "/admin/documents/new", label: "Add an NEC circular", Icon: Books },
    { href: "/admin/events/new", label: "Add an event", Icon: CalendarBlank },
    { href: "/admin/wages/new", label: "Type in new wages", Icon: Coins },
  ]

  const places = [
    { href: "/admin/applications", label: "Applications", note: newApps ? `${newApps} new` : "None waiting", Icon: IdentificationCard },
    { href: "/admin/messages", label: "Messages", note: newMessages ? `${newMessages} new` : "All answered", Icon: EnvelopeSimple },
    { href: "/admin/news", label: "News", note: `${newsLive.count ?? 0} published`, Icon: Newspaper },
    { href: "/admin/events", label: "Events", note: `${eventsLive.count ?? 0} published`, Icon: CalendarBlank },
    { href: "/admin/faqs", label: "FAQs", note: "Questions and answers", Icon: Question },
    { href: "/admin/leadership", label: "Leadership", note: "President and executive", Icon: User },
    { href: "/admin/documents", label: "CBA library", note: `${docsLive.count ?? 0} documents`, Icon: Books },
    { href: "/admin/wages", label: "Wages", note: current ? `In force from ${shortDate(current.effective_from)}` : "None live", Icon: Coins },
    { href: "/admin/conditions", label: "Conditions", note: "Hours, leave, NEC levies", Icon: ClipboardText },
    { href: "/admin/compliance", label: "Compliance", note: "Labour law, NSSA, PAYE, ZIMDEF", Icon: ShieldCheck },
  ]

  const labels = { news: "News", events: "Events", documents: "CBA library" } as const
  const recentEdits = recent
    .flatMap((r, i) => (r.data ?? []).map((row) => ({ ...row, type: (["news", "events", "documents"] as const)[i] })))
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
    .slice(0, 6)

  const now = new Date()
  const today = now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Africa/Harare" })
  const firstName = staff.name.split(/[\s@]/)[0]
  const cover = photoPlaceholders[COVER]

  return (
    <>
      {/* Cover, edge to edge of the page area, with the CEAZ mark as the page's icon. */}
      <div className="relative -mx-5 -mt-8 h-44 overflow-hidden sm:-mx-10 sm:h-52 lg:-mx-16 lg:-mt-14 lg:h-60" style={{ backgroundColor: cover?.color }}>
        <Image src={COVER} alt="" fill priority sizes="(max-width: 1024px) 100vw, 1100px" className="object-cover object-[50%_58%]" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent" />
      </div>
      <div className="relative -mt-11 mb-6">
        <span className="inline-grid h-[88px] w-[88px] place-items-center rounded-2xl bg-ws-page p-2 shadow-[0_2px_6px_rgb(0_0_0/0.06),0_12px_28px_-12px_rgb(0_0_0/0.3)]">
          <Image src="/brand/ceaz-mark.png" alt="" width={72} height={72} className="rounded-xl" />
        </span>
      </div>

      <p className="text-[15px] text-ws-muted">{today}</p>
      <h1 className="mt-1 text-[2.5rem] font-bold leading-[1.1] tracking-[-0.02em] sm:text-[2.75rem]">
        {greeting(now)}, {firstName}
      </h1>
      <p className="mt-3 max-w-[56ch] text-[17px] leading-relaxed text-ws-muted">
        This is where the CEAZ website is kept up to date.{" "}
        {isAdmin
          ? "Write freely: nothing goes on the site until you publish it."
          : "Write freely: you save drafts, and an admin publishes them."}
      </p>

      {welcome && (
        <div className="mt-6">
          <Banner>Your password is set and you&rsquo;re signed in. Welcome to the team.</Banner>
        </div>
      )}
      {denied && (
        <Callout icon={Lock} tone="wait" className="mt-6">
          That page is for admins. Ask an admin if you need it.
        </Callout>
      )}

      {/* The four jobs people come here for. */}
      <nav aria-label="Start something" className="mt-8 flex flex-wrap gap-2">
        {actions.map(({ href, label, Icon }) => (
          <Link
            key={href}
            href={href}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-ws-line bg-ws-page px-4 text-[15px] font-medium shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition-[background-color,border-color,transform] duration-150 hover:-translate-y-px hover:border-ws-line-strong hover:bg-ws-side"
          >
            <Icon className="h-[18px] w-[18px] text-primary" aria-hidden />
            {label}
          </Link>
        ))}
      </nav>

      {/* Callout, as a document would have one. */}
      {attention.length > 0 && (
        <section aria-labelledby="attention" className="mt-10 flex gap-3 rounded-lg bg-ws-select/70 px-5 py-4">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
          <div className="min-w-0">
            <h2 id="attention" className="text-[15px] font-semibold">
              Worth a look today
            </h2>
            <ul className="mt-1.5 space-y-1">
              {attention.map((a) => (
                <li key={a.text} className="text-[15px]">
                  <Link href={a.href} className="underline decoration-primary/30 underline-offset-4 hover:decoration-primary">
                    {a.text}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      {attention.length === 0 && (
        <p className="mt-10 rounded-lg bg-ws-live/70 px-5 py-4 text-[15px] text-ws-live-ink">All caught up. Nothing is waiting on you.</p>
      )}

      {waiting.length > 0 && (
        <section id="ready" aria-labelledby="ready-title" className="mt-12 scroll-mt-20">
          <h2 id="ready-title" className="mb-2 flex items-center gap-2 border-b border-ws-line pb-2 text-lg font-semibold">
            {isAdmin ? "Ready to publish" : "Sent to admins"}
            <span className="text-sm font-normal text-ws-muted tabular-nums">{waiting.length}</span>
          </h2>
          <ul className="divide-y divide-ws-line">
            {waiting.map((r) => (
              <li key={`${r.type}-${r.id}`}>
                <Link href={`/admin/${r.type}/${r.id}`} className="group -mx-2.5 flex min-h-14 items-center gap-3 rounded-md px-2.5 py-2 hover:bg-ws-hover">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-medium group-hover:underline group-hover:underline-offset-4">
                      {r.title || "Untitled"}
                    </span>
                    <span className="block text-[13px] text-ws-muted">
                      {labels[r.type]} · asked {shortDate(String(r.review_requested_at), { relative: true })}
                    </span>
                  </span>
                  <StatusPill status="review" label={isAdmin ? "Review" : "Waiting"} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <section aria-labelledby="places">
          <h2 id="places" className="mb-2 border-b border-ws-line pb-2 text-lg font-semibold">
            Your workspace
          </h2>
          <ul className="grid gap-x-6 sm:grid-cols-2">
            {places.map(({ href, label, note, Icon }) => (
              <li key={href}>
                <Link href={href} className="group -mx-2.5 flex min-h-14 items-center gap-3 rounded-md px-2.5 py-2 hover:bg-ws-hover">
                  <Icon className="h-5 w-5 shrink-0 text-ws-muted group-hover:text-primary" aria-hidden />
                  <span className="min-w-0">
                    <span className="block text-[15px] font-medium">{label}</span>
                    <span className="block truncate text-[13px] text-ws-muted">{note}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="latest">
          <div className="mb-2 flex items-baseline justify-between border-b border-ws-line pb-2">
            <h2 id="latest" className="text-lg font-semibold">
              {isAdmin ? "Latest activity" : "Recently edited"}
            </h2>
            {isAdmin && (
              <Link href="/admin/activity" className="text-sm text-ws-muted underline-offset-4 hover:text-ws-ink hover:underline">
                Audit log
              </Link>
            )}
          </div>
          {isAdmin ? (
            (activity.data ?? []).length === 0 ? (
              <p className="py-3 text-sm text-ws-muted">No changes yet. They&rsquo;ll appear here as people work.</p>
            ) : (
              <ol className="divide-y divide-ws-line">
                {(activity.data ?? []).map((e) => (
                  <li key={e.id} className="py-2.5 text-[15px]">
                    <span className="font-medium">{e.actor_name || "Someone"}</span> {e.action}{" "}
                    <span className="text-ws-ink/90">{e.label || "an entry"}</span>
                    <span className="block text-[13px] text-ws-muted">
                      {auditAreas[e.table_name]?.label ?? e.table_name} · {shortDate(e.at, { relative: true })}
                    </span>
                  </li>
                ))}
              </ol>
            )
          ) : (
            <ul className="divide-y divide-ws-line">
              {recentEdits.map((r) => (
                <li key={`${r.type}-${r.id}`}>
                  <Link href={`/admin/${r.type}/${r.id}`} className="group -mx-2.5 block rounded-md px-2.5 py-2.5 hover:bg-ws-hover">
                    <span className="block truncate text-[15px] group-hover:underline group-hover:underline-offset-4">{r.title}</span>
                    <span className="block text-[13px] text-ws-muted">
                      {labels[r.type]} · {shortDate(r.updated_at, { relative: true })}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-1.5 text-sm text-ws-muted underline-offset-4 hover:text-ws-ink hover:underline"
          >
            <ArrowSquareOut className="h-4 w-4" aria-hidden /> See the website as visitors do
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </section>
      </div>
    </>
  )
}

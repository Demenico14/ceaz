import type { Metadata } from "next"
import Link from "next/link"
import { requireStaff } from "@/lib/admin/session"
import { staffClient } from "@/lib/supabase/server"
import { WorkspaceHeader, buttonClass } from "@/components/admin/ui"
import { Compass } from "@/components/admin/icons"
import { TourAgainButton } from "@/components/admin/tour-again"

export const metadata: Metadata = { title: "Help" }

type Topic = {
  q: string
  steps: React.ReactNode[]
  adminOnly?: boolean
  editorOnly?: boolean
  /** "Show me": opens this page and starts its guided tour. */
  show?: string
}

/** Button and menu names, set in bold as they appear on screen. */
function B({ children }: { children: React.ReactNode }) {
  return <strong className="font-semibold text-ws-ink">{children}</strong>
}

const topics: Topic[] = [
  {
    q: "Write a news story",
    show: "/admin/news/new?tour=story",
    steps: [
      <>In the sidebar, open <B>News</B> and press <B>New story</B>.</>,
      <>Type the headline where it says <B>Untitled</B>.</>,
      <>Fill in <B>Date</B>, <B>Category</B> and <B>Summary</B> (one or two sentences for the news list).</>,
      <>Optional: add a main <B>Photo</B> with a caption and credit.</>,
      <>Write the story in the big box underneath. Press <B>Preview</B> to see it as the website will show it.</>,
      <>Press <B>Save draft</B>. Nothing goes on the website until it is published.</>,
    ],
  },
  {
    q: "Put a story or event on the website",
    adminOnly: true,
    show: "/admin/news/new?tour=story",
    steps: [
      <>Open the story or event and check it, using <B>Preview</B> for the text.</>,
      <>Press <B>Publish</B>. It shows on the website within a few seconds.</>,
      <>To take it down again, open it and press <B>Unpublish</B>. It goes back to being a draft; nothing is deleted.</>,
    ],
  },
  {
    q: "Ask an admin to publish my work",
    editorOnly: true,
    show: "/admin/news/new?tour=story",
    steps: [
      <>Save your draft, then press <B>Ask to publish</B>.</>,
      <>An admin sees it on their Home page under <B>Ready to publish</B>. You can keep editing the draft meanwhile.</>,
    ],
  },
  {
    q: "Add photos or a video inside a story or event",
    show: "/admin/news/new?tour=story",
    steps: [
      <>Click in the text where the photo or video should go.</>,
      <>Press <B>Photos</B> on the toolbar and choose one or more photos. Choosing several at once shows them as a gallery.</>,
      <>Or press <B>Video</B>: paste a YouTube or Facebook link and press <B>Add video link</B>, or upload a short MP4 clip (up to 50 MB).</>,
      <>Each photo or video shows as a box in the text. Type a caption in the box underneath it.</>,
      <>To take one out, press <B>Remove</B> on its box (or the × on a gallery photo). When you save, the file is removed too.</>,
      <>To move one, use the up and down arrows on its box, or drag its label to a new place in the text. Each arrow moves it past the neighbouring paragraph, heading, list or media item.</>,
    ],
  },
  {
    q: "Upload documents to a story or event",
    show: "/admin/news/new?tour=story",
    steps: [
      <>Open a news story or event and click in the body where the document link should go.</>,
      <>Press <B>Documents</B> on the toolbar. Optionally enter the link text, then press <B>Upload PDF</B> and choose a PDF up to 25 MB.</>,
      <>Repeat to add more documents. Use <B>Preview</B> to check the links, then save your changes.</>,
      <>To move a document, click in its link and use <B>Move block up</B> or <B>Move block down</B> on the toolbar. Save to keep the new order.</>,
      <>Published stories and events show the document links to visitors. To change or remove a link, select it and press the <B>Link</B> button, or delete its text.</>,
    ],
  },
  {
    q: "Format the text: bold, headings, lists and links",
    show: "/admin/news/new?tour=story",
    steps: [
      <>It works like a word processor. Select some words, then press <B>B</B> for bold or <B>I</B> for italics (or Ctrl+B / Ctrl+I).</>,
      <>Put the cursor in a line and press <B>H2</B> for a heading, <B>H3</B> for a smaller heading, or the list buttons for bullets or numbers. Press the same button again to undo it.</>,
      <>For a link, select the words, press the link button and paste the web address.</>,
      <>Made a mistake? Press the curved arrow (Undo), or Ctrl+Z.</>,
      <>Pasting from Word or an email keeps bold, italics and links, and drops fonts and colours so the page matches the rest of the website.</>,
    ],
  },
  {
    q: "Add an event when the date isn't fixed yet",
    show: "/admin/events/new?tour=event",
    steps: [
      <>Open <B>Events</B> and press <B>New event</B>.</>,
      <>Leave <B>Date</B> empty and type what visitors should read in <B>Date not fixed yet</B>, for example &ldquo;To be confirmed&rdquo; or &ldquo;March 2027&rdquo;.</>,
      <>When the date is fixed, choose it in <B>Date</B>. It is then shown instead.</>,
    ],
  },
  {
    q: "Add an agreement or NEC circular",
    show: "/admin/documents/new?tour=document",
    steps: [
      <>Open <B>CBA library</B> and press <B>New document</B>.</>,
      <>Fill in the details and upload the PDF under <B>PDF</B>.</>,
      <>Write a short plain-language <B>Summary</B> of what it changes and who it affects.</>,
    ],
  },
  {
    q: "Reply to a message or application",
    show: "/admin/messages?tour=messages-list",
    steps: [
      <>Open <B>Messages</B> or <B>Applications</B> and click the one you want.</>,
      <>Press <B>Reply by email</B> (or phone the person).</>,
      <>Set its status (for example <B>Replied</B> or <B>Contacted</B>) and add a short note so colleagues know what was done.</>,
    ],
  },
  {
    q: "I forgot my password, or I have a new phone",
    steps: [
      <>Forgotten password: on the sign-in page press <B>Forgotten it?</B> and follow the email.</>,
      <>New or lost phone: ask an admin to reset your two-step sign-in. They do it from <B>Settings → People</B>.</>,
    ],
  },
]

/**
 * Help inside the dashboard: short how-tos for the common jobs, written for
 * people who aren't technical, plus who to ask when stuck.
 */
export default async function HelpPage() {
  const staff = await requireStaff()
  const isAdmin = staff.isAdmin
  const supabase = await staffClient()
  const { data } = await supabase.from("profiles").select("id, full_name, role, revoked").eq("role", "admin")
  // The admins to ask, leaving out whoever is reading.
  const admins = (data ?? [])
    .filter((p) => !p.revoked && p.id !== staff.id && p.full_name.trim())
    .map((p) => p.full_name.trim())

  const shown = topics.filter((t) => (t.adminOnly ? isAdmin : t.editorOnly ? !isAdmin : true))

  return (
    <>
      <WorkspaceHeader
        title="Help"
        description="Step-by-step answers for the everyday jobs. Click a question to open it, or press Show me to be walked through it on the real screen."
        actions={
          <Link href="/admin?tour=home" className={buttonClass("outline")}>
            <Compass className="h-4 w-4" aria-hidden /> Tour of the dashboard
          </Link>
        }
      />

      <ul className="divide-y divide-ws-line border-y border-ws-line">
        {shown.map((t) => (
          <li key={t.q}>
            <details className="group">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 text-[16px] font-medium text-ws-ink hover:text-primary [&::-webkit-details-marker]:hidden">
                {t.q}
                <span aria-hidden className="text-ws-muted transition-transform group-open:rotate-90">
                  ›
                </span>
              </summary>
              <ol className="mb-5 ml-5 list-decimal space-y-2 text-[15px] leading-relaxed text-ws-ink/90 marker:text-ws-muted">
                {t.steps.map((s, i) => (
                  <li key={i} className="pl-1">
                    {s}
                  </li>
                ))}
              </ol>
              {t.show && (
                <Link
                  href={t.show}
                  className="mb-5 ml-5 inline-flex min-h-9 pointer-coarse:min-h-11 items-center gap-1.5 rounded-md border border-ws-line px-3 text-sm font-medium text-ws-ink hover:bg-ws-hover"
                >
                  <Compass className="h-4 w-4 text-primary" aria-hidden /> Show me on the screen
                  <span className="sr-only">: {t.q}</span>
                </Link>
              )}
            </details>
          </li>
        ))}
      </ul>

      <section aria-labelledby="help-stuck" className="mt-10 rounded-xl bg-ws-side p-5 sm:p-6">
        <h2 id="help-stuck" className="text-[17px] font-semibold text-ws-ink">
          Still stuck?
        </h2>
        <p className="mt-1 max-w-[62ch] text-[15px] text-ws-muted">
          {admins.length
            ? `Ask ${isAdmin ? "another" : "a"} dashboard admin: ${admins.join(", ")}.`
            : isAdmin
              ? "You're the only admin at the moment. Add a second one in Settings → People, so someone can always help and take over."
              : "Ask one of the dashboard admins."}{" "}
          Nothing you save as a draft can break the website, so it&rsquo;s safe to try things out.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <TourAgainButton />
          <Link
            href="/admin"
            className="inline-flex min-h-9 items-center rounded-md px-3 text-sm font-medium text-ws-muted hover:bg-ws-hover hover:text-ws-ink"
          >
            Back to Home
          </Link>
        </div>
      </section>
    </>
  )
}

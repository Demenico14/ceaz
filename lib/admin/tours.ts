/**
 * Guided tours of the dashboard (components/admin/guided-tour.tsx). Each step
 * highlights one part of the screen and explains it in a sentence or two.
 *
 * Steps find their part of the screen the way a person would, by its own
 * wording or link (e.g. the button that says "Save draft"), so tours keep
 * working without special markers in every page. A step whose part isn't on
 * screen (an admin-only button, say, or the sidebar on a phone) is skipped.
 */

export type Target = {
  /** CSS selector for the candidates. */
  css: string
  /** Only the candidate whose text starts with this. */
  text?: string
  /** Highlight this ancestor of the match instead (e.g. the whole row). */
  closest?: string
}

export type TourStep = { target?: Target; title: string; body: string }

export type Tour = {
  id: string
  /** What the "Show me around" button and Help call it. */
  label: string
  /** Which pages it belongs to. */
  match: (path: string) => boolean
  steps: TourStep[]
}

const id36 = "[0-9a-f-]{36}"
const isEditor = (key: string) => (p: string) => new RegExp(`^/admin/${key}/(new|${id36})$`).test(p)
const isList = (key: string) => (p: string) => p === `/admin/${key}`

const sidebarLink = (href: string): Target => ({ css: `nav a[href="${href}"]` })
const button = (text: string, scope = "main"): Target => ({ css: `${scope} button, ${scope} a`, text })
const fieldRow = (label: string): Target => ({ css: "main dl label, main dl span", text: label, closest: "dl > div, dl > *" })

/** Steps shared by the story, event and document editors. */
function editorSteps(kind: "story" | "event" | "document"): TourStep[] {
  const steps: TourStep[] = [
    {
      target: { css: 'main textarea[placeholder="Untitled"]' },
      title: kind === "story" ? "The headline" : "The title",
      body: "Click here and type. It's the big heading on the website page.",
    },
    {
      target: { css: "main p", text: "Web address:" },
      title: "Its web address",
      body: "Made from the title automatically. You only need Change if you want a shorter address.",
    },
    {
      target: { css: "main form dl" },
      title: "The details",
      body:
        kind === "story"
          ? "Date, category and a one- or two-sentence summary. The summary shows in news lists and on Google."
          : kind === "event"
            ? "Type, date (or “Date not fixed yet”), time, venue and a short summary. Fields marked “required” must be filled in."
            : "The document's type, SI number, dates and a plain-language summary. Upload the PDF here too.",
    },
  ]
  if (kind !== "document") {
    steps.push({
      target: fieldRow("Photo"),
      title: "Main photo (optional)",
      body: "Shown at the top of the page and in lists. Upload a landscape photo, then add a caption and credit below it.",
    })
    steps.push({
      target: { css: '[role="toolbar"][aria-label="Formatting"]' },
      title: "Format the text",
      body: "Works like Word: select words, then press B for bold, I for italics, H2 for a heading, or the list buttons. The curved arrows undo and redo.",
    })
    steps.push({
      target: button("Photos"),
      title: "Add photos, videos or documents",
      body: "Click in the text where it should go, then press Photos (choose several for a gallery), Video (a YouTube or Facebook link, or a short MP4), or Documents (upload a PDF up to 25 MB).",
    })
    steps.push({
      target: { css: '.ProseMirror' },
      title: kind === "story" ? "Write the story" : "Write the details",
      body: "Type here. Photos and videos show as boxes with captions, up/down arrows and Remove. To move a document link, click in it and use Move block up or Move block down on the toolbar. Save to keep the order.",
    })
    steps.push({
      target: { css: '[role="group"][aria-label="View"]' },
      title: "Check how it will look",
      body: "Preview shows the text exactly as the website will. Write takes you back.",
    })
  }
  steps.push(
    {
      target: button("Save draft"),
      title: "Save as you go",
      body: "Save draft keeps your work private. Nothing appears on the website yet. Ctrl+S also saves.",
    },
    {
      target: button("Publish"),
      title: "Put it on the website",
      body: "Admins press Publish when it's ready; it's live within seconds. Unpublish takes it down again without deleting it.",
    },
    {
      target: button("Ask to publish"),
      title: "Ask an admin to publish",
      body: "When you're happy with it, press this. An admin sees it on their Home page and publishes it.",
    },
  )
  return steps
}

export const tours: Tour[] = [
  {
    id: "home",
    label: "the dashboard",
    match: (p) => p === "/admin",
    steps: [
      {
        title: "Welcome to the dashboard",
        body: "This short tour points out each part of the screen. Use Next and Back, or the arrow keys. Esc closes it.",
      },
      {
        target: { css: 'main nav[aria-label="Start something"]' },
        title: "Start something",
        body: "Shortcuts for the most common jobs: write a news story, add a circular or an event, or type in new wages.",
      },
      {
        target: { css: "main section", text: "Worth a look today" },
        title: "What needs attention",
        body: "Things waiting on you today, such as drafts not yet published. Click one to open it.",
      },
      {
        target: { css: "main #ready", closest: "section" },
        title: "Ready to publish",
        body: "Drafts editors have asked to publish (admins), or that you've sent to an admin (editors).",
      },
      {
        // Phones only: the sidebar sits behind this button.
        target: { css: "#ws-phone-bar button" },
        title: "The menu",
        body: "Everything is in here: Members, the website's content, the Labour Desk, Help and Settings.",
      },
      {
        target: { css: 'nav a[href="/admin/applications"]', closest: "div" },
        title: "Members",
        body: "Membership applications, messages sent from the website, and everyone who has been in touch.",
      },
      {
        target: { css: 'nav a[href="/admin/news"]', closest: "div" },
        title: "The website's content",
        body: "News, Events, FAQs and Leadership. Each entry opens like a document you can edit.",
      },
      {
        target: { css: 'nav a[href="/admin/wages"]', closest: "div" },
        title: "Labour Desk",
        body: "The CBA library of agreements and circulars, wage schedules, and conditions of employment.",
      },
      {
        target: { css: "nav button", text: "Search" },
        title: "Find anything",
        body: "Search for a story, a person or a reference. Ctrl+K opens it from anywhere.",
      },
      {
        target: { css: "nav button, header button", text: "Notifications" },
        title: "The bell",
        body: "New membership applications and messages appear here, checked every minute.",
      },
      {
        target: sidebarLink("/admin/help"),
        title: "Help, any time",
        body: "Step-by-step answers, and a Show me button that walks you through any page.",
      },
      {
        target: sidebarLink("/admin/settings"),
        title: "Settings",
        body: "Your account, the website's contact details and legal pages, and (for admins) the people who use the dashboard.",
      },
      {
        target: { css: "nav form button", closest: "div" },
        title: "Keep it safe",
        body: "Sign out here on shared computers. New phone? Ask an admin to reset your two-step sign-in. Never share your password or code.",
      },
      {
        title: "You're all set",
        body: "Press “Show me around” at the bottom right of any page for a tour of that page.",
      },
    ],
  },
  ...(["news", "events", "documents"] as const).map(
    (key): Tour => ({
      id: `${key}-list`,
      label: key === "news" ? "the News list" : key === "events" ? "the Events list" : "the CBA library",
      match: isList(key),
      steps: [
        {
          target: button("New"),
          title: key === "news" ? "Write a new story" : key === "events" ? "Add an event" : "Add a document",
          body: "Opens a blank page. Nothing goes on the website until it's published.",
        },
        {
          target: { css: "main div:has(> form[role=search]) > nav" },
          title: "Filter by status",
          body: "Show only drafts, only live entries, those waiting to be published, or all of them.",
        },
        {
          target: { css: "main form[role=search]" },
          title: "Search this list",
          body: "Type a word from the title and press Enter.",
        },
        {
          target: { css: 'main nav[aria-label="View"]' },
          title: "List or table",
          body: "The table view lets you sort by any column: click its heading.",
        },
        {
          target: { css: "main ul.divide-y, main table" },
          title: "Open an entry",
          body: "Click any entry to open and edit it.",
        },
      ],
    }),
  ),
  { id: "story", label: "writing a story", match: isEditor("news"), steps: editorSteps("story") },
  { id: "event", label: "adding an event", match: isEditor("events"), steps: editorSteps("event") },
  { id: "document", label: "adding a document", match: isEditor("documents"), steps: editorSteps("document") },
  {
    id: "wages-list",
    label: "wage schedules",
    match: isList("wages"),
    steps: [
      {
        target: button("New schedule"),
        title: "Type in new wages",
        body: "Start a draft from the signed NEC instrument or circular. It stays private until an admin makes it current.",
      },
      {
        target: { css: "main section" },
        title: "Current, drafts and archive",
        body: "The schedule in force, drafts being typed or checked, and older schedules kept for the record. Click one to open it.",
      },
    ],
  },
  {
    id: "wage",
    label: "typing in a wage schedule",
    match: isEditor("wages"),
    steps: [
      {
        target: { css: "main dl" },
        title: "About the schedule",
        body: "When it's in force, the instrument or circular it comes from, and the currency.",
      },
      {
        target: { css: "main dl label", text: "Checked by", closest: "dl > div" },
        title: "Who checked the figures",
        body: "The person at CEAZ who checked every figure against the signed source, and when. Required before it goes live.",
      },
      {
        target: { css: "main section", text: "Monthly minimum wages" },
        title: "The wages table",
        body: "One row per grade, with the monthly minimum for each class. Numbers only, no currency sign. Add a grade for more rows.",
      },
      {
        target: button("Make current"),
        title: "Put it live",
        body: "Admins press Make current once the figures are checked. The schedule it replaces moves to the archive.",
      },
    ],
  },
  ...(["messages", "applications"] as const).flatMap((key): Tour[] => [
    {
      id: `${key}-list`,
      label: key === "messages" ? "messages" : "membership applications",
      match: isList(key),
      steps: [
        {
          target: { css: "main div:has(> form[role=search]) > nav" },
          title: key === "messages" ? "New, replied or closed" : "Where each application stands",
          body: "Filter by status. New ones are also counted on the bell.",
        },
        {
          // Shown instead of the next step while the list is empty.
          target: { css: "main div.border-dashed" },
          title: "Nothing here yet",
          body:
            key === "messages"
              ? "When someone writes from the website's Contact page, their message appears here and on the bell."
              : "When someone applies on the website's Join CEAZ page, their application appears here and on the bell.",
        },
        {
          target: { css: "main ul.divide-y, main table" },
          title: "Open one",
          body:
            key === "messages"
              ? "Click a message to read it, reply by email, and mark it Replied."
              : "Click an application to see the details, contact the applicant, and set its status.",
        },
      ],
    },
    {
      id: key,
      label: key === "messages" ? "a message" : "an application",
      match: (p) => new RegExp(`^/admin/${key}/${id36}$`).test(p),
      steps: [
        {
          target: button("Reply by email"),
          title: "Reply",
          body: "Opens your email with the address, subject and reference filled in. Or phone them.",
        },
        {
          target: { css: "main label", text: "Status", closest: "section, form, div" },
          title: "Record what happened",
          body: "Set the status and add a short note so colleagues know what was done. Notes are never shown to the person.",
        },
      ],
    },
  ]),
]

export function tourFor(path: string): Tour | undefined {
  return tours.find((t) => t.match(path))
}

export function tourById(id: string): Tour | undefined {
  return tours.find((t) => t.id === id)
}

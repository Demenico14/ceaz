# CEAZ website

Public website for the **Catering Employers' Association of Zimbabwe** (CEAZ), built on Next.js
(App Router, TypeScript, Tailwind CSS 4). Front end only: public pages and forms. The forms
validate data and pass it to adapter functions, ready for a database to be connected.

- **Content still needed from CEAZ:** see [`CONTENT_TODO.md`](CONTENT_TODO.md).
- **What's left for the backend:** see [Backend: what's left](#backend-whats-left).

---

## Run it

Requires Node.js 20.9+ and pnpm.

```bash
pnpm install
cp .env.example .env.local   # then edit if needed
pnpm dev                     # http://localhost:3000
```

Checks (run before every deploy):

```bash
pnpm lint        # ESLint
pnpm typecheck   # TypeScript
pnpm test        # unit tests (page numbering, document titles)
pnpm build       # production build
pnpm check       # all four
```

## Where things are

```
content/          ← ALL editable text and data. Non-developers edit these files.
  site.ts           name, emails, phones, Facebook, address, hours, DPO
  navigation.ts     header and footer menus
  home.ts           home page copy
  documents.ts      CBA library entries
  wages.ts          wage schedules (current + archive)
  conditions.ts     conditions summary
  compliance.ts     compliance hub cards
  coverage.ts       "Who is covered?" page and checklist
  services.ts       services, mandate, priorities
  membership.ts     benefits, categories, fees, form options
  leadership.ts     President, executive, secretariat
  partners.ts       partner organisations
  news.ts           news articles
  events.ts         events and training
  faqs.ts           FAQs
  about.ts          About page and history timeline
  legal.ts          privacy notice, cookie notice, terms (drafts)
  images.ts         photos: file, alt text, credit
  placeholder.ts    tbc() / confirm() placeholder helpers
app/              pages (one folder per URL), sitemap.ts, robots.ts, server actions
components/site/  reusable sections: PageHero, Section, Photo, WageTable, DocumentLibrary, FacebookFeed…
                  icons.ts = the one place icons are imported from (Phosphor)
components/forms/ form fields, MembershipForm, ContactForm
lib/              SEO helper, zod schemas, adapters, rate limit, consent
public/           images, share image, /documents for CBA PDFs
app/globals.css   THEME: all colours and fonts in one place
```

## Editing content

**News, events, the CBA library, wages, FAQs, leadership and the legal pages are
edited in the content dashboard at `/admin`** (Supabase-backed, no redeploy
needed). Setup and how-to: [docs/content-dashboard.md](docs/content-dashboard.md).
Membership applications from the website also arrive there.

Everything else (home page text, services, navigation, contact details and so on):
open the file in `content/`, change the text between the quotes, save, and redeploy.
TypeScript checks the structure for you: if `pnpm typecheck` fails, a comma or quote is missing.

**Placeholders.** Anything unconfirmed is written as `tbc("what is needed")` or
`confirm("what to check")`. It appears on the site with a dashed highlight. Replace the whole
`tbc(...)` call with the real text in quotes, e.g.

```ts
phones: [tbc("main office phone number")],   // before
phones: ["(0242) 123456"],                   // after
```

**Name rule.** Always write *Catering Employers' Association of Zimbabwe*. Never "Employement".

### Add a CBA PDF

1. Save the PDF as `public/documents/<slug>.pdf`, e.g. `public/documents/si-25-2022.pdf`.
   Keep the file small: scan in greyscale at 150 dpi if possible.
2. In `content/documents.ts`, find the entry (or copy one) and set
   `file: "/documents/si-25-2022.pdf"`.
3. For a new document, also set `slug`, `title`, `siNumber`, `type`
   (`"main-agreement" | "amendment" | "policy" | "circular"`), `year`, `sortDate`
   (used for newest-first order) and `effectiveDate`, `summary` and `sourceUrl`.
4. Only one entry should have `isCurrentMainAgreement: true`.

### Update wages

1. Type the figures from the signed NEC instrument or circular into `content/wages.ts`:

```ts
export const currentWageSchedule: WageSchedule | null = {
  id: "nec-circular-2027-01",
  title: "Minimum wages from 1 January 2027",
  status: "current",
  effectiveFrom: "2027-01-01",
  sourceInstrument: "NEC Circular NEC01/2027",
  sourceDocumentSlug: "nec-circular-01-2027", // matching entry in documents.ts
  currency: "USD",
  paymentNote: "…",
  rows: [
    { grade: "Grade 1", examples: "…", rates: { "1A": 0, "1": 0, "2": 0 } },
    // one row per grade
  ],
  allowances: [{ name: "Transport allowance", amount: 0, unit: "per month" }],
  verifiedBy: "Name, role, date checked",
}
```

2. Move the previous current schedule into `archivedWageSchedules` and set its
   `status: "superseded"` and `effectiveTo`.
3. **Have someone with authority check every figure against the source document** before
   deploying. The home page banner and wages page update automatically.

### Add news or an event

Add an object to the top of the list in `content/news.ts` or `content/events.ts`. The body is a
list of blocks: `{ type: "p", text }`, `{ type: "h2", text }`, `{ type: "ul", items: [...] }`.
Delete entries marked `isSample: true` before launch.

### Design system

The look follows *UI Design Principles* (Filipiuk): one typeface, one primary colour with tints
and shades, a tinted grayscale, one icon family, real photos of people, soft shadows, generous
white space.

- **Colours: "Oxblood", from the CEAZ logo.** All colours are CSS variables in `:root` at the
  top of `app/globals.css`, each with its job written beside it: logo maroon `#5F0403` (header,
  buttons, links, focus, closing band), deeper maroon `#3E0302` (footer), rose-stone tint
  `#F4EAE8` (page headers), warm stone page `#F7F4F1`, warm near-black text `#231A19`, muted
  ochre accent `#B7793A` (sparingly), plus success, warning, info and an orange-red error colour
  `#C2410C` kept visibly different from the brand maroon. Change them there and every page
  follows. Keep text at WCAG AA (4.5:1).
- **Type:** Figtree only (via `next/font`), 16px body at 1.6 line height, Bold or Semibold
  headings. Set in `app/layout.tsx`.
- **Icons:** Phosphor Icons, regular weight. Always import from `components/site/icons.ts` so
  the set stays consistent; add new icons to that file.
- **Shape:** 8px radius on buttons and inputs, 12px on cards, 16px on photos.
- **Logo:** `public/brand/ceaz-logo-white.png` (white line-art, supplied by CEAZ), shown by
  `components/site/logo.tsx`. It is drawn for the maroon background, so it only appears on the
  maroon header and footer. Favicons (`app/icon.png`, `app/apple-icon.png`) put the white
  spoon-and-fork mark on maroon so it shows on light browser tabs.

### Change a photo

Photos live in `public/images/` and are registered in `content/images.ts` with alt text and
credit. To replace one, save the new file under the same name (landscape at least 1600px
wide, or portrait at least 1600px tall) and update the `alt` text. The current photos are
free-licence Pexels stock placeholders. The people in them are not CEAZ members, so never
caption them as such.

After adding or replacing a photo, run these two commands in order:

```bash
pnpm optimize:photos
```

```bash
pnpm placeholders
```

The first shrinks new photos to at most 1280px wide (a phone-friendly file size) and keeps
the untouched original in `assets/photo-originals/`, which is not published.

This regenerates `content/photo-placeholders.ts`: a 20px blurred preview and average colour
for each photo. On slow connections the frame shows that preview with a soft shimmer, then
the real photo fades in. A photo without a preview still works; it just shows a plain tint
while loading.

## Forms

The membership and contact forms:

- validate with the **same zod schema** in the browser and on the server
  (`lib/schemas/*.ts`), including Zimbabwe phone numbers (`+263…` or `0…`);
- post to server actions in `app/actions/`, which check a **honeypot** field and a simple
  **rate limit** (5 per 10 minutes per IP, in memory) before calling the adapter;
- store nothing in the browser.

To connect a backend, change **only** the adapter functions marked `// TODO: connect backend`:

- `lib/adapters/membership.ts` → `submitMembershipApplication()`
- `lib/adapters/contact.ts` → `submitContactMessage()`

## Cookies, analytics and Facebook

- A cookie banner offers **Accept optional** or **Reject optional**. The choice is kept in one
  first-party cookie, `ceaz_consent`.
- **No analytics by default.** To switch on, set `NEXT_PUBLIC_ANALYTICS_SRC` (and
  `NEXT_PUBLIC_ANALYTICS_DOMAIN` for Plausible-style scripts). It only loads after consent.
  Update the cookie notice in `content/legal.ts` when you do.
- The Facebook feed (`components/site/facebook-feed.tsx`) uses the official Page Plugin iframe.
  It loads only when a Page URL is set in `content/site.ts`, only when scrolled into view, and
  only after consent (or if the visitor clicks "Show Facebook posts").

## Environment variables

See `.env.example`. Never commit `.env.local`.

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL (default `https://ceaz.co.zw`) |
| `NEXT_PUBLIC_ANALYTICS_SRC`, `NEXT_PUBLIC_ANALYTICS_DOMAIN` | Optional analytics, consent-gated |
| `NEXT_PUBLIC_FORMS_ENDPOINT` | Static export only: URL the forms POST JSON to |
| `NEXT_OUTPUT` | `standalone` or `export` (see below); empty for a normal Node build |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Content dashboard and site content (Supabase) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only. Stores membership applications and contact messages; invites and removes dashboard users |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile spam check on the forms; skipped when empty |

The dashboard needs a server (Vercel or Node). A static export (`NEXT_OUTPUT=export`) has no dashboard.

## Deploy

### Option A: Vercel (simplest)

Import the repository in Vercel, set `NEXT_PUBLIC_SITE_URL`, deploy. Forms and server actions
work as-is. Point `ceaz.co.zw` at Vercel in DNS.

### Option B: Node server or cPanel "Setup Node.js App"

```bash
NEXT_OUTPUT=standalone pnpm build
```

Upload `.next/standalone/`, plus `.next/static/` → `.next/standalone/.next/static/` and
`public/` → `.next/standalone/public/`. In cPanel → *Setup Node.js App*, set the application
startup file to `server.js` (Node 20+) and add the environment variables. Without `standalone`,
`pnpm build && pnpm start` also works on any Node host.

The in-memory rate limit works per server process. Behind a proxy, make sure
`X-Forwarded-For` is set by the proxy and not by the visitor.

### Option C: static export (plain shared hosting, no Node)

```bash
NEXT_OUTPUT=export NEXT_PUBLIC_FORMS_ENDPOINT=https://your-endpoint.example pnpm build
```

Upload the contents of `out/` to `public_html/`. In this mode server actions cannot run, so the
build swaps them for stubs (`lib/static-actions.ts`) and the forms POST JSON to
`NEXT_PUBLIC_FORMS_ENDPOINT` instead, for example a Supabase Edge Function or a form service.
The endpoint receives `{ form: "membership" | "contact", honeypot, data }`, already validated in
the browser. It **must validate again**, check the honeypot, rate-limit, and return
`{ "reference": "…" }` with status 200. Without the variable, forms show a "please email us"
message.

## SEO

The search plan (which page targets which searches, and what CEAZ should do
after launch) is in [docs/seo-plan.md](docs/seo-plan.md). "Related" links at
the foot of pages are edited in `content/related.ts`.

Built in, nothing to switch on:

- **Sitemap** at `/sitemap.xml` (`app/sitemap.ts`): every page, CBA document, and real (non-sample) news and event, with last-modified dates. Sample entries are kept out and marked `noindex`.
- **robots.txt** at `/robots.txt` (`app/robots.ts`), pointing at the sitemap.
- **Canonical URLs, Open Graph and Twitter cards** on every page (`lib/seo.ts`), with the share image `public/og-default.jpg` (1200×630, under 300 KB so WhatsApp shows the preview).
- **Structured data (JSON-LD):** Organization with logo and contacts, WebSite with a search action into the CBA library (`?q=`), a BreadcrumbList on every inner page, NewsArticle on news, Event on dated events, and FAQPage on the FAQs (`components/site/json-ld.tsx`).
- **Web app manifest** at `/manifest.webmanifest` (`app/manifest.ts`) with maroon app icons in `public/brand/`.
- **Search engine verification:** put the codes from Google Search Console and Bing Webmaster Tools in `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` / `NEXT_PUBLIC_BING_SITE_VERIFICATION`, rebuild, then submit `https://ceaz.co.zw/sitemap.xml` in both tools.

## Security

- **Up-to-date dependencies:** Next.js 16.4.6, React 19.2.9 and Zod 4.6.7. `pnpm audit --prod` reports no known vulnerabilities. Run `pnpm audit` before each release and update patch versions.
- **HTTP security headers** for every response (`next.config.mjs`):
  - a Content Security Policy that allows only this site's own files plus Facebook (feed) and Google Maps (map) frames, and blocks `eval`;
  - HSTS, `nosniff`, no framing (clickjacking protection) and a strict referrer policy;
  - a Permissions-Policy turning off camera, microphone, location and payments;
  - no `X-Powered-By` header.
- **Static hosting:** headers can't be set by Next.js in a static export. Copy `deploy/apache-security.htaccess` to `public_html/.htaccess`; it also forces HTTPS.
- **Forms:**
  - validated on the server (Zod) with length limits;
  - request bodies capped at 64 KB;
  - a hidden honeypot field;
  - a minimum fill time (a submission in under 2.5 seconds is treated as a bot and silently dropped);
  - a per-IP rate limit (5 per 10 minutes).

  Errors never reveal internals. Personal data isn't logged.
- **`/.well-known/security.txt`** tells researchers how to report a problem (RFC 9116). **Renew its `Expires` date every year** (currently 14 November 2027).
- **Analytics and the Facebook feed** load only after cookie consent. If you add an analytics or forms service, set its URL in `.env`, and the security policy allows it automatically.

## Accessibility and performance

- Semantic HTML, skip link, visible focus states, labelled form fields with linked errors,
  keyboard-operable menus, `prefers-reduced-motion` respected.
- Server components by default. Client JavaScript is limited to the header, cookie banner,
  forms, CBA search, coverage checklist and Facebook feed.
- Scroll-reveal motion is pure CSS (scroll-driven animations). Browsers without support show
  content immediately.
- Photos are served through `next/image` (resized and modern formats on Node hosting). Fonts are
  self-hosted by `next/font`.

## Backend: what's left

Out of scope for this build, in suggested order:

1. **Database.** Membership applications and contact messages are stored in Supabase (done).
   Still to do: alert subscriptions, in `lib/adapters/*`. Store data where the POTRAZ licence says.
2. **Email notifications.** Alert admin@ceaz.co.zw on each application or message, and send an
   acknowledgement to the applicant.
3. **Applications follow-up.** The dashboard lists applications with status and notes (done).
   Still to do: payment status and exporting lists.
4. **Member login and portal.** Members-only downloads (templates, full documents), profile
   updates, Labour Desk query history.
5. **Paynow payments.** Membership fees and event tickets in USD and ZiG (EcoCash, OneMoney,
   InnBucks, cards), plus a manual "invoice / upload proof of payment" route for corporate
   members. Never store card data.
6. **Opt-in alerts.** Email wage-gazette alerts, with unsubscribe.
7. **Shared rate limiting** (database or Redis) once more than one server runs.
9. **Wage calculator**, once structured wage data is published.

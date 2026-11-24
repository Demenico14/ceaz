# CEAZ website

Website and content dashboard for the **Catering Employers' Association of Zimbabwe** (CEAZ),
built on Next.js 16 (App Router, React 19, TypeScript, Tailwind CSS 4), with Supabase for
content, files and staff accounts, Resend for email, and Vercel for hosting.

- **Public site:** wages, the CBA library, conditions, membership (with an online
  application), news, events, FAQs and contact, designed phone-first.
- **Content dashboard at `/admin`:** CEAZ staff publish news, events, documents, wages and
  more themselves, without a developer. See [Content dashboard](#content-dashboard).
- **Live now (temporary address):** <https://ceaz.vercel.app>. `ceaz.co.zw` follows once its
  DNS points at Vercel.
- **Content still needed from CEAZ:** see [`CONTENT_TODO.md`](CONTENT_TODO.md).
- **What's left:** see [What's left](#whats-left).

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
pnpm test        # unit tests (page numbering, document titles, passwords, the text editor)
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
  legal-pages.ts    legal page tokens ({{DPO name}}, {{address}}…) filled from site settings
  membership-fees.ts, constitution.ts, related.ts, site-settings.ts
  images.ts         photos: file, alt text, credit
  placeholder.ts    tbc() / confirm() placeholder helpers
  data/             fallback content used when Supabase isn't connected
app/(site)/       public pages (one folder per URL)
app/admin/        the content dashboard, sign-in and two-step pages, server actions
components/site/  reusable sections: PageHero, Section, Photo, WageTable, DocumentLibrary, FacebookFeed…
                  icons.ts = the one place icons are imported from (Phosphor)
components/admin/ dashboard UI: sidebar, editors, Word-like text editor, guided tours, People
components/forms/ form fields, MembershipForm, ContactForm
lib/              SEO, zod schemas, adapters, email (Resend), rate limit, consent, Supabase clients
lib/admin/        dashboard session and roles, collections, validation, audit, tours
supabase/         database migrations (tables, row-level security, roles, audit log, storage)
docs/             dashboard guide, staff first-day guide, email templates, SEO, security and design audits
public/           images and the share image (CBA PDFs are in Supabase Storage)
app/globals.css   THEME: all colours and fonts in one place
```

## Editing content

**News, events, the CBA library, wages, FAQs, leadership, membership fees, conditions, contact
details and the legal pages are edited in the content dashboard at `/admin`** (Supabase-backed,
live in seconds, no redeploy). Setup and how-to:
[docs/content-dashboard.md](docs/content-dashboard.md). The files in `content/` below are the
fallback when Supabase isn't connected, and hold the text that isn't in the dashboard yet.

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

PDFs live in Supabase Storage (the `documents` bucket), not in this repository.

1. In the dashboard, open **CBA library**, then the entry (or **New document**), and upload
   the PDF. It goes into the `documents` bucket and the entry links to it.
   Keep the file small: scan in greyscale at 150 dpi if possible (the bucket's limit is 25 MB).
2. For a new document, also fill in the title, S.I. number, type, year, effective date
   and summary.
3. Only one entry should be marked as the current main agreement.

The fallback files in `content/data/documents/` link to the same Storage addresses.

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

Use the dashboard: **News → New story** or **Events → New event**. The text editor works like
Word, and **Photos** / **Video** add pictures and YouTube or Vimeo links inside the text.
Events appear on the site as branded adverts. Replace the sample stories and events (marked
"Sample") with CEAZ's own before launch.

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

## Content dashboard

At `/admin`. Staff are invited by email; there is no public sign-up.

- **Sign-in:** email, a password of at least 12 characters, and a 6-digit code from an
  authenticator app on every sign-in. Sign-ins last at most 12 hours. Sensitive actions ask
  for a fresh code.
- **Roles**, enforced by the database (row-level security), not just the screens:
  - **Editors** write drafts and press *Ask to publish*.
  - **Admins** publish, change what's live, delete, and look after editors' accounts.
  - **Super admins** look after everyone: they grant the admin and super admin roles, look
    after admins' accounts, send password reset links, set temporary passwords (the person
    must choose their own at next sign-in) and sign people out everywhere. The dashboard always
    keeps at least one super admin.
- **Everyday tools:** a Word-like text editor (Tiptap) with photos and videos, a media
  library, a search palette (Ctrl/⌘ K), a bell for new applications and messages, guided tours
  (*Show me around* on every main page), a Help page, and an audit log of every change.
- **Inbox:** membership applications and contact messages arrive here, with status and
  internal notes.

Setup, roles in full and day-to-day how-to: [docs/content-dashboard.md](docs/content-dashboard.md).
A one-page guide for new staff: [docs/staff-first-day-guide.md](docs/staff-first-day-guide.md).

## Email

Through one free [Resend](https://resend.com) account:

- **Supabase** sends invitations and password reset links through Resend SMTP, using the
  branded templates in [`docs/email-templates/`](docs/email-templates/).
- **The website** (`lib/email.ts`) emails CEAZ's inbox when a membership application arrives
  (a summary and a dashboard link only), emails staff when someone else changes their account,
  and sends news stories to subscribers. Contact-page enquiries send no email: they show in the
  dashboard under Messages.

Without `RESEND_API_KEY` nothing is sent and nothing breaks. Setup steps, including the
Supabase SMTP settings: [docs/content-dashboard.md](docs/content-dashboard.md#email-resend).
For now the sender is `no-reply@moderndigitallabs.co.zw`; switch `EMAIL_FROM` (and the Supabase
sender) to a `ceaz.co.zw` address once that domain is verified in Resend.

## Forms

The membership and contact forms:

- validate with the **same zod schema** in the browser and on the server
  (`lib/schemas/*.ts`), including Zimbabwe phone numbers (`+263…` or `0…`);
- post to server actions in `app/actions/`, which check a **honeypot** field, a minimum fill
  time, an invisible **Cloudflare Turnstile** check (when configured) and a **rate limit**
  (5 per 10 minutes per IP, in memory) before calling the adapter;
- are stored in Supabase by `lib/adapters/membership.ts` and `lib/adapters/contact.ts`.
  Membership applications are also announced to CEAZ's inbox by email; enquiries are not;
- store nothing in the browser.

## Cookies, analytics and Facebook

- A cookie banner offers **Accept optional** or **Reject optional**. The choice is kept in one
  first-party cookie, `ceaz_consent`.
- **No analytics by default.** To switch on, set `NEXT_PUBLIC_ANALYTICS_SRC` (and
  `NEXT_PUBLIC_ANALYTICS_DOMAIN` for Plausible-style scripts). It only loads after consent.
  Update the cookie notice in `content/legal.ts` when you do.
- The Facebook feed (`components/site/facebook-feed.tsx`) uses the official Page Plugin iframe.
  It loads only when a Page URL is set in `content/site.ts`, only when scrolled into view, and
  only after consent (or if the visitor clicks "Show Facebook posts"). CEAZ's Facebook Page
  doesn't exist yet, so the site says "Facebook Page coming soon" until `social.facebook` is set.

## Environment variables

See `.env.example`. Never commit `.env.local`.

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL, also used for links in emails (default `https://ceaz.co.zw`; `https://ceaz.vercel.app` for now) |
| `NEXT_PUBLIC_ANALYTICS_SRC`, `NEXT_PUBLIC_ANALYTICS_DOMAIN` | Optional analytics, consent-gated |
| `NEXT_PUBLIC_FORMS_ENDPOINT` | Static export only: URL the forms POST JSON to |
| `NEXT_OUTPUT` | `standalone` or `export` (see below); empty for a normal Node build |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Content dashboard and site content (Supabase) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only. Stores membership applications and contact messages; invites and removes dashboard users |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile spam check on the forms; skipped when empty |
| `RESEND_API_KEY` | Server-only. Sends the website's emails through Resend; nothing is sent when empty |
| `EMAIL_FROM` | Sender, on a domain verified in Resend (now `CEAZ website <no-reply@moderndigitallabs.co.zw>`) |
| `NOTIFY_EMAIL` | Inbox told about new membership applications (default: the site's general email). Leave it empty unless it's a real, working inbox: alerts to an address that doesn't exist bounce |
| `ALERT_EMAIL` | Inbox emailed when something fails on the live site's server (comma-separate several); empty to only log errors |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, `NEXT_PUBLIC_BING_SITE_VERIFICATION` | Search engine ownership codes (optional) |

The dashboard needs a server (Vercel or Node). A static export (`NEXT_OUTPUT=export`) has no dashboard.

## Deploy

### Option A: Vercel (what CEAZ uses)

The site runs on Vercel at <https://ceaz.vercel.app>. With the GitHub repository connected to
the Vercel project, every push to `main` deploys it. Set the environment variables above in Vercel → Project → Settings, then redeploy.
Database changes are in `supabase/migrations/` and are applied to Supabase separately.

To move to `ceaz.co.zw`: add the domain in Vercel and point its DNS there (at Webdev), then
change `NEXT_PUBLIC_SITE_URL` in Vercel and the Site URL and Redirect URLs in Supabase →
Authentication → URL Configuration.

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

## Monitoring

Two free layers tell someone when the live site has a problem:

1. **Error alerts (built in).** Any failure on the server (a page, a dashboard
   save, a form, the database) is emailed to `ALERT_EMAIL` through Resend, with
   when, where, the error and a reference to find it in Vercel → Logs. The
   same error is emailed at most once every 6 hours, and at most 10 alerts an
   hour. Alerts never include what visitors typed, cookies or private links.
   Code: `instrumentation.ts` and `lib/error-alerts.ts`.
2. **Uptime checks (set up once, outside the code).** Create a free
   [UptimeRobot](https://uptimerobot.com) account and add an HTTP(S) monitor for
   `https://ceaz.vercel.app/api/health` (every 5 minutes, email alerts). That
   address returns 200 only when the website is up **and** can reach the
   database, so it also catches a paused or broken Supabase. Change it to
   `https://ceaz.co.zw/api/health` when the domain moves.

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
- **Dashboard:** invite-only accounts, two-step sign-in for everyone, 12-hour sessions, a fresh
  code for sensitive actions, roles enforced by row-level security, and an audit log nobody can
  edit. See [docs/security-audit.md](docs/security-audit.md).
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

## What's left

Done: Supabase database and storage, the content dashboard with roles and two-step sign-in,
membership applications and contact messages with follow-up, and email through Resend.

Still to do, in suggested order:

1. **Before launch:** CEAZ's current wage figures (typed and signed off), the Data Protection
   Officer and POTRAZ licence details, real news, events and photos in place of the samples,
   and the rest of [`CONTENT_TODO.md`](CONTENT_TODO.md).
2. **Domain:** move from `ceaz.vercel.app` to `ceaz.co.zw`, and send email from a `ceaz.co.zw`
   address.
3. **Facebook Page:** create it, then set `social.facebook` in `content/site.ts`.
4. **Acknowledgement emails** to applicants, and exporting application lists.
5. **Member login and portal:** members-only downloads, profile updates, Labour Desk query
   history.
6. **Paynow payments:** membership fees and event tickets in USD and ZiG (EcoCash, OneMoney,
   InnBucks, cards), plus an "invoice / upload proof of payment" route for corporate members.
   Never store card data.
7. **Opt-in alerts:** email wage-gazette alerts, with unsubscribe.
8. **Shared rate limiting** (database or Redis) once more than one server runs.
9. **Wage calculator**, once structured wage data is published.

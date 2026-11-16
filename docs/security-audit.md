# Security audit: website and content dashboard (15 November 2026)

The public website and the staff dashboard (`/admin`) are one Next.js app on
Vercel, backed by Supabase. This audit checked both: code, database rules,
sign-in, headers, uploads, forms and bots. Each finding says what was wrong,
what changed, and what is left for CEAZ to switch on.

## Summary

| # | Finding | Severity | Status |
|---|---|---|---|
| 1 | Anyone could sign up and get dashboard access (and choose "admin") | **Critical** | Fixed |
| 2 | Password alone opened the dashboard | High | Fixed: two-step sign-in required for all staff, enforced by the database |
| 3 | Session cookie readable by scripts on the page | Medium | Fixed: HttpOnly, Secure, SameSite=Lax |
| 4 | No limit on password or code guessing in the app | Medium | Fixed (plus Supabase's own limits) |
| 5 | Sessions could stay open indefinitely | Medium | Fixed: 12-hour maximum |
| 6 | Dashboard search text passed into a database filter | Low | Fixed: only plain words reach the filter |
| 7 | Invitation links built from a browser-supplied address | Low | Fixed: built on the server |
| 8 | AI crawlers could copy the whole site | Medium (business) | Fixed: robots.txt opt-out **and** server refuses known AI bots |
| 9 | Public sign-ups still switched on in Supabase | Medium | **CEAZ to switch off** (now harmless, see 1) |
| 10 | Leaked-password check off | Low | **CEAZ to switch on** |
| 11 | Form spam: no bot check; per-connection limits too tight for shared Wi-Fi | Medium | Fixed: Cloudflare Turnstile on both forms; membership 10 an hour per connection and 3 per email |
| 12 | Scripts allowed inline by the security policy | Low | Accepted: needed for static pages; mitigated below |
| 13 | Weak passwords allowed (10 characters, no other rules) | Medium | Fixed: password standard below, checked in the browser and on the server |
| 14 | Editors and admins had almost the same rights (editors could publish, change live pages and legal pages) | High | Fixed: editors write drafts, admins publish; enforced by the database |
| 15 | No way to cut off someone's access without deleting their account | Medium | Fixed: Revoke access, enforced by the database; the last admin can't be removed |
| 16 | Any staff member could overwrite an uploaded file in place, changing a live PDF without publishing | Medium | Fixed: only admins can replace files; new uploads always get a new address |
| 17 | Links and file addresses starting with `//` passed as "on this site" but led to other websites | Medium | Fixed: only `https://` addresses or paths on this site |
| 18 | A leader's photo could be any web address; one from another site would break the Leadership page | Low | Fixed: uploaded photos or the site's own images only, checked on save and again on the page |
| 19 | Visitors (anon) still held the database's default write permissions (blocked by row rules) | Low | Fixed: removed; the audit log can't be written by any request either |
| 20 | A signed-in session left open could make sensitive changes without the person present | Medium | Fixed: sensitive actions need the authenticator code from the last 10 minutes (see below) |

## Second audit (15 November 2026, after roles, access, search and tables)

Checked again: every server action (each checks sign-in with the authenticator
code, and admin-only actions check the role), database rules on all tables
including the new Leadership sections and the review queue, storage rules,
the quick search (staff only; plain words reach the filter), redirects after
sign-in (dashboard addresses only), security headers, and dependencies
(`pnpm audit`: no known vulnerabilities). Findings 14 to 19 above came from
this pass. Supabase's security advisor still reports only finding 10.

Accepted: uploaded files live in public storage buckets, so a draft's PDF can
be opened by anyone who has its exact address (each has a random part and
the buckets can't be listed). Keep anything confidential out of uploads until
it is ready to publish.

## What was checked and how it stands

### SQL injection
- The app never builds SQL from user input. Every query goes through
  Supabase's client, which sends values separately from the query
  (parameterised), and Postgres Row Level Security decides what each request
  may touch.
- Database functions only use fixed table names (`format('%I')` with constants).
- The one place user text met a query filter, the dashboard search, now
  strips everything except letters, numbers, spaces and hyphens (finding 6).
- Every form and dashboard action validates its input with strict schemas
  (Zod) before anything is written, and the database repeats key rules
  (allowed values, one current wage schedule, one main agreement, a named
  checker before wages go live).

### Who can do what (database rules)
- **Public visitors** (and anyone holding the public key) can read published
  content only. Drafts, applications, people and the audit log are invisible.
- **Staff** rights apply only after **password + authenticator code** (`aal2`):
  this is checked inside the database, so a stolen password plus direct API
  calls still gets nothing (finding 2).
- **Editors** write drafts and ask for them to be published; they can't publish, change anything live, legal pages or the President's quote.
- **Admins only**: publishing, changing live content, legal pages, deleting, putting wages live, replacing files, managing people, the audit log.
- **Revoked people** get no staff rights at all, from their next click.
- **New accounts get nothing** unless an admin invited them (finding 1). Before
  this fix, Supabase's default open sign-up plus the old sign-up trigger meant a
  stranger could create an account and become an editor, or an admin. No such
  account was ever created (checked: only one user exists).
- The secret service key is used on the server only, for three jobs:
  storing membership applications, inviting and removing people, resetting
  two-step sign-in. It is never sent to a browser.
- Supabase's security advisor reports no issues other than finding 10.

### Password standard
Every dashboard password must have (lib/admin/password.ts, with unit tests):
- at least 12 characters (at most 72);
- an uppercase letter, a lowercase letter, a number and a symbol;
- nothing commonly guessed ("password", "123456", "qwerty", "Zimbabwe",
  "catering" and others), no run of 4 identical characters, no simple
  sequences such as 1234 or abcd;
- not the person's own name, email or "CEAZ".

While typing, a checklist ticks off each rule and a strength bar fills; the
server checks the same rules again before saving, and Supabase refuses a
password that is the same as the old one. With leaked-password protection on
(below), passwords found in public data breaches are refused too.

### Sign-in and sessions
- Two-step sign-in with an authenticator app (Google Authenticator, Microsoft
  Authenticator) is required for every staff member: set up at first sign-in,
  asked for at every sign-in. Lost phone: an admin resets it from People.
- Password guessing: at most 5 tries per account and 10 per connection every
  15 minutes; codes: 8 tries per 10 minutes. Supabase adds its own limits.
- Error messages never say whether an email has an account.
- Sessions end 12 hours after sign-in; removing a person, revoking their
  access, or resetting their two-step sign-in takes effect on their next click.
  Revoked access is enforced by the database, and it refuses to leave the
  dashboard without an admin who can sign in.
- Session cookies are HttpOnly (page scripts can't read them), Secure on HTTPS
  and SameSite=Lax. Dashboard actions also check the request's origin
  (built into Next.js), which blocks cross-site form posts.

### Confirming it's you (sensitive actions)
These need the authenticator code entered within the last 10 minutes; the
dashboard asks for it once, then carries on:
- People and access: inviting, changing a role, revoking or restoring access,
  removing a person, resetting two-step sign-in.
- Personal data: deleting a membership application or a contact message.
- Official details: saving contact details (where enquiries go) and legal pages.
- Money: making a wage schedule current, deleting a wage schedule.
- Files: deleting an uploaded file (and only if no page uses it).
Everything that deletes or removes anything asks "Are you sure?" first.

### Pages, headers and content
- Strict security headers on every page: Content-Security-Policy (only this
  site's own scripts; frames limited to Facebook and Google Maps), no framing
  of the site (clickjacking), HSTS, no MIME sniffing, a tight referrer and
  permissions policy.
- Dashboard pages are never cached or indexed.
- Article text written in the dashboard is rendered without raw HTML, and only
  web, email and phone links are allowed (no `javascript:` links), so a story
  can't carry a script.
- Uploads go straight to Supabase Storage through one-time links; only PDFs
  (25 MB) and JPEG, PNG or WebP photos (8 MB) are accepted, and only signed-in
  staff can upload. Files can't be listed by the public.

### Forms (membership, contact)
Layered, as on most well-run sites:
1. **Hidden trap** (honeypot) field and a **minimum fill time**: simple bots are
   quietly ignored.
2. **Cloudflare Turnstile** (`lib/turnstile.ts`, `components/forms/turnstile.tsx`):
   an invisible check that a person is sending the form; only suspicious
   visitors see a one-click challenge. The server verifies every token with
   Cloudflare, and the token must be for that form. If Cloudflare is
   unreachable, real people aren't turned away; the other layers still apply.
3. **Rate limits**: membership applications, at most 10 an hour per connection
   (office, home or venue Wi-Fi) and 3 an hour per email address; contact
   messages, 30 per 10 minutes per connection and 5 per 10 minutes per email.
4. **Strict validation** on the server, and applications stored server-side
   only (no public way to write to the database).
5. **Staff review** of every application.

Rate limits are kept in each server's memory, so on Vercel they reset when an
instance restarts; Turnstile and the Vercel Firewall rules below cover that gap.

### AI scraping
- `robots.txt` tells 30+ AI crawlers (OpenAI, Anthropic, Common Crawl, Google's
  AI training, Apple, Meta, ByteDance, Perplexity and others) to stay out, and
  every page sends `X-Robots-Tag: noai, noimageai`.
- Because some crawlers ignore robots.txt, the server also refuses them with
  "403 Forbidden" (tested: GPTBot and ClaudeBot refused; Googlebot and normal
  browsers served). The list is in `lib/ai-bots.ts`.
- Search engines (Google, Bing) are not affected, so the site stays findable.
- Limits: a scraper can fake a normal browser's name. The Vercel Firewall
  steps below catch most of those.

## What CEAZ needs to switch on

In **Supabase** (Dashboard → Authentication):
1. **Sign In / Providers → Email: turn off "Allow new users to sign up".**
2. **Password security** (Authentication → Providers → Email, or Auth → Policies):
   minimum length **12**; required characters **lowercase, uppercase, digits and
   symbols**; and **leaked-password protection on** (if your plan allows). This
   makes Supabase itself enforce the standard, even for accounts created in
   the Supabase dashboard.
3. **Multi-Factor: keep "TOTP (App Authenticator)" enabled** (it is by default).
4. **Sessions** (paid plans): set a time-box of 12 hours and an inactivity
   timeout of 1 hour as a second line behind the app's own limit.
5. Custom SMTP, Site URL and redirect URLs: see `docs/content-dashboard.md`.

In **Vercel** (Project → Firewall):
1. **Bot Protection: on.** Challenges automated traffic that pretends to be a browser.
2. **AI Bots managed ruleset: Deny.** Blocks AI crawlers at Vercel's edge, before they reach the app.
3. **Rate-limit rules**: for example 10 requests a minute per IP on `/admin/login`,
   and 5 a minute on `/membership` and `/contact` form posts.
4. **Attack Challenge Mode**: turn on only while under attack.

In **Cloudflare** (free account):
1. Turnstile → **Add widget**: name "CEAZ forms", add the domain (`ceaz.co.zw`,
   plus your Vercel preview domain), mode **Managed**.
2. Put the two keys in Vercel: `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and
   `TURNSTILE_SECRET_KEY` (server-only). Redeploy. Until then the check is skipped.

Optional, recommended:
- Keep **dependencies updated** (`pnpm update`) and check `pnpm audit` monthly.
- Review the **Audit log** monthly, and **People** whenever someone leaves.
- Turn on **Point-in-Time Recovery** or regular backups in Supabase before launch.

## Accepted risk
- The Content-Security-Policy allows inline scripts, because Next.js inlines
  page data in static pages. Mitigations: no user HTML is ever rendered, all
  text is escaped, session cookies are HttpOnly, and the dashboard rejects
  cross-site actions.

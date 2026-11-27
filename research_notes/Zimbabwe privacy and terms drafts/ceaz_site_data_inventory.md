# CEAZ website: personal data inventory and review of the current legal drafts

Scope: a read-only audit of the source code at /Users/admin/Documents/Work/CAEZ (Next.js 16, Supabase, Resend, Vercel) on 27 November 2026, plus the processors' public data-location pages. "Source" links for code are repo-relative file paths with line numbers (file:line). No secrets are reproduced. The live Supabase `legal_pages` rows (edited in the dashboard) could not be read, so this review covers the code fallback drafts (`content/legal.ts`) and the seed (`supabase/seed.sql`).

## 1. Forms: fields, purpose, implied legal basis, destination

### Takeaway
There are three public forms: contact, membership application and event registration (with a waiting list). Each one stores its data in Supabase through the server-only service key. Each has a required privacy checkbox and an optional, unticked news opt-in. The opt-in on the event form is stored but never added to the news mailing list. Its wording also promises "future event invitations", which no code sends. Event registration sends the registrant a confirmation email through Resend, and both membership applications and registrations send a summary alert to CEAZ's inbox.

### Cited Findings

**Shared anti-abuse steps on all three forms**
- Every server action reads the visitor's IP (`x-forwarded-for`, then `x-real-ip`) and uses it as an in-memory rate-limit key. The keys are `contact-ip`: 30 per 10 min, `membership-ip`: 10 per hour and `registration-ip`: 20 per hour. A second key uses the email address: contact 5 per 10 min, membership 3 per hour, registration 5 per hour — [app/actions/contact.ts:20-50](app/actions/contact.ts), [app/actions/membership.ts:21-52](app/actions/membership.ts), [app/actions/registration.ts:33-50](app/actions/registration.ts), [lib/rate-limit.ts:9-30](lib/rate-limit.ts)
- The rate-limit store is a process-memory `Map`. It "resets when the server restarts and is not shared between instances", and old keys are pruned once the map passes 5,000 entries. IPs and emails are never written to the database by this mechanism — [lib/rate-limit.ts:3-25](lib/rate-limit.ts)
- Every form has a honeypot field (`company_website`) and a fill-time field (`form_elapsed_ms`, minimum 2.5 s). Contact and membership submissions that look like bots get a fake success and are not stored — [lib/schemas/common.ts:63-83](lib/schemas/common.ts), [app/actions/contact.ts:14-17](app/actions/contact.ts)
- Cloudflare Turnstile: the server posts the token plus the visitor's IP (`remoteip`) to `challenges.cloudflare.com/turnstile/v0/siteverify`. The check is skipped when no secret key is set — [lib/turnstile.ts:18-37](lib/turnstile.ts)

**Contact form** (`/contact`)
- Fields: name (required, 2–100), organisation (optional), email (required), phone (optional, Zimbabwe format), subject (General enquiry / Membership and fees / Labour Desk question / Events and training / Media / Other), message (required, 10–3000), consentPrivacy (required), consentUpdates (optional) — [lib/schemas/contact.ts:4-30](lib/schemas/contact.ts)
- Consent wording: "I agree that CEAZ may use these details to reply to me, as explained in the privacy notice". The optional box reads "Send me CEAZ news and wage alerts by email. I can unsubscribe at any time. (Optional)" — [components/forms/contact-form.tsx:119-131](components/forms/contact-form.tsx)
- Stored in `contact_messages` with reference `CEAZ-C-…`. The table also holds staff-only `status` (new/replied/closed), `notes`, timestamps and `updated_by` — [lib/adapters/contact.ts:30-42](lib/adapters/contact.ts), [supabase/migrations/20261115000008_contact_messages.sql:4-18](supabase/migrations/20261115000008_contact_messages.sql), [supabase/migrations/20261118000026_contact_news_optin.sql:4](supabase/migrations/20261118000026_contact_news_optin.sql)
- No email is sent for enquiries ("CEAZ's decision, 18 November 2026"). They appear only in the dashboard. The code comment says Labour Desk messages "may contain sensitive details" — [lib/adapters/contact.ts:11-13, 44-46](lib/adapters/contact.ts)

**Membership application** (`/membership`, multi-step)
- Fields: organisationName, tradingName (optional), sector, establishmentClass, employees, city, physicalAddress, contactName, jobTitle, email, phone (required), necRegistration (optional), heardAbout (optional), consentPrivacy (required), consentUpdates (optional) — [lib/schemas/membership.ts:16-39](lib/schemas/membership.ts)
- Consent wording: "I agree that CEAZ may use these details to process this application, as explained in the privacy notice". The optional box reads "Send me CEAZ news and wage alerts by email…" — [components/forms/membership-form.tsx:342-355](components/forms/membership-form.tsx)
- Stored in `membership_applications` with reference `CEAZ-M-…` and status new/contacted/approved/declined, plus staff notes — [lib/adapters/membership.ts:36-56](lib/adapters/membership.ts), [supabase/migrations/20261115000003_membership_applications.sql:4-26](supabase/migrations/20261115000003_membership_applications.sql)
- A summary email goes to CEAZ's inbox through Resend. It contains the organisation name, city, contact name, job title, reference and a dashboard link — [lib/adapters/membership.ts:59-70](lib/adapters/membership.ts)

**Event registration with waiting list** (on `/events/<slug>`)
- Fields: event slug, name (2–120), organisation (2–160), jobTitle (optional), email, phone ("Phone or WhatsApp", required), attendees (1–10), member (yes/no/unsure), needs ("Dietary or access needs", optional, ≤500, hint "For example vegetarian meals, or step-free access."), consentPrivacy (required), consentUpdates (optional) — [lib/schemas/registration.ts:14-30](lib/schemas/registration.ts), [components/forms/registration-form.tsx:88-136](components/forms/registration-form.tsx)
- Consent wording: "I agree that CEAZ may use these details to manage my registration and contact me about this event, as explained in the privacy notice". The optional box reads "Send me CEAZ news and future event invitations by email. I can unsubscribe at any time. (Optional)" — [components/forms/registration-form.tsx:139-148](components/forms/registration-form.tsx)
- Stored in `event_registrations` through the database function `register_for_event()`. Columns: reference `CEAZ-E-…`, name, organisation, job_title, email (lower-cased), phone, attendees, member, needs, consent_updates, status, notes, timestamps, updated_by. Only one registration is allowed per email per event — [supabase/migrations/20261127000030_event_registrations.sql:42-64](supabase/migrations/20261127000030_event_registrations.sql), [lib/adapters/registration.ts:42-54](lib/adapters/registration.ts)
- Migration 31 does two things. It removes "email the office" registration (registration modes are now form, link or none). It also adds the status `waitlisted`: when an event is full, the visitor is waitlisted instead of refused, and staff move them to `registered` by hand — [supabase/migrations/20261127000031_registration_form_only.sql:1-21, 80-88](supabase/migrations/20261127000031_registration_form_only.sql)
- The registrant gets an email through Resend. It is either "You're registered: …" (name, organisation, number of people, when and where, a calendar link, the reference) or "On the waiting list: …". Replies go to the office address. CEAZ's inbox also gets an alert with the organisation, number of people and reference — [app/actions/registration.ts:78-114](app/actions/registration.ts)
- Staff can export one event's registrations to CSV: reference, name, job title, organisation, email, phone, people, member, dietary/access needs, status, registered time — ["app/admin/(workspace)/registrations/[slug]/export.csv/route.ts":24-54](app/admin/(workspace)/registrations/[slug]/export.csv/route.ts)
- Staff change a registration's status (registered/waitlisted/attended/cancelled). Admins can delete all registrations for an event ("personal data no longer needed") — [app/admin/registration-actions.ts:13-51](app/admin/registration-actions.ts)

**News-alert subscribers and unsubscribe**
- `news_subscribers` holds email, name, source (`'membership'` or `'contact'` only), a 48-hex-character unsubscribe token, `subscribed_at` and `unsubscribed_at`. A trigger adds anyone who ticked `consent_updates` on a membership application or contact message. The same migration backfilled everyone who had already opted in — [supabase/migrations/20261118000027_news_subscribers.sql:6-69](supabase/migrations/20261118000027_news_subscribers.sql)
- The trigger is attached only to `membership_applications` and `contact_messages`. Nothing attaches it to `event_registrations`, and the `source` check does not allow an event value. So an event registrant's news/invitation opt-in is stored in `event_registrations.consent_updates` and never acted on — [supabase/migrations/20261118000027_news_subscribers.sql:11, 52-55](supabase/migrations/20261118000027_news_subscribers.sql), [supabase/migrations/20261127000030_event_registrations.sql:54](supabase/migrations/20261127000030_event_registrations.sql)
- An admin emails a published news story to active subscribers through the Resend batch API, 100 per batch. Each email carries a personal unsubscribe link and the `List-Unsubscribe` and `List-Unsubscribe-Post` (one-click) headers. Each send is written to the audit log — [lib/news-mailer.ts:40-148](lib/news-mailer.ts), [app/admin/actions.ts:1185-1200](app/admin/actions.ts)
- Unsubscribing sets `unsubscribed_at`; the row is not deleted. It works from the `/unsubscribe` page (a confirm button, rate-limited per IP at 20 per 10 min) or the one-click POST at `/api/unsubscribe` — [lib/news-mailer.ts:151-164](lib/news-mailer.ts), [app/actions/unsubscribe.ts:7-13](app/actions/unsubscribe.ts), [app/api/unsubscribe/route.ts:9-14](app/api/unsubscribe/route.ts)
- Ticking the box again on a later form clears `unsubscribed_at` and re-subscribes the person — [supabase/migrations/20261118000027_news_subscribers.sql:41-46](supabase/migrations/20261118000027_news_subscribers.sql)

**Combined "Contacts" view**
- `contact_people` groups every membership application and contact message by email address into one record per person. The record holds name, organisations, phones, job title, city, sector, class, opt-in, first and last dates, number of forms, every submission, and a search string. Event registrations are not included — [supabase/migrations/20261115000012_contact_people_view.sql:6-35](supabase/migrations/20261115000012_contact_people_view.sql)

### Inferences
- Implied legal bases:
  - Contact form: consent (the checkbox), or legitimate interest in replying.
  - Membership: steps before membership at the applicant's request, plus consent.
  - Event registration: performing the registration the visitor asked for, plus consent for later contact.
  - Newsletter: consent.
  - Anti-spam IP checks: legitimate interest.
- "Dietary or access needs" can reveal health or disability (access needs) or religious belief (for example halal or kosher meals). These count as sensitive personal information under the Cyber and Data Protection Act. The current drafts say the site "is not intended to collect special or sensitive personal information", so the policy needs a specific clause covering this field.
- The Labour Desk subject on the contact form invites employment disputes. These may contain third-party (employee) data, so the drafts' warning against sending employee health or disciplinary details is still relevant.
- The event form's opt-in promises something the code does not deliver. Either the trigger should be extended to `event_registrations`, or the policy should say the event opt-in is recorded and used manually.

### Gaps
- Whether the waiting-list confirmation is sent by staff by email or by phone is not coded ("CEAZ will contact you to confirm it"). The channel is a staff process.
- The live values of `NOTIFY_EMAIL` and `EMAIL_FROM` were not inspected, so the inbox that receives the alerts is not confirmed. The default is the site's general email.

## 2. Staff and dashboard data (accounts, two-factor, audit log, profiles)

### Takeaway
Staff use Supabase Auth with invitation-only accounts and mandatory authenticator-app two-factor sign-in (database-enforced `aal2`). Each staff profile holds a full name, role, revoked flag, onboarding timestamp and a must-change-password flag. The audit log records who did what and when. Its label stores the name of the person a row concerns (for contact messages and registrations), the log cannot be edited or deleted, and those names stay after the underlying records are deleted.

### Cited Findings
- `profiles` holds: id (linked to `auth.users`), full_name, role (editor/admin, later superadmin) and created_at. Later migrations add `revoked`, `onboarded_at` and `must_change_password` — [supabase/migrations/20261115000001_ceaz_content.sql:16-21](supabase/migrations/20261115000001_ceaz_content.sql), [supabase/migrations/20261115000013_revoke_access.sql:5](supabase/migrations/20261115000013_revoke_access.sql), [supabase/migrations/20261116000018_onboarding.sql:2](supabase/migrations/20261116000018_onboarding.sql), [supabase/migrations/20261117000024_super_admin.sql:22](supabase/migrations/20261117000024_super_admin.sql)
- Accounts are invitation-only. A profile is created from the invitation's `full_name` metadata — [supabase/migrations/20261115000005_invited_users_only.sql:13-16](supabase/migrations/20261115000005_invited_users_only.sql)
- Two-step sign-in is enforced in the database: staff rights apply only to `aal2` sessions, that is sessions that passed an authenticator-app code. Staff sign in with email, password and a 6-digit code — [supabase/migrations/20261115000006_require_two_factor.sql:1-15](supabase/migrations/20261115000006_require_two_factor.sql), [docs/content-dashboard.md:8-10](docs/content-dashboard.md)
- `notification_state` stores when each staff member last opened the notification bell (`seen_at`) — [supabase/migrations/20261115000009_notification_state.sql:3-6](supabase/migrations/20261115000009_notification_state.sql)
- `audit_log` columns: at, actor (staff id), actor_name, action, table_name, row_id, label, changes. "Read by admins only; nobody can edit or delete entries through the API" — [supabase/migrations/20261115000004_audit_log.sql:1-21](supabase/migrations/20261115000004_audit_log.sql)
- `label` is the first non-empty value of title, name, organisation_name, question, full_name or key. Changed fields are recorded by name only, so personal data in long-text fields is not copied. Website-originated inserts have actor_name 'Website' — [supabase/migrations/20261118000027_news_subscribers.sql:120-129](supabase/migrations/20261118000027_news_subscribers.sql), [supabase/migrations/20261115000004_audit_log.sql:49-57](supabase/migrations/20261115000004_audit_log.sql)
- Audit triggers are on `membership_applications` and `profiles`, among content tables [20261115000004:77-83](supabase/migrations/20261115000004_audit_log.sql), on `contact_messages` [20261115000008:24-25](supabase/migrations/20261115000008_contact_messages.sql) and on `event_registrations` [20261127000030:69-71](supabase/migrations/20261127000030_event_registrations.sql). `news_subscribers` has none.
- Account actions (password resets, sign-outs, two-step resets) are logged under table "accounts" with the target's name. The affected staff member is emailed through Resend when someone else changes their account — [app/admin/actions.ts:942-955](app/admin/actions.ts), [lib/email.ts:114-124](lib/email.ts)
- Dashboard browser storage (localStorage): `ceaz-ws-recent`, `ceaz-ws-favourites` and `ceaz-ws-sidebar-hidden` — [components/admin/workspace-store.ts:12](components/admin/workspace-store.ts)
- Staff invitations and password resets are sent by Supabase through Resend SMTP — [docs/content-dashboard.md:150-163](docs/content-dashboard.md)
- Server error alerts are emailed to `ALERT_EMAIL`. They contain the page path (without the query string), the error and a log reference. They "never include cookies, headers or anything a visitor typed" — [lib/error-alerts.ts:1-18](lib/error-alerts.ts), [instrumentation.ts:9-27](instrumentation.ts)

### Inferences
- An internal or staff privacy notice, or a short clause in the Privacy Policy, should cover staff accounts, two-step sign-in, the audit trail and account-change emails.
- The audit log keeps registrants' and contacts' names (the `label` column) indefinitely, even after an admin deletes the registrations. Any retention statement such as "securely deleted" should mention this, or the label should be pseudonymised. This is a code finding, not a legal conclusion.

### Gaps
- Supabase Auth also stores staff email, sign-in timestamps and similar fields in `auth.users`. That is standard Supabase behaviour and not visible in this repository's migrations.

## 3. Cookies and browser storage, analytics, embeds, Turnstile, IP use

### Takeaway
Only one first-party cookie, `ceaz_consent` (180 days), is set for the public. Supabase sign-in cookies exist only for staff. Several sessionStorage keys are used, not just the map key the drafts mention. Analytics is off unless an environment variable is set, and when on it loads only after consent. Facebook and Google Maps iframes load only after consent or a "show once" click. Two gaps: YouTube (nocookie) video embeds in news stories load without consent, and Cloudflare Turnstile loads on every form page.

### Cited Findings
- Consent cookie `ceaz_consent`: value accepted or rejected, Max-Age 180 days, Path=/, SameSite=Lax, Secure on HTTPS. "Accept optional" switches on analytics, the Facebook feed and the Google map — [lib/consent.ts:5-29](lib/consent.ts)
- Banner text: "We use necessary cookies to run this site. With your permission we would also use analytics cookies and show our Facebook feed and office map, which let Facebook and Google set cookies." The two buttons are "Reject optional" and "Accept optional" with equal weight. "Cookie settings" re-opens the choice — [components/site/cookie-banner.tsx:22-60](components/site/cookie-banner.tsx)
- sessionStorage keys:
  - `ceaz_intro`: homepage intro played once per session — [lib/consent-boot.ts:21-22](lib/consent-boot.ts), [components/site/site-intro.tsx:22](components/site/site-intro.tsx)
  - `ceaz_event_card:<slug>`: open, pill or hidden state of the floating event card — [components/site/floating-event.tsx:11, 37-61](components/site/floating-event.tsx)
  - `ceaz_show_map`: the visitor chose "Show map" for this visit — [components/site/map-embed.tsx:15-35](components/site/map-embed.tsx)
  - `ceaz-snow-seen`: seasonal snow effect — [components/site/christmas-snow.tsx:15, 32-33](components/site/christmas-snow.tsx)
- The boot script also reads non-identifying device signals locally to decide on the intro animation: `navigator.connection`, `deviceMemory`, `hardwareConcurrency` and `webdriver`. Nothing is sent — [lib/consent-boot.ts:20-23](lib/consent-boot.ts)
- Analytics: a generic "Plausible-style" script loads only if `NEXT_PUBLIC_ANALYTICS_SRC` is set and consent is "accepted". It is off by default, and `.env.example` leaves it blank — [components/site/analytics.tsx:6-16](components/site/analytics.tsx), [.env.example:6-9](.env.example)
- Facebook Page plugin iframe (no SDK script): loads only when `site.social.facebook` is set, the iframe is scrolled into view, and the visitor has accepted or clicked "Show Facebook posts". The Page URL is currently `null`, so a "Follow us" card with "[CEAZ to supply: Facebook Page URL]" shows instead — [components/site/facebook-feed.tsx:8-56, 100-114](components/site/facebook-feed.tsx), [content/site.ts:49-52](content/site.ts)
- Facebook videos in news articles are also gated on consent or "just this once" — [components/site/article-media.tsx:66-70](components/site/article-media.tsx)
- YouTube videos in news articles are embedded from `youtube-nocookie.com` with no consent gate in the component — [lib/media-embed.ts:9, 57-63](lib/media-embed.ts), [components/site/article-media.tsx:47-51](components/site/article-media.tsx)
- Google Maps iframe: loads on accept or "Show map". The comment notes "Google may set cookies and sees the visitor's IP address" — [components/site/map-embed.tsx:8-53](components/site/map-embed.tsx), [content/site.ts:40](content/site.ts)
- Turnstile: the Cloudflare script (`challenges.cloudflare.com/turnstile/v0/api.js`) loads on any page with a form once a site key is set, in "interaction-only" appearance. It is not consent-gated — [components/forms/turnstile.tsx:17-61](components/forms/turnstile.tsx)
- The Content Security Policy allows frames from facebook.com, youtube-nocookie.com, google.com, maps.google.com and challenges.cloudflare.com — [next.config.mjs:55](next.config.mjs)
- Fonts come from `next/font/google` (Figtree) — [app/layout.tsx:2](app/layout.tsx). Next.js self-hosts these at build time, so visitors' browsers make no requests to Google — [Next.js font docs](https://nextjs.org/docs/app/getting-started/fonts)
- Cloudflare's Turnstile Privacy Addendum says Cloudflare is a data controller of the "Signals" it processes to improve Turnstile's bot detection — [Cloudflare Turnstile Privacy Addendum](https://www.cloudflare.com/turnstile-privacy-policy/)
- Turnstile analytics break traffic down by IP address, country, browser, user agent, ASN and OS — [Cloudflare Turnstile Analytics docs](https://developers.cloudflare.com/turnstile/turnstile-analytics/)
- IP logging in the app: IPs are used only for in-memory rate limits and sent to Cloudflare for verification. The app writes no IP to the database. Vercel runtime logs show request path, user agent, search params and region. Retention is 1 hour on Hobby, 1 day on Pro, and 30 days with Observability Plus — [Vercel Runtime Logs](https://vercel.com/docs/observability/runtime-logs)

### Inferences
- The Cookie Notice should list all four sessionStorage keys. Staff dashboard localStorage could go in a staff-area note.
- Turnstile is defensible as strictly necessary security, but it is a third-party script that receives IP and browser signals on form pages, and Cloudflare also acts as a controller. The Privacy Policy should name it.
- YouTube nocookie embeds still contact Google and may use local storage once played. Either gate them on consent like Facebook, or disclose them in the Cookie Notice.

### Gaps
- I did not confirm whether Vercel Web Analytics or Speed Insights is switched on in the Vercel dashboard. No `@vercel/analytics` package is in `package.json`, so probably not.
- I did not confirm whether a Vercel Firewall or Bot Protection is active. `CONTENT_TODO.md:163` lists it as still to do. If active, it processes IPs on every request.

## 4. Third-party processors and likely data locations

### Takeaway
All personal data leaves Zimbabwe:
- Supabase database in London (eu-west-2).
- Vercel functions, by default in Washington, D.C. (iad1) unless changed in the dashboard. The repo has no `vercel.json`.
- Resend account data, stored in the US whichever sending region is used.
- Cloudflare (Turnstile), and Google and Meta (optional embeds), which are US-headquartered.

### Cited Findings
- Supabase project "ceaz-website", London region — [docs/content-dashboard.md:4](docs/content-dashboard.md). London is region code `eu-west-2` — [Supabase regions](https://supabase.com/docs/guides/platform/regions)
- The project URL in `.env.local` is a standard `https://<project-ref>.supabase.co` host, which does not reveal the region (ref redacted).
- Vercel Functions "execute in Washington, D.C., USA (iad1) for all new projects" unless the default region is changed — [Vercel function regions](https://vercel.com/docs/functions/configuring-functions/region). The repo has no `vercel.json` and no `preferredRegion` (checked).
- Vercel serves static content from the CDN region closest to the visitor — [Vercel function regions](https://vercel.com/docs/functions/configuring-functions/region)
- Resend sending regions: us-east-1, eu-west-1, sa-east-1 and ap-northeast-1. "All account data, including email metadata, logs, and API records, is stored in the United States, regardless of the sending region" — [Resend regions](https://resend.com/docs/dashboard/domains/regions)
- Resend sends, through the API:
  - registrant confirmations and waiting-list emails
  - CEAZ inbox alerts for applications and registrations
  - news emails to subscribers
  - staff account-change notices
  - error alerts
  - Supabase invitation and reset emails (via SMTP)
  
  Sources: [app/actions/registration.ts:85-114](app/actions/registration.ts), [lib/news-mailer.ts:117](lib/news-mailer.ts), [docs/content-dashboard.md:156-163](docs/content-dashboard.md)
- Resend's free plan: the code cites a 100-a-day limit shared with Supabase auth emails, so form alerts are capped at 25 per table per 24 hours — [lib/email.ts:88-110](lib/email.ts)
- Cloudflare Turnstile receives the token, the visitor's IP and browser signals — [lib/turnstile.ts:30-37](lib/turnstile.ts), [Cloudflare Turnstile Privacy Addendum](https://www.cloudflare.com/turnstile-privacy-policy/)
- The legal-page TODO says the hosting provider and data location are "no longer shown on the website" but "must still be declared in the POTRAZ licence application", and lists processor agreements "with each vendor (host, email, analytics)" as outstanding — [CONTENT_TODO.md:105, 109](CONTENT_TODO.md)

### Inferences
- The Privacy Policy's transfer section should name the destinations: the UK (Supabase), the US (Vercel by default, Resend account data, Cloudflare, Google, Meta), and Ireland or the US for Resend sending, depending on the region chosen for the domain.
- CEAZ should check the Vercel project's Function Region setting. Choosing London (`lhr1`) would put compute next to the database. `iad1` adds a US transfer for every form submission.

### Gaps
- I did not fetch Supabase's, Vercel's and Cloudflare's own subprocessor and DPA pages. The report writer should treat Cloudflare's, Google's and Meta's processing locations as "global, US-headquartered", without a specific citation here.
- I could not determine which Resend sending region the `ceaz.co.zw` domain was set up with, because that is a dashboard setting.

## 5. Retention: what is coded and what is stated

### Takeaway
Nothing deletes data automatically. The only deletion features are admin-only:
- delete a contact message
- delete a membership application
- delete all of one event's registrations

Unsubscribing keeps the subscriber row with a timestamp, and the audit log keeps names permanently. The drafts use general "as long as necessary" wording. CONTENT_TODO says to set periods in an internal records policy.

### Cited Findings
- Admin delete policies exist on `membership_applications`, `contact_messages` and `event_registrations` — [20261115000003:38-39](supabase/migrations/20261115000003_membership_applications.sql), [20261115000008:32-33](supabase/migrations/20261115000008_contact_messages.sql), [20261127000030:81-83](supabase/migrations/20261127000030_event_registrations.sql)
- The "delete every registration for one event" action exists — [app/admin/registration-actions.ts:37-51](app/admin/registration-actions.ts)
- `news_subscribers` has no delete policy. Unsubscribing sets `unsubscribed_at` only — [supabase/migrations/20261118000027_news_subscribers.sql:21-25](supabase/migrations/20261118000027_news_subscribers.sql), [lib/news-mailer.ts:151-158](lib/news-mailer.ts)
- The audit log "can't be edited or deleted" — [docs/content-dashboard.md:39](docs/content-dashboard.md)
- Application statuses are new/contacted/approved/declined [20261115000003:21](supabase/migrations/20261115000003_membership_applications.sql). Message statuses are new/replied/closed [20261115000008:13](supabase/migrations/20261115000008_contact_messages.sql). Registration statuses are registered/waitlisted/attended/cancelled [20261127000031:20-21](supabase/migrations/20261127000031_registration_form_only.sql).
- The consent cookie lasts 180 days [lib/consent.ts:16](lib/consent.ts). Rate-limit entries last 10 minutes to 1 hour, in memory [lib/rate-limit.ts](lib/rate-limit.ts). Vercel runtime logs last 1 hour (Hobby) or 1 day (Pro) [Vercel Runtime Logs](https://vercel.com/docs/observability/runtime-logs).
- Code comments in the adapters say records should be kept "only as long as the privacy notice says" — [lib/adapters/contact.ts:12-13](lib/adapters/contact.ts), [lib/adapters/membership.ts:16-18](lib/adapters/membership.ts), [lib/adapters/registration.ts:14-16](lib/adapters/registration.ts)
- CONTENT_TODO items:
  - Retention: "the Privacy Policy now uses standard wording ('as long as necessary'); set internal periods in CEAZ's records policy" — [CONTENT_TODO.md:107](CONTENT_TODO.md)
  - DPO name and email, and the POTRAZ data controller licence number, both flagged red (outstanding) — [CONTENT_TODO.md:17-18](CONTENT_TODO.md)
  - Practitioner review before setting `isDraft: false` — [CONTENT_TODO.md:108](CONTENT_TODO.md)
- The dashboard Settings page flags a missing DPO and a missing POTRAZ licence — ["app/admin/(workspace)/settings/page.tsx":45](app/admin/(workspace)/settings/page.tsx)

### Inferences
- The retention section should add event registrations and waiting lists, which can be deleted per event after the event, and unsubscribed records, which are kept to honour the opt-out.
- Concrete periods are a CEAZ decision. The code supports manual deletion only.

### Gaps
- There is no written records or retention policy in the repo.
- No POTRAZ licence number has been supplied.

## 6. Current legal drafts: summary, placeholders, outdated items, DPO references

### Takeaway
Two sets of drafts exist. One is the formal code fallback in `content/legal.ts`, dated 15 November 2026, with `isDraft: true` on all three documents. The other is an older, plainer seed in `supabase/seed.sql`, dated 14 November 2026. The seed is probably what the live database started with, unless staff have edited it since.

Both name a DPO section ("Name: …"), which must be removed. Both omit event registrations or describe them inadequately, and both omit the specific processors and the new sessionStorage keys. The seed also has an outdated email (admin@ceaz.co.zw) and a differently worded address.

### Cited Findings

**Organisation details used on the site** — [content/site.ts:10-59](content/site.ts)
- Name: "Catering Employers' Association of Zimbabwe" (CEAZ). Domain: ceaz.co.zw
- Email (general and accounts): ceaz.zim@gmail.com ("the one address CEAZ reads for all correspondence", confirmed 16 November 2026)
- Phone: +263 8644 020 947
- Address: Paternoster Court, Office 1, 157 Josiah Chinamano Avenue, Harare, Zimbabwe
- Office hours: Monday to Friday, 8am to 4.30pm
- `dataProtectionOfficer` {name, email} and `potrazLicence`: both `tbc(...)` placeholders

**Privacy Policy** (`content/legal.ts:22-174`)
- Intro: cites the Cyber and Data Protection Act [Chapter 12:07] and SI 155 of 2024 — [content/legal.ts:24](content/legal.ts)
- Section headings:
  - "Scope and application"
  - "The data controller", with tokens {{address}}, {{email}}, {{phone}} and {{POTRAZ licence}}
  - "Data Protection Officer"
  - "Personal information we collect"
  - "Purposes and lawful basis of processing"
  - "Disclosure of personal information"
  - "Transfers outside Zimbabwe"
  - "Retention"
  - "Security"
  - "Your rights"
  - "Children"
  - "Changes to this Policy"
  
  Source: [content/legal.ts:29-172](content/legal.ts)
- What it collects (lines 64-70): membership applications, enquiries, communication preferences, technical information (IP) and cookies. **Event registrations and waiting lists are not mentioned. The dietary/access field and Labour Desk content are not mentioned.**
- Scope (line 32) says "through our membership application and contact forms" only. **This is outdated: the event registration form is missing.**
- Disclosure (lines 93-102) refers generically to "service providers who host, secure and support". **It names only Google and Meta.** Supabase, Vercel, Resend and Cloudflare Turnstile are not named. YouTube is missing.
- Transfers (line 109) are described generically. **No countries are named.**
- Retention (lines 117-125) has no event-registration item. It says "securely deleted or anonymised", which conflicts with the audit-log labels that persist.
- Security (line 132) mentions encryption in transit, restricted access, staff two-step authentication and logging of changes. This is accurate.
- Rights (lines 143-153) say to "write to our Data Protection Officer at {{DPO email}}".
- Sensitive data (line 72): "not intended to collect special or sensitive personal information". **This is now inaccurate, given the "Dietary or access needs" field.**

**Cookie Notice** (`content/legal.ts:176-245`)
- Section headings: "What cookies are", "Strictly necessary cookies", "Functional storage", "Optional cookies", "Legal basis", "Managing your preferences", "Changes and contact"
- Turnstile is described as "used on the membership and contact forms" (line 196). **Outdated: it is also on the event registration form** — [components/forms/registration-form.tsx:149](components/forms/registration-form.tsx)
- Functional storage (line 205) mentions the map choice and "certain display preferences" and says this storage is "cleared when you close your browser tab". No key names are given apart from implicitly `ceaz_show_map`.
- The optional cookies list has analytics "if enabled", Facebook and Google Maps. **YouTube is missing.**
- "Changes and contact" (line 240) directs questions to "our Data Protection Officer at {{DPO email}}".

**Terms of Use** (`content/legal.ts:247-356`)
- Section headings: "Information only; no legal advice", "Accuracy and availability", "Limitation of liability", "Intellectual property" (cites the Copyright and Neighbouring Rights Act [Chapter 26:05]), "Acceptable use" (includes a ban on scraping and AI tools), "Forms and membership applications", "Third-party websites" (NEC, Veritas Zimbabwe, ZIMRA, POTRAZ), "Indemnity", "Changes to these Terms", "Severability", "Governing law and jurisdiction" (Zimbabwe, exclusive), "Contact" ({{email}}, {{address}})
- **There are no event-registration terms.** Missing topics: places are not guaranteed, waiting list, one registration per email, cancellations, CEAZ may change or cancel events, up to 10 people per form. The newsletter is not covered either.

**Seed versions** (`supabase/seed.sql:27-29`)
- Privacy "Privacy notice" (14 Nov). Headings: "Who we are", "Data Protection Officer", "What we collect", "Why we use it and our lawful basis", "Who we share it with", "Where your data is stored", "How long we keep it", "Your rights", "Security", "Changes to this notice"
- The seed uses **Email: admin@ceaz.co.zw** and **"No. 157 Paternoster Court, J. Chinamano Ave / 7th Street"**. Both are inconsistent with site.ts (ceaz.zim@gmail.com; Paternoster Court, Office 1, 157 Josiah Chinamano Avenue).
- The seed mentions "Event registrations: your name, organisation and contact details" and "standard server logs kept by our host" — [supabase/seed.sql:27](supabase/seed.sql)
- Seed placeholders:
  - "[CEAZ to supply: POTRAZ data controller licence number]"
  - "[CEAZ to supply: Data Protection Officer's name]"
  - "[CEAZ to supply: Data Protection Officer's email]" (twice)
  - "[CEAZ to supply: hosting provider and country]"
  - "[CEAZ to supply: email provider]"
  - "[CEAZ to supply: analytics provider, if any]"
  - "[CEAZ to supply: where data is stored (in Zimbabwe or abroad) — must match the POTRAZ licence application]"
  - "[CEAZ to supply: retention period]" (four times: unsuccessful applications, member records, contact and Labour Desk messages, server logs)
  - in the cookies seed (line 29), "[CEAZ to supply: analytics provider and cookie names, if analytics is switched on]"
  
  Source: [supabase/seed.sql:27-29](supabase/seed.sql)
- Terms "Terms of use" seed: short sections. "Contact: admin@ceaz.co.zw" is outdated — [supabase/seed.sql:28](supabase/seed.sql)
- The Facebook placeholder outside the legal pages is "[CEAZ to supply: Facebook Page URL]" — [components/site/facebook-feed.tsx:110](components/site/facebook-feed.tsx)

**DPO name: every place it appears (must be removed from the final drafts)**
- [content/legal.ts:16](content/legal.ts): `const dpo = { name: "{{DPO name}}", email: "{{DPO email}}" }`
- [content/legal.ts:52-58](content/legal.ts): the "Data Protection Officer" section with `Name: ${dpo.name}` (line 57)
- [content/legal.ts:153, 240](content/legal.ts): "our Data Protection Officer at ${dpo.email}". This is the email only, but it still addresses the DPO role.
- [supabase/seed.sql:27](supabase/seed.sql): "Name: [CEAZ to supply: Data Protection Officer's name]" and the DPO email placeholder
- Token plumbing that substitutes a real name into any legal page using `{{DPO name}}`:
  - [content/legal-pages.ts:38-50](content/legal-pages.ts)
  - [content/site-settings.ts:30-34](content/site-settings.ts)
  - [content/site.ts:54-58](content/site.ts)
  - [lib/admin/site-settings.ts:40, 57](lib/admin/site-settings.ts)
  - the dashboard field "Data Protection Officer" (Full name) at [components/admin/site-settings-editors.tsx:277-281](components/admin/site-settings-editors.tsx)
  - the token hint in [components/admin/legal-editor.tsx:92](components/admin/legal-editor.tsx)
- No actual person's name for the DPO appears anywhere in the repo. All values are placeholders or tokens.

### Inferences
- Final drafts should refer to "our Data Protection Officer" by role, at a role address or the general address (for example a dpo@ mailbox or ceaz.zim@gmail.com). They should not use the `{{DPO name}}` token. Removing the "Name:" line in both the code draft and the live database page is needed, because the live page comes from Supabase.
- Accuracy updates needed:
  - add event registration and waiting list to scope, collection, purposes, retention and Terms
  - name the processors and countries
  - address the dietary/access (sensitive) field
  - add Turnstile on the registration form
  - list all sessionStorage keys
  - disclose or consent-gate YouTube
  - fix the email and address in the seed version
  - mention the event confirmation emails and the news emails with one-click unsubscribe
  - mention the combined "Contacts" record staff can see
- There is no coded "email registration" any more (migration 31). Any draft that says to register by emailing the office is outdated. The current `content/legal.ts` does not say this.

### Gaps
- I could not see the live `legal_pages` content in Supabase, which staff may have edited.
- I found no text on how data subject requests are handled in practice, nor any request-verification procedure beyond "may need to verify your identity".

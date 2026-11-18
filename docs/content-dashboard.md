# Content dashboard (/admin)

CEAZ staff update the website here without a developer. Content lives in
Supabase (project **ceaz-website**, London region); the public site reads it and
refreshes the affected pages within seconds of a change being published.

## For CEAZ staff

Sign in at **/admin** with your email, your password, and a 6-digit code from
an authenticator app on your phone (Google Authenticator or Microsoft
Authenticator). The first time, the dashboard shows a QR code to scan; it takes
about a minute. Lost or replaced your phone? An admin resets it from **People**.
Forgotten your password? Use "Forgotten your password?" on the sign-in page.
Sign-ins last up to 12 hours. Passwords must be at least 12 characters with an
uppercase letter, a lowercase letter, a number and a symbol, and can't be a
common password or contain your name; the form ticks off each rule as you type.

Security details and the settings CEAZ must switch on: [security-audit.md](security-audit.md).

| Area | What it's for |
|---|---|
| **Home** | What needs attention today, shortcuts to the common jobs, latest activity |
| **Bell** (top of the sidebar) | New membership applications and messages, checked every minute; the tab title shows the count |
| **Applications** | Membership applications from the Join CEAZ page. Set a status (New, Contacted, Approved, Declined) and keep staff notes |
| **Contacts** | Everyone who has filled in a form, one entry per email address, with their applications and messages and whether they opted in to news |
| **Messages** | Messages from the Contact page. Read the message, press **Reply by email** (subject and reference filled in), then mark it Replied or Closed |
| **News, Events, CBA library** | Each entry opens like a document: title, a block of properties, then the text. **Save draft** keeps it private. Admins **Publish** and **Unpublish**; editors press **Ask to publish** instead. Stories and events can have a main **Photo** (with caption and credit), and photos, galleries and videos inside the text (see Writing below). The web address is made from the title and shown as one line under it; press **Change** only if needed. An event whose date isn't fixed yet leaves **Date** empty and fills in **Date not fixed yet** (e.g. "To be confirmed") |
| **Wages** | Type a schedule in as a draft, name the person who checked every figure against the signed source, then an admin presses **Make current**. The schedule it replaces moves to the archive. Its reference is made from the title and only shown if it clashes with another schedule |
| **Membership fees** (admins edit) | The membership categories on the Membership page: add, rename, reorder and remove them; each has a description, examples, a photo (one of the site's or your own upload) and its annual fee in USD and ZiG. Empty fees show as "to be confirmed" |
| **FAQs** | Edit questions and answers in place, reorder them, save once |
| **Leadership** | Sections (President, Executive committee, Secretariat, and any you add) with their people and photos, plus the President's quote. Click a heading to rename it; **Add a section** at the bottom adds one; each section's **⋯** menu moves it up or down or deletes it (admins; deleting also removes its people). The President section can be renamed but not deleted. A new section shows on the website once it has someone in it |
| **Files** | No separate page: PDFs, photos and video clips are added on the page that uses them. Removing or replacing a file on a page (or deleting the entry, person or category it belongs to) also deletes it from storage when you save, unless another page still uses it. Archiving or unpublishing never deletes files |
| **Legal pages** | Privacy notice, terms of use and cookie notice, section by section |
| **Conditions** (admins edit) | The Labour Desk conditions summary: groups such as Hours and overtime, Leave or NEC levies, each with rows of condition, value and note; plus the Statutory Instrument it is based on |
| **Contact details** (admins edit) | Emails, phone numbers, address, map, office hours, the Data Protection Officer and the POTRAZ licence number. Used in the footer, Contact page, Membership page, search results and the legal pages ({{DPO name}}, {{DPO email}}, {{POTRAZ licence}}, {{address}}, {{email}}, {{phone}} fill in automatically). The dashboard sign-in screen keeps the built-in details |
| **Help** (bottom of the sidebar) | Step-by-step answers for the everyday jobs, written for your role, each with **Show me on the screen**; a **Tour of the dashboard**; and the names of the admins to ask |
| **Settings** | One place for Contact details, Legal pages, People and the Audit log (the last two for admins), plus your account and **Take the tour again** |
| **People** (admins, in Settings) | **Add people** (email invitation), set their role, and from each row's **⋯** menu: reset two-step sign-in, **Revoke access** (keeps the account and history; restore any time) or remove the account. The dashboard always keeps at least one admin with access |
| **Audit log** (admins) | Every change: who, what, when. Written by the database; it can't be edited or deleted |

Long lists (applications, messages, contacts, news, events, CBA library, audit log) show 10 at a time, with Previous and Next underneath.

Roles (enforced by the database, not just the screens):
- **Editors write.** They create and edit drafts of news, events and CBA library
  entries and press **Ask to publish**; edit FAQs and leadership; type wage
  schedules in as drafts; and handle applications and messages. Anything
  already live, the legal pages and the President's quote open read-only for them.
- **Admins publish.** Everything editors can do, plus publishing and
  unpublishing, changing live entries, legal pages and the quote, making a wage
  schedule current, deleting, the audit log, and looking after **editors'**
  accounts (invite, revoke, reset two-step sign-in, send a password reset link,
  sign out everywhere). Drafts waiting for them appear under **Ready to
  publish** on Home and in each list.
- **Super admins look after everyone.** Everything admins can do, plus inviting
  admins, changing anyone's role, looking after admins' accounts, and setting a
  **temporary password** for someone who can't get email (it signs them out
  everywhere, and they must choose their own at their next sign-in). Nobody can
  see a password or an authenticator code. The dashboard always keeps at least
  one super admin with access; keep two, so one can help the other. Make a
  person a super admin from the **Role** menu on People (super admins only).
- Every people and account action asks for a fresh authenticator code, can't be
  done to your own account, and is recorded in the audit log.
- The full table is on the **People** page.

First sign-in: choose a password, set up two-step sign-in (a "Getting started"
strip shows the steps), then a welcome card offers **Show me around**: a guided
tour that lights up each part of the real screen in turn and says what it's for.
Skip it any time; take it again from **Settings** or **Help**.

Guided tours: every main page (Home, the News, Events, CBA library, Wages,
Messages and Applications lists, and the story, event, document and wage
editors) has a **Show me around** button in its bottom-right corner that walks
through that page. Each Help answer has **Show me on the screen**, which opens
the right page and starts its tour. Tours are written in `lib/admin/tours.ts`.

When someone leaves: another admin opens **Settings → People**, presses **⋯**
beside their name and chooses **Revoke access** (it takes effect on their next
click; their past work stays in the audit log). **Remove from dashboard**
deletes the account entirely. The dashboard always keeps at least one admin,
so keep two: if the only admin leaves, nobody can revoke their access from the
dashboard and it has to be done in Supabase.

Getting around (works like Notion):
- **Search** (top of the sidebar, or ⌘K / Ctrl K anywhere): type a title, a
  name or a reference and press Enter. Empty, it shows your recent pages and
  shortcuts such as "Write a news story". ↑ ↓ move, Esc closes.
- **Favourites**: press the ☆ next to any page's title; it appears under
  Favourites in the sidebar. Hover a favourite and press × to remove it.
- **Hide the sidebar** with « at its top (or ⌘\ / Ctrl \); bring it back with
  **Menu** at the bottom left. Favourites, recent pages and this choice are
  kept in your browser only.
- **List or Table**: News, Events, CBA library, Applications and Messages
  switch between a list and a table. In the table, click a column heading to
  sort by it, and again to reverse.

Writing (stories, events and legal pages) works like a word processor:
- Select words and press **B** or **I** (or Ctrl/⌘+B, Ctrl/⌘+I); **H2** and
  **H3** make headings; the list buttons make bullets or numbers; the link
  button links the selected words. **Undo** / **Redo** (or Ctrl/⌘+Z).
- **Photos** (stories and events): choose one or several; several at once make
  a gallery. **Video**: paste a YouTube or Facebook link, or upload an MP4 clip
  up to 50 MB. Each shows as a box in the text with a caption underneath and a
  **Remove** button; drag a box by its label to move it.
- Pasting from Word or email keeps bold, italics, links, headings and lists,
  and drops fonts, colours and pictures; table rows become lines.
- **Preview** shows the text as the website will. Ctrl/⌘+S saves. Text such as
  `[CEAZ to supply: …]` shows on the site as a highlighted placeholder.

## Setting it up (one time)

### 1. Vercel environment variables

In Vercel → Project → Settings → Environment Variables, add (Production and Preview):

| Name | Where to find it |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → Data API: `https://fmkqhmbqqskuoxjcdmex.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase → Project Settings → API Keys → publishable key (`sb_publishable_…`) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Cloudflare → Turnstile → your widget. Spam check on the membership and contact forms (see security-audit.md) |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API Keys → **secret** key. Server-only: never prefix it with `NEXT_PUBLIC_`. Needed to store membership applications and contact messages, and to invite or remove people |

For local development put the same three in `.env.local` (git ignores it).

### 2. Supabase Auth settings

In Supabase → Authentication:

1. **URL Configuration** → Site URL: the live address (e.g. `https://ceaz.co.zw`).
   Redirect URLs: add `https://ceaz.co.zw/admin/**`, your Vercel preview
   domain with `/admin/**`, and `http://localhost:3000/admin/**`.
2. **Sign In / Providers** → Email: turn **off** "Allow new users to sign up"
   (people join by invitation only).
3. **Email Templates** → *Invite user* and *Reset password*: point the button
   link at the dashboard, so links are checked on the server:
   - Invite: `{{ .SiteURL }}/admin/auth/confirm?token_hash={{ .TokenHash }}&type=invite&next=/admin/set-password`
   - Reset password: `{{ .SiteURL }}/admin/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/admin/set-password`

   (Links using the default templates also work, via /admin/auth/welcome.)

   Ready-made, branded versions: copy the whole of `docs/email-templates/invite.html`
   into *Invite user* (subject: "You're invited to the CEAZ dashboard") and
   `docs/email-templates/reset-password.html` into *Reset password* (subject:
   "Reset your CEAZ dashboard password"). They already use the links above.
   The other four, in the same design (the dashboard doesn't use them today,
   but Supabase can send them):
   - *Confirm sign up*: `confirm-signup.html`, subject "Confirm your email for the CEAZ dashboard"
   - *Magic link or OTP*: `magic-link.html`, subject "Your CEAZ dashboard sign-in link"
   - *Change email address*: `change-email.html`, subject "Confirm your new email for the CEAZ dashboard"
   - *Reauthentication*: `reauthentication.html`, subject "Your CEAZ dashboard confirmation code"
4. **SMTP**: Supabase's built-in email sends only a few messages an hour, and
   only to the project's team. Before launch, send through Resend: see
   **Email (Resend)** below.
5. **Password security**: turn on leaked-password protection if the plan allows
   (flagged by Supabase's security advisor).

### Email (Resend)

One free Resend account (resend.com, 3,000 emails a month) sends every email
the website and dashboard need:

| Email | Sent by | To |
|---|---|---|
| Dashboard invitation, password reset link | Supabase, through Resend SMTP | The staff member |
| New membership application (summary and a dashboard link only). Contact-page enquiries send no email: they show in the dashboard under Messages | The website (`lib/email.ts`) | CEAZ's inbox (`NOTIFY_EMAIL`, default the general email) |
| "A change to your account" (role, access, temporary password, signed out, two-step reset) | The website (`lib/email.ts`) | The staff member affected |

Set it up once:

1. **Create the account** at resend.com (a CEAZ person signs up; use the
   shared CEAZ email so it doesn't depend on one person).
2. **Verify the domain**: Resend → Domains → Add `ceaz.co.zw`. Resend shows a
   few DNS records (a DKIM TXT record, and an MX and SPF TXT record for its
   sending subdomain). Add them exactly at Webdev, where the domain's DNS is
   managed, then press Verify. Allow up to a few hours.
3. **Make an API key**: Resend → API Keys → Create, with "Sending access"
   only, for `ceaz.co.zw`.
4. **The website**: in Vercel → Project → Settings → Environment Variables (and
   `.env.local` for local work), set `RESEND_API_KEY`, `EMAIL_FROM`
   (`CEAZ website <no-reply@ceaz.co.zw>`) and, if alerts should go somewhere
   other than the general email, `NOTIFY_EMAIL`. Redeploy.
5. **Supabase**: Authentication → Emails → SMTP Settings → enable custom SMTP:
   host `smtp.resend.com`, port `465`, username `resend`, password = the API
   key, sender email `no-reply@ceaz.co.zw`, sender name `CEAZ dashboard`.
   Then Authentication → Rate Limits: raise "emails per hour" (e.g. 30).
6. **Test**: invite yourself from People, send a contact message from the
   website, and check both arrive (look in spam the first time).

Without `RESEND_API_KEY` nothing is sent and nothing breaks: new applications
and messages still show in the dashboard under the bell.

### News emails to subscribers

People join the news list by ticking **"Send me CEAZ news and wage alerts"**
(optional, unticked) on the membership application or the contact form. The
database adds them to `news_subscribers` automatically (migration 27).

- **After an admin publishes a news story**, the dashboard asks *"Email this
  story to subscribers?"* with **Send to N subscribers** or **Not now**. Not now
  leaves an **Email subscribers** button in the story's top bar. Each story is
  emailed once; the bar then shows "Emailed to N".
- The email (`lib/news-email.ts`) has the story's photo, headline, summary and a
  link, plus up to three recent stories. Use a **landscape** photo.
- **Unsubscribe:** every email has a personal link to `/unsubscribe`, which asks
  once and then stops the emails. Gmail and Outlook also show their own
  Unsubscribe button (one-click, via `/api/unsubscribe`).
- **Who's on the list:** Settings → **News subscribers** (admins only).
- **Limits:** Resend's free plan sends 100 emails a day, shared with
  invitations and password resets. Past that, move to Resend's paid plan.
  Sample stories can't be emailed.

### 3. The first admin

Only invited accounts get dashboard access. To create the very first admin,
create the account in Supabase → Authentication → Users → Add user (tick Auto
Confirm), then give it a profile in the SQL editor:

```sql
insert into public.profiles (id, full_name, role) values ('<user id>', '<name>', 'admin')
on conflict (id) do update set role = 'admin';
```

At first sign-in they set up two-step sign-in.

Everyone else is invited from **People** in the dashboard.

## How it works

- **Database:** `supabase/migrations/` holds the schema; `supabase/seed.sql` the
  starting content. Row Level Security: the public sees published content only;
  staff read everything and edit; only admins delete, make wages current, manage
  people and read the audit log. Applications are personal data: staff only.
- **Audit log:** database triggers write `audit_log` on every insert, update and
  delete, naming the person, the change and which fields changed (never the
  text of personal data or article bodies).
- **Uploads:** PDFs (`documents` bucket, 25 MB), photos (`images`, 8 MB) and
  MP4 clips (`videos`, 50 MB) go straight from the browser to Supabase Storage
  through one-time upload links. Files used inside story or event text count as
  in use, so clean-up never deletes them.
- **Text editor:** a Tiptap editor (`components/admin/rich-text-editor.tsx`) that
  still saves Markdown; `lib/admin/rich-text.ts` converts both ways and
  `tests/rich-text.test.mts` checks that saving never changes existing text.
  Embeds are limited to the hosts in `lib/media-embed.ts` (YouTube via
  youtube-nocookie; Facebook only after cookie consent).
- **Publishing:** saving in the dashboard expires the site's cached pages (cache
  tag `content`), so the next visitor gets the new version. New stories and
  documents render on their first visit.
- **Without Supabase settings** the site falls back to the files in
  `content/data/` and `content/legal.ts`, and the dashboard explains how to connect.
- **Code:** `app/admin/` (pages, `actions.ts` for every change),
  `components/admin/` (the editor UI), `lib/admin/` (roles, validation,
  content-type definitions), `proxy.ts` (sign-in gate for /admin).

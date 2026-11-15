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
| **News, Events, CBA library** | Each entry opens like a document: title, a block of properties, then the text. **Save draft** keeps it private; **Publish** puts it on the website; **Unpublish** takes it off |
| **Wages** | Type a schedule in as a draft, name the person who checked every figure against the signed source, then an admin presses **Make current**. The schedule it replaces moves to the archive |
| **FAQs** | Edit questions and answers in place, reorder them, save once |
| **Leadership** | President, executive and secretariat, with photos, plus the President's quote |
| **Legal pages** | Privacy notice, terms of use and cookie notice, section by section |
| **People** (admins) | Invite staff, set their role, remove them |
| **Audit log** (admins) | Every change: who, what, when. Written by the database; it can't be edited or deleted |

Roles:
- **Editors** create and edit everything, and save wage schedules as drafts.
- **Admins** can also make a wage schedule current, delete things, manage people and read the audit log.

Writing tips: the toolbar adds headings, lists, bold, italics and links;
**Preview** shows the text as the website will. Ctrl/⌘+S saves. Text such as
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
4. **SMTP**: Supabase's built-in email sends only a few messages an hour. Before
   launch, set up custom SMTP (e.g. the CEAZ mail provider) so invitations and
   resets arrive reliably.
5. **Password security**: turn on leaked-password protection if the plan allows
   (flagged by Supabase's security advisor).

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
- **Uploads:** PDFs (`documents` bucket, 25 MB) and photos (`images`, 8 MB) go
  straight from the browser to Supabase Storage through one-time upload links.
- **Publishing:** saving in the dashboard expires the site's cached pages (cache
  tag `content`), so the next visitor gets the new version. New stories and
  documents render on their first visit.
- **Without Supabase settings** the site falls back to the files in
  `content/data/` and `content/legal.ts`, and the dashboard explains how to connect.
- **Code:** `app/admin/` (pages, `actions.ts` for every change),
  `components/admin/` (the editor UI), `lib/admin/` (roles, validation,
  content-type definitions), `proxy.ts` (sign-in gate for /admin).

# CONTENT TODO: what CEAZ must supply before launch

Every item below appears on the site as a dashed, highlighted placeholder that reads
`[CEAZ to supply: …]` or `[CEAZ to confirm: …]`. Replace it in the file shown.
To find any that are left, search the `content/` folder for `tbc(` and `confirm(`.

**Launch blockers** are marked 🔴. Do not go live until they are done.

---

## 1. Organisation details (`content/site.ts`)

| | Item | Where |
|---|---|---|
| | Facebook Page URL (create the Page first) | `site.social.facebook` |
| | Map pin is on the corner of J. Chinamano Ave and 7th Street (Google does not list Paternoster Court). Confirm it, or send a Google Maps link to the building's exact spot | `site.mapEmbedUrl` |
| 🔴 | Data Protection Officer: name and email | `site.dataProtectionOfficer` |
| 🔴 | POTRAZ data controller licence number | `site.potrazLicence` |
| ✅ | Logo and brand colour: received and applied (maroon `#5F0403`) | `public/brand/`, `app/globals.css` |
| | Logo as SVG (sharper on large screens) and a version for light backgrounds | `public/brand/` |
| | Confirm the logo artwork's tagline: it reads "CATERING EMPLOYERS ASSOCIATION" without the apostrophe used everywhere else | (artwork) |
| | Confirm who controls the `ceaz.co.zw` domain registration and DNS | (not in code) |
| | Google Search Console and Bing Webmaster Tools verification codes | `.env` → `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, `NEXT_PUBLIC_BING_SITE_VERIFICATION` |
| | Security contact: confirm admin@ceaz.co.zw (or a dedicated address) and renew the date each year | `public/.well-known/security.txt` |

## 2. Wages (`content/wages.ts`) 🔴

| | Item |
|---|---|
| 🔴 | Current minimum wages for **every grade × Class 1A / 1 / 2**, from the latest NEC circular, typed and **signed off** by someone with authority at CEAZ or the NEC (fill in `verifiedBy`). |
| 🔴 | Current allowances (transport, accommodation, and any new allowances from the July 2026 circular). |
| | Effective date and source instrument or circular for the schedule. |
| | Job examples for each grade (optional, `examples`). |
| | The full grade table for the archived S.I. 51/2023 schedule (only Grade 1 is reproduced now; its PDF is now on the S.I. 51/2023 library entry). |
| | Current schedule (from 1 June 2026) = S.I. 53/2026 wages with NEC Circular NEC 02/2026 allowances (US$90 transport, US$60 housing, at least 65% in US dollars). Checked by the website team, not yet signed off by a named person at CEAZ. |

Until this is done, the site shows **"Current schedule: to be published"**. That is safe to launch with.

## 3. CBA library (`content/documents.ts`)

| | Item |
|---|---|
| 🔴 | **S.I. 53 of 2026** (gazetted 13 March 2026) is now in the library with its PDF, and its January–March 2026 wages (entry rates, every grade × class) are in the wage archive. Someone at CEAZ must check the typed figures against the gazette and fill in `verifiedBy`. On the live site, run `supabase/updates/20261123_si_53_2026.sql`; it adds the schedule as a draft for that check. |
| | PDF copies of any further instruments, uploaded to their CBA library entries in the dashboard. |
| | Effective dates for: S.I. 25/2022, S.I. 31/2021, S.I. 109/2022, S.I. 119/2022, S.I. 123/2026, Circular NEC02/2025, July 2026 allowances circular. |
| | One-line descriptions of what S.I. 31/2021, S.I. 109/2022 (Norm), S.I. 119/2022 and Circular NEC02/2025 change. |
| | Links to gazetted copies for S.I. 31/2021, 109/2022 and 119/2022 (`sourceUrl`). |
| | Confirm the titles of the NEC circulars as listed: "Circular NEC02/2025", "Updated Wages January to March 2026", "New Circular July 2026 – New Allowances". |
| | Confirm which NEC council(s) CEAZ sits on (catering only, or also tourism). |

## 4. About and leadership (`content/about.ts`, `content/leadership.ts`)

| | Item |
|---|---|
| | A fuller founding history (the 1930s founding and 17 April 1979 registration are on the site) |
| | A PDF of the constitution, if CEAZ wants the full text online |
| | A bio and photo for the President (Laurence Dhemba), and term of office |
| | A short quote from the President |
| | Photos of the presidium, executive committee and Administrator, and each person's **consent to publish** their name |
| | Confirm two name spellings: Tiwonge Munkodya (email says Munkhondya) and Moxie Mudimbu (email says mdimbu) |
| | Regions or sectors for executive members listed without one |

## 5. Services (`content/services.ts`)

| | Item |
|---|---|
| | Confirm each service is actually offered, as described |
| | Training calendar and formats |

## 6. Membership (`content/membership.ts`)

| | Item |
|---|---|
| | ZiG rates, if CEAZ accepts ZiG (USD rates for Categories A to E are on the site) |
| | The final, adopted constitution: the site's summary (`content/constitution.ts`) is based on the amendments draft, and must be updated when the final text is adopted |
| | Response time after an application is received |

## 7. Partners (`content/partners.ts`)

| | Item |
|---|---|
| | Confirm each partnership (NEC Catering, HAZ, TBCZ, ROAZ) and the wording of each relationship |
| | Confirm that CEAZ is a member of TBCZ, and that TBCZ is the former Zimbabwe Council of Tourism (ZCT). The site shows them as one body |
| | Website links for HAZ and ROAZ (they link to their TBCZ directory profiles for now). TBCZ links to tbcz.co.zw |
| | Logo permission (NEC Catering, HAZ, TBCZ, ROAZ, EMCOZ) was confirmed to the web team on 15 November 2026: keep a copy of each partner's written permission on file |
| | EMCOZ added 16 November 2026 (CEAZ is an affiliated sub-sector); keep a copy of EMCOZ's logo permission on file |

## 8. Compliance hub

Removed on 16 November 2026: CEAZ asked for only the information it supplied. Old links go to the Labour Desk.

## 9. News and events (`content/news.ts`, `content/events.ts`)

| | Item |
|---|---|
| 🔴 | Replace or delete the **sample** articles and events (marked `isSample: true`) |
| | AGM date and venue |
| | Any HR briefings or training: dates and venues |
| | CEAZ's own position statements (e.g. 15.5% VAT on tourism services, licence rationalisation, levies) |

## 10. Legal pages (`content/legal.ts`) 🔴

| | Item |
|---|---|
| | Hosting provider and country where data is stored: no longer shown on the website (the Privacy Policy covers transfers in general terms), but **must still be declared in the POTRAZ licence application** |
| | Analytics provider and cookie names, if analytics will be switched on |
| | Retention periods: the Privacy Policy now uses standard wording ("as long as necessary"); set internal periods in CEAZ's records policy |
| 🔴 | Review all three legal pages by a qualified data protection practitioner, then set `isDraft: false` |
| | Processor agreements with each vendor (host, email, analytics) |

## 11. Photos (`content/images.ts`, `public/images/`)

The site currently uses **10 free-licence stock photos from Pexels** as placeholders
(free for commercial use; attribution not required). Replace them with CEAZ's own photos of
real members' staff at work, with each person's consent. Keep the same file names, or update
`src` in `content/images.ts`.

| File | Shows | Used on | Credit |
|---|---|---|---|
| hero-chef-fire.jpg | Chef cooking over flames | Home hero, share image | Karl Rayson / Pexels |
| kitchen-team.jpg | Cooks in a commercial kitchen | Who is covered?, Membership (restaurants) | Jajemelo Pizzake / Pexels |
| barista-kampala.jpg | Barista at a café counter | Membership hero | iam_ magezi / Pexels |
| cafe-owner.jpg | Café owner in apron | Membership (SMEs) | Andrea Piacquadio / Pexels |
| hr-documents.jpg | Colleagues reviewing documents | Labour Desk | Gustavo Fring / Pexels |
| team-discussion.jpg | Team around a laptop | Home "our role", About | Mikhail Nilov / Pexels |
| housekeeping-towels.jpg | Housekeeper with towels | Membership (hotel groups) | cottonbro studio / Pexels |
| waiter-tray.jpg | Waiter with tray | Membership (clubs and venues), Services | Andrea Piacquadio / Pexels |
| waitress-order.jpg | Waitress taking an order | Contact, closing band | Andrea Piacquadio / Pexels |
| professionals-talking.jpg | Two professionals talking | Services | Katrin Bolovtsova / Pexels |

| | Item |
|---|---|
| | CEAZ's own photographs to replace the stock set (members' kitchens, front desks, service) |
| | Leadership portraits (`public/images/leadership/`, then set `photo:` in `content/leadership.ts`) |
| | **Never caption stock photos as CEAZ members.** The Pexels licence forbids implying endorsement. |

---

### Facts already verified and in use

These are used on the site now. CEAZ should still review the wording:

- Name, role as employer party to the NEC for the Catering Industry, opposite ZCHWU.
- Established in the 1930s, registered 17 April 1979; party to the Pension Fund agreement, S.I. 359 of 1980.
- Presidium, executive committee, Administrator and committees for 2026-2027 (CEAZ lists supplied 16 November 2026).
- Mission, vision, core values and strategic priority areas (CEAZ strategy document); what CEAZ does (membership leaflet); over 3,000 businesses.
- Subscription rates, Categories A to E by number of employees.
- CBA instruments S.I. 25/2022, 31/2021, 109/2022, 119/2022, 51/2023 and 123/2026.
- Scope, exclusions and class grading; the conditions summary; NEC levy and declaration fee.
- NEC Catering contact details and portals.
- Emails admin@ceaz.co.zw and accounts@ceaz.co.zw.
- Archived 2022 Grade 1 wages (S.I. 51/2023), shown only as superseded.

## Content dashboard setup (see docs/content-dashboard.md)

| | Item |
|---|---|
| 🔴 | Add `SUPABASE_SERVICE_ROLE_KEY` (Supabase secret key) to Vercel and `.env.local`. Without it, membership applications and contact messages are not stored, and invitations can't be sent |
| 🔴 | Supabase Auth: set the Site URL and redirect URLs, turn off public sign-ups, update the Invite and Reset password email templates |
| 🔴 | Supabase Auth: set up custom SMTP so invitations and password resets arrive reliably |
| | Turn on leaked-password protection in Supabase Auth if the plan allows |
| 🔴 | Supabase Auth: switch off public sign-ups; password minimum 12 with lowercase, uppercase, digits and symbols; leaked-password protection on (see docs/security-audit.md) |
| 🔴 | Vercel Firewall: Bot Protection on, AI Bots ruleset on Deny, rate limits on /admin/login and the forms (see docs/security-audit.md) |
| 🔴 | Cloudflare Turnstile: create the widget (free) and put its two keys in Vercel (see docs/security-audit.md). Built in; skipped until the keys are set |


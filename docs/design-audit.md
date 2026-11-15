# CEAZ website: page-by-page design audit (merged conclusion)

**Date:** 14 November 2026 · **Build audited:** production build, desktop 1440×900 and phone 375×812

Two auditors reviewed every page independently. This document merges their findings into one conclusion per page:

- **Auditor A** applied the Apple Human Interface Guidelines (accessibility, colour, layout, typography, icons, data entry).
- **Auditor B** applied the Impeccable standards (craft floor, Nielsen heuristics critique, technical audit).

How the merge works:
- **Both found it:** the issue is treated as confirmed and fixed.
- **Only one found it:** I judged it on the evidence.
- **The auditors disagree:** the decision and the reason are recorded below.

**Status key:** ✅ fixed · ⚖️ decided, not changed (reason given) · 📝 open: needs CEAZ content, or low priority for later

---

## Overall

| | Before fixes | After fixes |
|---|---|---|
| Auditor A rating | Good | — |
| Auditor B audit health | 15/20 (Good) | — |
| Auditor B Nielsen heuristics | 32/40 (Good) | — |
| Automated pass, 23 pages × 2 widths: text contrast failures | 0 | 0 |
| Text under 13px | 0 | 0 |
| Tap targets under 44px (height, plus width on phones) | 13 | **0** |
| Heading levels skipped (h1 → h3) | 5 pages | **0** |
| Horizontal scrolling | 0 | 0 |
| Impeccable design detector findings | 0 | 0 |

Both auditors called it a strong, product-specific site. The forms and the Labour Desk pages were the best parts. Almost every real problem sat in a few components that had drifted from the design system.

**One more problem came up while I was checking the fixes.** A route loading file made every page's HTML ship the "Loading the page…" screen first, with the real content hidden until a script swapped it in. Visitors without JavaScript, or on a slow script load, would only have seen the loader. ✅ Fixed: the loader now runs only during navigation between pages (`components/site/navigation-loader.tsx`), and every page's HTML carries its content directly.

---

## Global: header, mobile menu, footer, cookie consent, loader

**Merged verdict:** Good → **Excellent**

| Finding | A | B | Status |
|---|---|---|---|
| Mobile menu claims to be modal but focus escapes to the page behind | ✓ | ✓ | ✅ Page behind is `inert` while open; backdrop still closes it |
| Mobile menu slides from the left, but its button is top right | ✓ | ✓ | ✅ Slides in from the right |
| Escape in a dropdown leaves focus on a hidden link | ✓ | | ✅ Focus returns to the trigger |
| Dropdowns stay open when keyboard focus leaves them | ✓ | | ✅ Close on focus-out |
| Dropdown items have uneven heights | | ✓ | ✅ Wider panel |
| Cookie card covers the hero's "Become a member" on desktop | ✓ | ✓ | ✅ Moved bottom-right; verified no overlap |
| Cookie card is first in tab order, ahead of the skip link | ✓ | | ⚖️ Kept: you asked for consent to be the first thing people meet |
| Loader flashes on fast navigation | ✓ | ✓ | ✅ Appears only after 300ms |
| Loader image is preloaded on every page | ✓ | | ✅ Preload removed |
| Dead "Facebook coming soon" icon in the header | | ✓ | ✅ Header hides it until a Page URL exists (footer keeps the labelled note) |
| Footer links narrower than 44px on phones | ✓ | | ✅ `min-w-11` |
| Footer is 1,699px tall on phones | | ✓ | ✅ Links in two columns on phones |
| Same fade-from-invisible motion on every hero and block | ✓ (home LCP) | ✓ | ✅ Page heroes no longer fade; reveals start from 60% opacity; one transform-only entrance on the home hero |
| Maroon bands stack up at the end of pages | | ✓ | ⚖️ Closing band and footer stay maroon (your choice when we adopted the logo). The /about middle band is now a light tint, and the leadership quote band is hidden until a real quote exists |
| Stale header code comment | ✓ | ✓ | ✅ |
| Light mode only | ✓ (Low) | | ⚖️ Deliberate; tokens are ready for a dark theme later |

## Home `/`

**Merged verdict:** Excellent (A) / Good (B) → **Excellent**

| Finding | A | B | Status |
|---|---|---|---|
| No person on the first phone screen | | ✓ | ✅ On phones the chef photo now comes before the headline |
| Second thing a visitor sees is "schedule to be published" | | ✓ | ✅ Wage banner moved below the quick links |
| "On Facebook" column misaligned with news | | ✓ | ✅ Same heading treatment |
| Partner tiles: only NEC looks clickable; orphan tile on phones | | ✓ | ✅ Same surface for all; one column on phones |
| Quick links are a grid of same-size icon cards | ⚖️ A: "clear, fully clickable" | ✓ (craft-floor flag) | ⚖️ Kept: these are task shortcuts, where equal weight is correct |
| Wage banner h2 at body size | ✓ | | ✅ Larger title |
| Decorative photos have descriptive alt text | ✓ | | ⚖️ Kept: the photos show the industry the site serves. Revisit when CEAZ supplies its own photos |
| "Our role" photo shows office work, not hospitality | | ✓ | ✅ Kitchen team photo |

## About `/about`

**Merged verdict:** **Excellent**

| Finding | A | B | Status |
|---|---|---|---|
| Third maroon band with half-empty layout | | ✓ | ✅ Now a light tint band |
| Centred timeline heading breaks the left alignment | | ✓ | ✅ Left-aligned |
| Years not tabular | | ✓ | ✅ `tabular-nums`, in maroon |
| "Where we are focused" repeats the card-grid pattern | | ✓ | ✅ Definition list |

## Leadership `/about/leadership`

**Merged verdict:** Good (A) / Needs work (B) → **Good** after fixes

| Finding | A | B | Status |
|---|---|---|---|
| President's name is a heading twice (h3, then h2) | ✓ | ✓ | ✅ One h2 |
| Placeholder "?" portrait tiles dominate (2,916px on phones) | ✓ | ✓ | ✅ Unconfirmed people show as compact "To be announced" rows; real people get horizontal cards on phones. Page went from 7,161px to 1,931px on phones |
| 339px maroon quote band holding a placeholder | | ✓ | ✅ Hidden until a real quote exists |

## Partners `/about/partners`

**Merged verdict:** Excellent (A) / Good (B) → **Good**

| Finding | A | B | Status |
|---|---|---|---|
| Acronym above the h2 reads like a kicker | | ✓ | ✅ Full name is the heading, acronym follows it |
| Five cards in two columns leave an orphan | | ✓ | ✅ One list with dividers |

## Who is covered? `/who-is-covered`

**Merged verdict:** **Good** (B: "one of the strongest pages")

| Finding | A | B | Status |
|---|---|---|---|
| Yes/No controls square-cornered, faint border, no hover | ✓ | ✓ | ✅ 8px radius, visible border, maroon hover |
| Result panel square-cornered | ✓ | ✓ | ✅ 12px radius |
| Result links in ink, not link colour | ✓ | | ✅ Maroon |
| Class cards don't say how to tell your class | | ✓ | 📝 **CEAZ content:** criteria for Class 1A, 1 and 2 |

## Services `/services`

**Merged verdict:** **Good**

| Finding | A | B | Status |
|---|---|---|---|
| Heading jump h1 → h3 | ✓ | | ✅ Section heading added |
| No next step per service | | ✓ | ✅ "Ask CEAZ about this" per service, with the contact subject pre-selected |

## Labour Desk `/labour-desk`

**Merged verdict:** Excellent (A) / Good (B) → **Excellent**

| Finding | A | B | Status |
|---|---|---|---|
| Destination cards have no section heading | | ✓ | ✅ "Find what you need" |

## CBA library `/labour-desk/cba-library`

**Merged verdict:** Needs work (both) → **Good** after fixes

| Finding | A | B | Status |
|---|---|---|---|
| Search field gets fainter on focus, and focus ring removed | ✓ High | ✓ High | ✅ Maroon border and halo on focus (verified in the compiled CSS) |
| Selected filter nearly invisible (about 1.2:1) | ✓ High | ✓ High | ✅ Filled maroon pill; unselected pills outlined |
| Stray `tracking-widest` on filters | ✓ | ✓ | ✅ Removed |
| Underline tabs wrap badly on phones | ✓ | | ✅ Pills wrap naturally |
| Three styles of action per row; "Details" duplicates the title | ✓ | ✓ | ✅ The whole card opens the document; "Details" removed; PDF and Source stay as buttons |
| Rows 440px tall on phones | | ✓ | ✅ Summary clamped to 3 lines on phones |
| Empty search state square, with no reset | ✓ | ✓ | ✅ Rounded, plus "Clear search and filters" |
| Unthemed browser search clear button | | ✓ | ✅ Hidden |
| Heading jump h1 → h3 | ✓ | | ✅ "Documents" heading added |

## CBA document `/labour-desk/cba-library/[slug]`

**Merged verdict:** **Good**

| Finding | A | B | Status |
|---|---|---|---|
| PDF/Source actions two screens down on phones | ✓ | | ✅ Repeated under the badges on phones |
| "Current main agreement" plus "Main agreement" badges say the same thing | ✓ | ✓ | ✅ One badge |
| Summary line length 84 characters | | ✓ | ✅ Capped at 68 characters |
| Breadcrumb wraps with an orphaned chevron | ✓ | | ✅ Each crumb stays whole |

## Wages and allowances `/labour-desk/wages`

**Merged verdict:** **Good**

| Finding | A | B | Status |
|---|---|---|---|
| Wage table cut off on phones, with no scroll cue | ✓ | ✓ | ✅ Fits 325px; grade column is sticky (verified: table width = area width) |
| Desktop table is very wide (1,278px for 4 columns) | | ✓ | ✅ Capped width |
| "+" text glyph used as the toggle icon | | ✓ | ✅ Phosphor caret |
| "Allowances" label smaller than body text | ✓ | | ✅ 16px semibold |
| Placeholder panel too padded on phones | | ✓ | ✅ |
| Strike-through on superseded figures | ✓ "hurts legibility" | ✓ "thoughtful, safe" | ⚖️ **Kept.** On a wage page, making old minimums unmistakably void matters more than reading ease. The badge and note back it up |

## Conditions summary `/labour-desk/conditions`

**Merged verdict:** Good (A) / Excellent (B) → **Excellent**

| Finding | A | B | Status |
|---|---|---|---|
| "On this page" links look like plain grey labels | ✓ | | ✅ Maroon pill links, 44px |
| Jump row isn't sticky on phones | | ✓ | ✅ Sticky, scrolls sideways on phones |

## Compliance hub `/labour-desk/compliance`

**Merged verdict:** **Good**

| Finding | A | B | Status |
|---|---|---|---|
| Eight topics, ungrouped, no jump links | | ✓ | ✅ Grouped under Labour law, Tax and levies, Licensing and data, with jump links |
| Source links in ink instead of maroon | ✓ | | ✅ Maroon |

## FAQs `/faqs`

**Merged verdict:** Excellent (A) / Good (B) → **Excellent**

| Finding | A | B | Status |
|---|---|---|---|
| Accordion focus ring differs from the site | ✓ | | ✅ Uses the site focus outline |
| Chevron small and grey | | ✓ | ✅ 20px, maroon |
| "Check the agreement" without a link | | ✓ | ✅ Links to S.I. 25 of 2022 and the conditions summary |

## Membership `/membership`

**Merged verdict:** Excellent (A) / Good (B) → **Excellent**

| Finding | A | B | Status |
|---|---|---|---|
| First Continue click lost after fixing errors | | ✓ High | ✅ Errors are added when you leave a field but cleared while you type, so nothing moves under the pointer (verified: button doesn't move on blur; each step advances on one click) |
| Review step leaves out answers (class, city, address…) | ✓ | ✓ | ✅ Shows every required answer, plus optional ones when filled |
| "Edit" buttons 25px wide | ✓ | | ✅ 44×44 |
| Error message announced twice (nested live regions) | ✓ | | ✅ One shared `ErrorSummary` |
| Different error wording from the contact form | ✓ | ✓ | ✅ Same wording on both |
| Category section 3,081px on phones | | ✓ | ✅ Shorter photos on phones (16:9) |
| H1 repeats the closing-band headline | | ✓ | ✅ "Membership for hospitality employers" |
| Step names hidden on phones | ✓ | | ✅ "Next: …" line on phones |
| "Before you start" still shown on step 3 | | ✓ | ✅ Aside also explains "After you send" |
| Native select chevron | | ✓ | ✅ Themed Phosphor chevron |

## News `/news` and articles

**Merged verdict:** **Excellent** (A) / Good (B) → **Excellent**

| Finding | A | B | Status |
|---|---|---|---|
| Heading jump h1 → h3 | ✓ | | ✅ |
| Article column misaligned with its hero (x=80 vs x=272) | | ✓ | ✅ Aligned left, 68-character measure |
| Facebook "coming soon" column beside the news | | ✓ | ⚖️ Kept: the brief asks for the "Follow us on Facebook" card on Home and News. The header no longer shows the dead icon |

## Events `/events` and event pages

**Merged verdict:** **Good**

| Finding | A | B | Status |
|---|---|---|---|
| Event cards don't behave like news cards (no hover) | ✓ | | ✅ Same card style and hover |
| Date placeholder wraps in a narrow column | | ✓ | ✅ Wider date column |
| Heading jump h1 → h3 | ✓ | | ✅ |
| No "Add to calendar" | | ✓ | ✅ "Add to calendar" (.ics) appears on any event with a confirmed date |

## Contact `/contact`

**Merged verdict:** Excellent (A) / Good (B) → **Excellent**

| Finding | A | B | Status |
|---|---|---|---|
| Error summary wording and double announcement | ✓ | ✓ | ✅ Shared `ErrorSummary` |
| Same photo here and in the closing band | | ✓ | ✅ Different photo |

## Privacy, Cookies, Terms

**Merged verdict:** Good (A) / Excellent (B) → **Excellent**

| Finding | A | B | Status |
|---|---|---|---|
| Contents links small, ink-coloured, 17px tall on phones | ✓ | | ✅ Maroon, 44px rows |

## 404 page

**Merged verdict:** **Excellent** (both)

| Finding | A | B | Status |
|---|---|---|---|
| Could offer a search | | ✓ | ✅ CBA library search (works without JavaScript) |

---

## Follow-up round (same day)

All the low-priority items above are now done. In the same round:
- **Mobile menu:** single pages are listed first, and groups have clear labels (Auditor A's hierarchy note).
- **Re-check:** the automated pass was re-run in the real pages under the new security policy, at both widths, and is clean.
- **SEO and security:** added in the same round; see README → SEO and Security.

## Still open

**Needs CEAZ content**
- Criteria for Class 1A, 1 and 2 on "Who is covered?"
- A real Facebook Page URL
- Real photographs, the President's quote, and executive names

## Accessibility audit (15 November 2026)

**Automated pass.** axe-core 4.14 checked all 22 page types against WCAG 2.2 A and AA plus best practice, at phone width (375px) and desktop width (1440px). Before the fixes it found:

- **Contrast:** text sliding in on scroll started at 60% opacity, which put grey text at 2.72:1 until it settled. Fixed: reveals now move only, and text is always at full contrast.
- **Contrast:** the dimmed "Facebook Page coming soon" note measured 4.36:1. Fixed: it now uses full-strength text.
- **Landmarks:** the skip link sat outside every landmark. Fixed: it is now inside the header.

After the fixes there are no violations at either width.

**Manual checks**, all passing:

- **Tab order:** the cookie banner comes first, then the skip link, then the header. No positive `tabindex` anywhere.
- **Header dropdowns:** they open from the keyboard, and Escape closes them and returns focus. No violations while open.
- **Mobile menu:** a labelled modal dialog. Focus moves to Close, the page behind is inert, and Escape closes it and returns focus.
- **Contact form errors:** each invalid field is marked invalid and linked to its error message. The summary is announced, and focus moves to the first problem.
- **Membership form:** "Continue" with empty fields marks the 6 fields invalid with linked errors and focuses the first one. No violations.
- **Reflow:** at 320px wide (400% zoom) no page scrolls sideways.
- **FAQ answers:** they stay in the HTML and are hidden until opened, so find-in-page and screen readers reach them once opened.

## Performance audit (15 November 2026)

Measured on a production build (`next build` + `next start`) in Chrome, plus the
built files themselves. Paint timings from the in-app browser were not used
(the pane was in the background, which delays paints), so the findings below are
about bytes and load order. Re-check with PageSpeed Insights on the live site.

**Already good**
- Every page is static HTML (about 23 KB compressed for the home page), with no layout shift (CLS 0) on the pages checked.
- CSS is one 12 KB file. One typeface, self-hosted, with the main file preloaded (20 KB).
- JavaScript is about 160 KB compressed on first load, mostly React and Next.js itself. The Zod form library only loads for the forms (prefetched quietly when a form link is on screen).
- Build files are cached for a year. The Facebook feed and the Google map load only after consent (or a click to show them for one visit).

**Fixed**
| Issue | Effect | Fix |
|---|---|---|
| Photos stored at 1600×2400, up to 444 KB | In a static export (shared hosting) phones downloaded the full file: about 820 KB for the home page's two photos | `pnpm optimize:photos`: at most 1280px wide, mozjpeg quality 78. 1.09 MB saved over 10 photos (hero 444 → 238 KB); originals kept in `assets/photo-originals/` |
| Above-the-fold photos faded in after loading | The page's largest paint came about 0.5s after the photo arrived (137 ms → 640 ms locally) | Priority photos (`photo-eager`) show the moment they arrive; the blurred preview still covers the wait. Photos further down still fade in |
| Only WebP from the image optimiser | — | AVIF first, WebP fallback: the hero at 1200px is 84 KB instead of 137 KB |
| Logo requested at 1080px for a 158px slot; footer logo also preloaded | Wasted bytes on every page | Width/height match the slot (`384px` file for sharp screens, 6 KB); only the header logo is preloaded |
| Share image `og-default.png` was 522 KB | WhatsApp skips link previews for images over about 300 KB | `og-default.jpg`, 96 KB, same 1200×630 (PNG kept in `assets/`) |
| `public/` files sent with `max-age=0` | Logos and photos re-checked on every visit | One-day cache with a week of quiet refresh; `.htaccess` adds WebP, AVIF and SVG expiry and compression for static hosting |

## Independent review fixes (15 November 2026)

A separate reviewer scored the work 7.5/10. Fixed after that review:
- **Google map:** now loads only after optional cookies are accepted, or "Show map" is pressed. Until then an "Open in Google Maps" link stands in for it (`components/site/map-embed.tsx`). Google is now named in the privacy notice (third parties), the cookie notice and the cookie banner.
- **Partner logos:** shown only when a partner's permission is recorded (`logoPermission` in `content/partners.ts`). Permission for all four was confirmed on 15 November 2026, so all four logos show.
- **ZCT/TBCZ:** the claim that TBCZ is the renamed ZCT, and CEAZ's membership of TBCZ, are now visible "[CEAZ to confirm: …]" items, not facts.
- **List pages:** focus moves to the visible "Showing 4–6 of 10" line, not a hidden element; screen readers hear search and filter results once, not twice. Each page change is a history entry, so Back returns to the previous page of the list.
- **Nits:** `en-GB` on document structured data; the "Industry" news tag uses the neutral tone (green is kept for success); partner-strip borders work for odd counts.

axe-core 4.14 (WCAG 2.2 A/AA plus best practice) afterwards: 0 violations on home, contact (map not loaded), partners, Labour Desk CBA library, news, events and the cookie notice.

## Second independent review fixes (15 November 2026)

A second reviewer, with no knowledge of the first, also scored the work 7.5/10. Fixed after that review:
- **Partners page:** the note no longer asks for logo permission (permission was reported on 15 November 2026). It now asks only for confirmation of each partnership and its wording.
- **Navigation loader:** not shown for links to files (`.pdf`, `.txt` and so on) or links marked `data-no-loader`, so it can't sit over the page for 10 seconds. The page-entrance animation now ends only on `<main>`'s own `animationend`.
- **Lists and Back/Forward:** the news category is read from the URL again on Back/Forward. A page change by Back/Forward moves focus and scroll to the list's "Showing…" line, as the page buttons do.
- **Map:** "Show map" is remembered for the browser tab (sessionStorage, listed in the cookie notice). Visitors who rejected optional cookies get wording that points them to the cookie notice instead of a banner they no longer see.
- **Photo placeholders:** the colour behind each blurred preview is now the photo's real average colour (it was sharp's coarse "dominant" colour, often near-black or near-white).
- **Partner panel:** dividing lines also work for more than four partners on desktop.
- **Tests:** `pnpm test` runs unit tests for page numbering, range labels and CBA document titles (Node's built-in test runner, no extra packages).

axe-core 4.14 afterwards: 0 violations on contact (cookies rejected, map not loaded), news and partners.

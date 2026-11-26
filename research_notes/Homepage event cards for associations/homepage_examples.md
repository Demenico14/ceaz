# Homepage event cards on association and industry-body websites (catalogue, fetched 24 Nov 2026)

Method note: every homepage below was fetched directly on 24 Nov 2026 with an automated fetcher that turns the page into text. That means (a) the visual arrangement (grid or row, carousel or static) often cannot be confirmed, (b) content loaded by JavaScript (popups, AJAX calendars) may be missing, and (c) "calendar-block" date styling can only be inferred from text such as "DEC / 1". CIPD (cipd.org, cipd.org/uk) and Greater Manchester Chamber (gmchamber.co.uk) returned HTTP 403 to automated fetches and were skipped. Hospitality Association of Zimbabwe was fetched at haz.co.zw.

## Catalogue (19 organisations fetched, 18 with readable homepages)

| # | Organisation (region) | Events on homepage? | Placement / heading | Count | Per-item fields | CTA / view-all | Empty state |
|---|---|---|---|---|---|---|---|
| 1 | American Hotel & Lodging Association (US, hospitality) | Yes | Mid-page "THE INDUSTRY EVENT CALENDAR", after Advocacy/Resources, before "Become an AHLA Member" | 4 cards, paginated, with filter bar | Image, location ("Los Angeles, CA"), title, long date ("March 22-24, 2027") | No CTA label; no view-all in section ("VIEW THE FULL EVENTS CALENDAR!" only in nav); "Submit Event Info" link | n/a |
| 2 | UKHospitality (UK, hospitality) | Yes, in 2 places | Events mega-menu dropdown; plus a mixed "Latest" feed of news, guidance and events | Dropdown 3; Latest feed mixed | Dropdown: short date badge ("16 DEC") + long date + title + venue + type after "·" ("Networking lunch", "Seminar", "Networking dinner"). Feed cards: short date ("Nov 17"), title, time range ("11:00 - 12:00"), location ("Online - Zoom") | Whole card clickable, no button; "See the full event calendar", "See the industry calendar" | n/a |
| 3 | FEDHASA (South Africa, hospitality) | Heading only | "UPCOMING Events" between "Why Join FEDHASA" and partner logos | 0 listed | none | "EVENTS CALENDAR" button opens a popup | Events page shows "There are no upcoming events." with "Latest Past Events" beneath |
| 4 | Hospitality Association of Zimbabwe | No (in fetched text) | Hero button "Explore upcoming events↓" points to #events anchor, but no section found | 0 | none | nav "Events" | none visible (anchor leads nowhere in fetched text) |
| 5 | Confederation of Zimbabwe Industries | No listings | Feature block "Connect, Learn and Grow" | 0 | none | "Explore Events" button | none |
| 6 | EMCOZ (Zimbabwe, employers) | No listings | "Events" section: intro paragraph + captioned photos of past events | 0 | photos only | link in paragraph | Heading "Events coming soon" + banner image |
| 7 | Zimbabwe National Chamber of Commerce | Yes | "Upcoming Events" below #ZNCCUpdates news; separate "Events Calendar" widget | 4 cards + 1 calendar-widget item | Compact day+month ("24Sep"), title, truncated teaser. One card is actually a report (annual report), not an event. Widget: "09-12-2026, 8:00 to 17:00", Location field blank | No button; "See our Other Events"; widget "view calendar >>" | n/a |
| 8 | Business Unity South Africa | No | Homepage has "Latest Insights" (3 articles, "Read More") | 0 | none | nav "Events" | none |
| 9 | Cape Chamber of Commerce (SA, local chamber) | Yes | "Upcoming Events" | 3 | Thumbnail, date range ("03 Nov - 31 Dec, 2026"), title (self-paced courses), Share block, "Add this event to any of these calendars" (Google/ICS/Yahoo/Outlook) | Title is the link; "See All Events" | n/a |
| 10 | Durban Chamber (SA) | No | Only nav "Events" under News | 0 | none | nav | none (may be JS-loaded) |
| 11 | Johannesburg Chamber (JCCI, SA) | Section, empty | "UPCOMING EVENTS" | 0 | none | "View All" | Literal "No Events", then "PAST EVENTS" with 3 month/day blocks ("Dec 08") and no year. Past items date from 2024 |
| 12 | Tourism Business Council of SA | Heading only + banner | "TBCSA EVENTS CALENDAR" heading with no entries; repeated promo banner | 1 banner | "REGISTRATIONS NOW OPEN!", "TOURISM LEADERSHIP CONFERENCE '25 | 17-19 SEPTEMBER", venue "SUN CITY, NORTH WEST PROVINCE" | "READ MORE HERE" | No message; the banner is stale (2025 event still promoted in Nov 2026) |
| 13 | Federation of Kenya Employers | Yes | "Latest Events", after "Latest News", before "Partners" | 4 cards | Image, title, "DD Mon YYYY" date or range ("19 Nov 2026 - 20 Nov 2026") | Whole card links; no view-all | n/a; includes past events and is not in date order |
| 14 | British Chambers of Commerce (UK) | No | nav "Events" / "Past Events"; footer "Events" | 0 | none | nav | none |
| 15 | London Chamber of Commerce & Industry (UK) | Yes | "Upcoming LCCI Events", before "Latest News" | 5 cards | Image, short date ("24 Nov '26"), tag "LCCI", title | "Book Now" on each; no view-all in section | n/a |
| 16 | Institute of Hospitality (UK) | Yes | "Get Involved" section with intro line | 5 cards | Image, title, date ("26 Nov 2026"), time range ("18:30 - 20:00"), price range ("£35.00 - £55.00"; free shown as "£0.00 - £0.00") | "Find Out More" on each; "Events Calendar" button below | n/a |
| 17 | Restaurant Association of Ireland | No | nav "Events" only | 0 | none | nav | none |
| 18 | National Restaurant Association (US) | Yes | "Upcoming Events" | 3 | Calendar-style stacked month/day ("DEC" over "1"), no year; type tag "Conferences"; title; short description; city/state | Two CTAs: "Learn More" and "Register now"; "View All Events" | n/a |
| 19 | SHRM (US, HR) | Yes | Mid-page "SHRM's Premier Events: Beyond Networking"; plus top promo banner | 3 tiles + 1 banner | Image, title, long date with year ("March 31 - April 2, 2027"), city ("Las Vegas, NV") | "Learn More & Register"; banner "Explore HR-X Live!" / "Save My Seat"; no view-all | n/a |
| — | CIPD (UK) | not fetched (HTTP 403) | | | | | |
| — | Greater Manchester Chamber (UK) | not fetched (HTTP 403) | | | | | |

## What share of these homepages show upcoming events, and how prominently?

### Takeaway
About half (9 of 18 readable homepages) list actual upcoming events. The rest show nothing, only a nav link, or an events heading or button with no items under it. When events do appear they sit mid-page, after news/advocacy/membership content, and are almost never the hero. Exceptions are single-event promo banners (SHRM, TBCSA).

### Cited Findings
- Lists real upcoming events: AHLA (4) — [AHLA](https://www.ahla.com/); UKHospitality (dropdown 3 + Latest feed) — [UKHospitality](https://www.ukhospitality.org.uk/); ZNCC (4) — [ZNCC](https://www.zncc.co.zw/); Cape Chamber (3) — [Cape Chamber](https://www.capechamber.co.za/); FKE (4) — [FKE](https://www.fke-kenya.org/); LCCI (5) — [LCCI](https://www.londonchamber.co.uk/); Institute of Hospitality (5) — [IoH](https://www.instituteofhospitality.org/); National Restaurant Association (3) — [NRA](https://www.restaurant.org/); SHRM (3) — [SHRM](https://www.shrm.org/).
- No event listings, only nav links or articles: BCC — [BCC](https://www.britishchambers.org.uk/); BUSA (homepage leads with "Latest Insights" articles) — [BUSA](https://www.busa.org.za/); RAI — [RAI](https://www.rai.ie/); Durban Chamber — [Durban Chamber](https://www.durbanchamber.co.za/).
- Events heading or button but no items: FEDHASA ("UPCOMING Events" + "EVENTS CALENDAR" popup button) — [FEDHASA](https://www.fedhasa.co.za/); CZI ("Connect, Learn and Grow" + "Explore Events") — [CZI](https://www.czi.co.zw/); HAZ (hero "Explore upcoming events↓" pointing to an anchor with no section found) — [HAZ](https://www.haz.co.zw/); TBCSA ("TBCSA EVENTS CALENDAR" heading with no entries) — [TBCSA](https://www.tbcsa.travel/).
- Placement examples: AHLA puts events after Advocacy/Initiatives/Resources and before the membership pitch — [AHLA](https://www.ahla.com/); SHRM after its certification block — [SHRM](https://www.shrm.org/); LCCI before "Latest News" — [LCCI](https://www.londonchamber.co.uk/); ZNCC and FKE after the news list — [ZNCC](https://www.zncc.co.zw/), [FKE](https://www.fke-kenya.org/).
- UKHospitality also puts events in the main navigation dropdown (3 next events with date badge, venue and type), so they show on every page — [UKHospitality](https://www.ukhospitality.org.uk/).

### Inferences
- Zimbabwean and South African peers (CZI, EMCOZ, HAZ, FEDHASA, BUSA, TBCSA, Durban, JCCI) mostly lack a populated homepage events strip. ZNCC and Cape Chamber are the exceptions. A populated, well-kept strip would stand out locally.
- The bodies that run many events (chambers that sell training, professional institutes, US national associations) show events on the homepage. Policy-led bodies (BUSA, BCC, CZI) push events into the nav.

### Gaps
- Several sites may load events with JavaScript (FEDHASA popup, HAZ #events anchor, Durban Chamber). A text fetch may undercount them, so the browser view could differ.
- CIPD and Greater Manchester Chamber blocked automated fetches (403).

## Typical number shown, and is there a "View all events" link?

### Takeaway
Among populated strips, 3 to 5 is the norm: 3 (NRA, SHRM, Cape Chamber, UKH dropdown), 4 (AHLA, ZNCC, FKE), 5 (LCCI, IoH). 3 and 4 are the most common. A view-all link appears in only about half, and the wording varies.

### Cited Findings
- 3 items: NRA — [NRA](https://www.restaurant.org/); SHRM — [SHRM](https://www.shrm.org/); Cape Chamber — [Cape Chamber](https://www.capechamber.co.za/); UKH dropdown — [UKHospitality](https://www.ukhospitality.org.uk/).
- 4 items: AHLA (with pagination "Page 2", "Next page") — [AHLA](https://www.ahla.com/); ZNCC — [ZNCC](https://www.zncc.co.zw/); FKE — [FKE](https://www.fke-kenya.org/).
- 5 items: LCCI — [LCCI](https://www.londonchamber.co.uk/); IoH — [IoH](https://www.instituteofhospitality.org/).
- View-all wording found: "View All Events" (NRA), "See All Events" (Cape Chamber), "See our Other Events" (ZNCC), "Events Calendar" button (IoH), "See the full event calendar" (UKH), "View All" (JCCI) — [NRA](https://www.restaurant.org/), [Cape Chamber](https://www.capechamber.co.za/), [ZNCC](https://www.zncc.co.zw/), [IoH](https://www.instituteofhospitality.org/), [UKHospitality](https://www.ukhospitality.org.uk/), [JCCI](https://www.jcci.co.za/).
- No view-all in the section: AHLA (only in nav), SHRM, LCCI, FKE — [AHLA](https://www.ahla.com/), [SHRM](https://www.shrm.org/), [LCCI](https://www.londonchamber.co.uk/), [FKE](https://www.fke-kenya.org/).

### Inferences
- 3 (or 4 on wide screens) with a "View all events" link is the safest default. It matches the US hospitality leaders (NRA, SHRM) and fits a 3-column card row.

### Gaps
- Whether the 4–5 card strips (LCCI, IoH, FKE) show as carousels or grids could not be confirmed from text.

## What date and metadata treatments recur?

### Takeaway
Four date styles recur: (1) a calendar-style block with month abbreviation over day (NRA "DEC/1", JCCI "Dec 08", UKH "16 DEC"); (2) compact day+month (ZNCC "24Sep", LCCI "24 Nov '26"); (3) a full date with year (IoH, FKE); (4) a long US date range (AHLA, SHRM). Location is the most common extra field. Time and price are rarer, and member-only labels never appeared.

### Cited Findings
- Calendar-block month/day without year: NRA — [NRA](https://www.restaurant.org/); JCCI past events — [JCCI](https://www.jcci.co.za/); UKH dropdown badge "16 DEC" plus long date — [UKHospitality](https://www.ukhospitality.org.uk/).
- Type tags: NRA "Conferences" — [NRA](https://www.restaurant.org/); UKH "Networking lunch", "Seminar", "Networking dinner" — [UKHospitality](https://www.ukhospitality.org.uk/); LCCI "LCCI" (organiser tag) — [LCCI](https://www.londonchamber.co.uk/).
- Time range: UKH feed "11:00 - 12:00"; IoH "18:30 - 20:00"; ZNCC widget "8:00 to 17:00" — [UKHospitality](https://www.ukhospitality.org.uk/), [IoH](https://www.instituteofhospitality.org/), [ZNCC](https://www.zncc.co.zw/).
- Online vs in-person: UKH shows "Online - Zoom" as the location — [UKHospitality](https://www.ukhospitality.org.uk/).
- Location as city/state: AHLA, NRA, SHRM — [AHLA](https://www.ahla.com/), [NRA](https://www.restaurant.org/), [SHRM](https://www.shrm.org/).
- Price: only IoH shows a price range on the card ("£35.00 - £55.00"; free events as "£0.00 - £0.00", which reads awkwardly) — [IoH](https://www.instituteofhospitality.org/).
- Add-to-calendar on the homepage card (Google/ICS/Yahoo/Outlook): Cape Chamber — [Cape Chamber](https://www.capechamber.co.za/).
- Image or thumbnail on the card: AHLA, SHRM, LCCI, IoH, FKE, Cape Chamber — sources as above.

### Inferences
- A good CAEZ card would hold: date block (day large, month small), type tag (e.g. Workshop/Seminar/AGM), title, time, venue or "Online", and an optional member/fee note. None of the sampled peers flag member-only events, so a "Members" badge would be a differentiator rather than a convention.
- Show "Free" instead of "£0.00 - £0.00" (IoH shows what to avoid).

### Gaps
- No sampled homepage showed member-only or member-price labels on cards. These may exist on the events pages themselves (not checked).

## What CTA labels are used?

### Takeaway
Card CTAs are often missing: the whole card or the title is the link (AHLA, UKH, ZNCC, FKE, Cape Chamber). Where buttons exist, the labels are "Book Now" (LCCI), "Find Out More" (IoH), "Learn More" plus "Register now" (NRA), and "Learn More & Register" (SHRM).

### Cited Findings
- "Book Now" — [LCCI](https://www.londonchamber.co.uk/)
- "Find Out More" — [IoH](https://www.instituteofhospitality.org/)
- "Learn More" + "Register now" — [NRA](https://www.restaurant.org/)
- "Learn More & Register"; banner "Explore HR-X Live!" / "Save My Seat" — [SHRM](https://www.shrm.org/)
- "READ MORE HERE" on promo banner — [TBCSA](https://www.tbcsa.travel/)
- Section-level buttons: "Explore Events" (CZI), "EVENTS CALENDAR" (FEDHASA), "Explore upcoming events↓" (HAZ) — [CZI](https://www.czi.co.zw/), [FEDHASA](https://www.fedhasa.co.za/), [HAZ](https://www.haz.co.zw/)

### Inferences
- Use "Details" or "Find out more" for the card link and "Register" or "Book" only when online booking exists. Otherwise the label promises an action the page can't deliver.

### Gaps
- None material.

## Any visible empty-state handling?

### Takeaway
Explicit empty states are rare and usually poor. JCCI shows a bare "No Events" above old 2024 past events. EMCOZ shows "Events coming soon". FEDHASA's events page says "There are no upcoming events." and then lists past events. More often the heading stays with nothing under it (FEDHASA homepage, TBCSA) or a stale event stays promoted (TBCSA's 2025 conference banner still up in Nov 2026).

### Cited Findings
- JCCI: "UPCOMING EVENTS", then "No Events", then "View All", then a "PAST EVENTS" list of 2024 items — [JCCI](https://www.jcci.co.za/)
- EMCOZ: past-event photos followed by heading "Events coming soon" — [EMCOZ](https://www.emcoz.co.zw/)
- FEDHASA events page: "There are no upcoming events." plus "Latest Past Events" — [FEDHASA events](https://www.fedhasa.co.za/all-events/)
- FEDHASA homepage: "UPCOMING Events" heading with no items listed — [FEDHASA](https://www.fedhasa.co.za/)
- TBCSA: "TBCSA EVENTS CALENDAR" heading with no entries; banner for "TOURISM LEADERSHIP CONFERENCE '25" still shown — [TBCSA](https://www.tbcsa.travel/)
- FKE's "Latest Events" mixes past (Sep, Oct 2026) and upcoming items without date order. ZNCC's "Upcoming Events" includes a published report — [FKE](https://www.fke-kenya.org/), [ZNCC](https://www.zncc.co.zw/)

### Inferences
- Best practice by contrast: when there are no upcoming events, either hide the section entirely or show a short, dated message ("No events scheduled right now — see past events / get notified"). Never leave an empty heading or a past event under "Upcoming". Filter strictly on end date ≥ today so stale items drop off automatically.

### Gaps
- Empty states for sites that currently have events (NRA, SHRM, LCCI, IoH) could not be observed. Whether those sites hide the section or show a message is unknown.

# UX and Design Best Practice for Event Cards and "Upcoming Events" Modules

Scope note: Sources fetched and read directly, November 2026. Where only a search snippet was available, this is flagged. Some core sources are older than 2020: NN/g cards definition (2016) and Inclusive Components cards (2018). They are included because they remain the canonical references and are still cited, and Adrian Roselli's block-links article was updated in September 2025.

## 1. What information should an event card include, and in what order?

### Takeaway
A card should represent one event. It summarises the event and links to a details page. Keep a fixed reading order on every card: date, title as the heading and link, then 3–4 decision-driving metadata items such as time, place or online, cost or eligibility, and type. Give it one primary action. Leave descriptions and long text to the event page.

### Cited Findings
- A card is "a container for a few short, related pieces of information", a "snapshot-like display intended to encourage users to click or tap to view more details". It is an entry point to a details page, not the full content. Cards suit browsing better than searching or comparing, and very homogeneous items may be better shown as a vertical list. — [NN/g, Cards: UI-Component Definition (Laubheimer, 2016)](https://www.nngroup.com/articles/cards-component/)
- "One card = 1 item". Keep an identical internal template across the grid, with a fixed reading order of image, title, metadata, action. Show 3–4 metadata attributes that drive the decision, in the same order and format on every card. Clamp text to fixed line counts. Use only one of border, shadow or background shift. — [Jakob Nielsen, UX Tigers: Cards](https://www.uxtigers.com/post/card-pattern)
- Make the title a heading of the same level on every card, such as `<h2>` or `<h3>`, so screen-reader users can navigate by heading. Mark up the set of cards as a list so users hear how many items there are. — [Inclusive Components: Cards (Pickering, 2018)](https://inclusive-components.design/cards/)
- If a date badge or image is shown visually above the heading, keep the heading first in the DOM and reorder visually with CSS `order`. Otherwise users navigating by heading may skip the content placed before it. — [Inclusive Components](https://inclusive-components.design/cards/); [Adrian Roselli, Block Links, Cards, Clickable Regions (updated Sep 2025)](https://adrianroselli.com/2020/02/block-links-cards-clickable-regions-etc.html)
- Example design-system event card (Dubai Design System): a month and day date badge, with time, date and location shown as metadata. — [Dubai Design System, Event Card](https://designsystem.dubai.ae/components/cards/image-cards/event-card) (search snippet only)

### Inferences
- Suggested order for an association card. Visually: date badge or date line, event type label (for example "Workshop" or "AGM"), title, time, location or "Online", then cost or eligibility ("Free", "Members only"). In the DOM, put the title heading first.
- Show members-only and cost status on the card. Both are decision-driving attributes in Nielsen's "3–4 metadata" sense, and showing them avoids wasted clicks.

### Gaps
- I found no empirical study ranking specific event-card fields such as type, cost or members-only. The ordering above is inferred from general card guidance.

## 2. Date display: calendar badge or inline text, TBC dates, time zones, multi-day events

### Takeaway
Either pattern works if the date is in machine-readable `<time datetime>` markup and reads clearly aloud. A badge helps scanning, and inline text is more compact and flexible. Write dates and times in plain, unambiguous style ("4 June 2026", "10am to 1pm"). Use "to" for ranges. State the time zone explicitly, especially for online events.

### Cited Findings
- GOV.UK style: write "4 June 2017", not "4th June, 2017". Use short months (Jan, Feb) only where space is tight. Use "to" for ranges, not hyphens or dashes ("10am to 11am", not "10-11am"). Write "5:30pm", not "1730hrs". Use "midday", not "12pm" or "noon". Midnight is ambiguous, so use 11:59pm for deadlines. For users outside the UK, add "UK time". — [GOV.UK A to Z style guide](https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/style-guides/a-to-z-style-guide/)
- Use `<time datetime>` for date, start time and end time. This gives screen readers and search engines a machine-readable value. — [Frames, Event Section](https://getframes.io/frames/event-section-bravo/); [Ananyoo Accessible Events plugin](https://wordpress.org/plugins/?p=351521) (search snippets, vendor sources)
- Abbreviated date parts (for example "Thu") can be read aloud badly. Write them in full words or add visually hidden completion text. ISO stamps placed in `title` attributes can be read literally by screen readers. — [CSS-Tricks](https://css-tricks.com/?p=293235); [WaSP Microformat examples](https://www.webstandards.org/files/atf_microformats/uf.html) (search snippets)
- For events with a physical location, show times in the event's own time zone. For virtual events, many platforms convert to the attendee's device time zone. Always show which zone is displayed. Mark end times that roll into the next day (for example "+1"). — [Swapcard help](https://help.swapcard.com/en/articles/8158926-understanding-and-managing-timezones); [EventMobi help](https://help.eventmobi.com/en/knowledge/what-timezone-will-apply-to-my-virtual-event); [Tractivity](https://www.tractivity.co.uk/knowledge-base/hosting-online-events-webinars) (vendor help docs, not research)
- Discourse users report confusion when event times lack a zone label: they are "not sure what time they're actually looking at". — [Discourse Meta](https://meta.discourse.org/t/show-timezone-locale-on-event-dates-times-and-show-admins-how-it-is-determined/295497)
- Structured data for multi-day events needs both startDate and endDate. Separate performances on different days should each be their own Event. For unknown start times or all-day events, use a date-only value, not a fake `T00:00:00`. A postponed event with no new date keeps its original startDate and uses `eventStatus: EventPostponed`. — [Google Search Central, Event structured data](https://developers.google.com/search/docs/appearance/structured-data/event)

### Inferences
- Multi-day events: show a range such as "3 to 5 June 2026". A badge then needs a range treatment ("3–5 JUN") or should give way to inline text.
- TBC dates: for an event with no date, make "Date to be confirmed" explicit rather than showing a badge with a placeholder. Use a month-only label ("June 2026, date TBC") if the month is known. Postponed events should carry a visible "Postponed" label, matching Google's EventPostponed semantics.
- For a single-country association audience, in-person events probably need only the local time, labelled with the zone for online events (for example "CAT"). This is an inference, not sourced.
- A badge duplicates the date, so a screen-reader user may hear it twice. Hide the visual badge with `aria-hidden` and keep one full-text `<time>`, or make the badge the `<time>` itself.

### Gaps
- I found no usability study comparing calendar-badge and inline-text dates for scanning speed or comprehension.
- I found no authoritative guidance specifically on displaying TBC dates on cards.

## 3. CTA wording and placement; one CTA vs whole-card link; accessibility of clickable cards

### Takeaway
Make the heading the single real link, and stretch it over the card with a pseudo-element if the whole card should be clickable. Keep one primary action per card, use specific wording rather than "Learn more", and keep tab stops to a minimum. Don't wrap the whole card in an `<a>` or a `<button>`.

### Cited Findings
- Give each card exactly one primary action, with at most two secondary actions. Name the action rather than using "Learn more". Make the whole card clickable (Fitts's law), give it one tab stop and a visible focus state, and use the title as the accessible link name. — [UX Tigers (Nielsen)](https://www.uxtigers.com/post/card-pattern)
- Wrapping the whole card in `<a>` makes the full card contents the link name, which is verbose for screen-reader users. Nested links inside it are confusing. Recommended: make the heading the link and stretch it with `::after`. This needs no JavaScript but blocks text selection. A JS alternative ignores clicks held longer than about 200ms. A visual "Read more" can be `aria-hidden` and tied to the link via `aria-describedby`, which avoids an extra tab stop. Use `:focus-within` for a card-wide focus style. — [Inclusive Components](https://inclusive-components.design/cards/)
- Wrapping a card in one `<a>` makes screen readers announce the whole card as the link name, and arrowing through it announces each chunk as a link. Buttons are a poor container because headings inside `<button>` lose their semantics. Keep secondary controls outside the stretched area with space around them. Test with real assistive technology, tabbing and arrowing. — [Adrian Roselli (updated Sep 2025)](https://adrianroselli.com/2020/02/block-links-cards-clickable-regions-etc.html)
- In most implementations the whole card links to the details page, and the larger target improves usability. A border, background and slight shadow signal clickability. — [NN/g cards](https://www.nngroup.com/articles/cards-component/)
- "Learn More" has poor information scent and is bad for accessibility. If it is kept, qualify it with what will be learned. — [NN/g, Learn More links](https://nngroup.com/articles/learn-more-links) (search snippet only)
- WCAG 2.2 SC 2.5.8 (AA): pointer targets must be at least 24×24 CSS px, or spaced so that 24px circles don't overlap. SC 2.5.5 (AAA) sets 44×44, which is worth considering for important controls. — [W3C Understanding 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)

### Inferences
- Use action-specific CTA text such as "Register", "Book a place", "Details and registration" or "Members: sign in to register". Where repeated CTAs appear in a list, give each accessible context (for example visually hidden "for [event title]"), or rely on the title link alone.
- A separate "Add to calendar" control on the card would add a tab stop and a mis-tap risk. It may be better on the details page.

### Gaps
- I found no A/B test data on CTA wording for event registration.

## 4. How many events to show, and whether to hide the module or show an empty state

### Takeaway
Show a small number, roughly 3 to 4 on a homepage, with a "See all events" link. Never show a blank container. Direct evidence on whether to hide the homepage module entirely is lacking. Empty-state guidance favours a short, neutral message with a useful next step, such as past events or event notifications.

### Cited Findings
- Aim for roughly 4–6 cards per screen, matching working-memory limits (Cowan, 2001). Add filters once a collection exceeds roughly 20 cards. — [UX Tigers (Nielsen)](https://www.uxtigers.com/post/card-pattern)
- Don't leave a container fully blank, because users can't tell whether it is loading, broken or empty. Show a clear "no records" message only after loading completes. Offer direct pathways, such as a button or link, rather than vague instructions. — [NN/g, Designing Empty States in Complex Applications (Kaplan, 2021)](https://www.nngroup.com/articles/empty-state-interface-design/)
- Empty state anatomy: a header (the only required part), an optional one-line description, optional primary or secondary actions, and an optional illustration. A no-results tone should be neutral and still point to next steps. Use imperative button verbs and descriptive link text, and avoid multiple primary buttons. — [Atlassian Design System, Empty state](https://atlassian.design/components/empty-state/usage)

### Inferences
- On a homepage, a module saying "No upcoming events" for long periods may signal an inactive organisation. Hiding the module, or replacing it with a "Recent events" or "Get notified" variant, is a defensible choice. An events listing page, by contrast, should always show an empty state, for example "No upcoming events. See past events, or sign up for notices."
- If the module is hidden on the homepage, keep the navigation link to the events page so users who look for events still find something.
- Sort by soonest first. Drop events from the "upcoming" list once their end time has passed, and display the next event on a multi-day series correctly.

### Gaps
- I found no source specifically addressing hiding a homepage module versus showing an empty state. This is a judgement call.
- I found no data on the optimal number of event cards on association homepages specifically.

## 5. Structured data (schema.org Event), SEO and add-to-calendar

### Takeaway
Add Event JSON-LD on each individual event page, not the listing or homepage module. Include `name`, `startDate` with time-zone offset, and `location`, plus `endDate`, `eventStatus`, `offers`, `organizer` and `image`. Google restricts eligibility, excluding members-only and invite-only events and, per the current page, online-only events. Add-to-calendar is commonly implemented as a dropdown (Google, Apple/ICS, Outlook/Microsoft 365), but there is little formal UX evidence.

### Cited Findings
- Required: `name`, `startDate` (ISO 8601), and `location` (Place with `name` and `address`). Recommended: `description`, `endDate`, `eventStatus`, `image` (16x9, 4x3 and 1x1), `offers` (`price`, `priceCurrency`, `availability`, `validFrom`, `url`), `organizer`, `performer` and `previousStartDate`. — [Google Search Central, Event](https://developers.google.com/search/docs/appearance/structured-data/event)
- Status values: EventScheduled (the default), EventPostponed (keep the original date), EventRescheduled (update the dates, optionally adding previousStartDate) and EventCancelled (change only the status). — [Google Search Central](https://developers.google.com/search/docs/appearance/structured-data/event)
- Include a UTC offset, such as `2019-09-05T19:00:00-05:00`. Without one, Google uses the location's time zone. Don't use placeholder midnight times. — [Google Search Central](https://developers.google.com/search/docs/appearance/structured-data/event)
- Each event needs its own URL and its own markup. Google doesn't support listing pages that contain multiple events. Events requiring membership or invitation are ineligible. The current page says virtual-only experiences aren't supported and that events must take place at a physical location. The feature is available only in selected countries (Australia, Brazil, Canada, Germany, India, Latin America, Spain, UK and US). — [Google Search Central](https://developers.google.com/search/docs/appearance/structured-data/event)
- Typical add-to-calendar widgets offer Apple, Google, Microsoft 365/Outlook/Teams, Yahoo and a generic .ics file, with a responsive dropdown. Some ICS time zones fail to load in Google Calendar. — [add-to-calendar-button (npm)](https://npmjs.com/package/add-to-calendar-button); [WordPress plugin listing](https://wordpress.org/plugins/add-to-calendar-button/) (vendor sources)

### Inferences
- If the association's events are in Zimbabwe or a similar market, the Google event rich result is likely unavailable there per the country list. Members-only events are ineligible anyway. The schema is still harmless, low-cost and useful to other consumers, and benefits for the association may be modest. This is inference.
- A server-generated `.ics` link (one file per event) is the lowest-bandwidth, no-JavaScript add-to-calendar option. A Google Calendar "template" URL can sit beside it.

### Gaps
- The Google page I fetched doesn't cover `eventAttendanceMode`, `VirtualLocation` or `EventMovedOnline`. These are schema.org vocabulary, but Google's current stance on online events appears to exclude them from rich results.
- I found no reliable UX research on add-to-calendar placement or conversion.

## 6. Mobile layout and low-bandwidth considerations

### Takeaway
Cards should reflow to a single column on phones. Use the whole card, or at least large CTAs, as the tap target, and don't rely on hover. Images are optional for event cards. If they are used, give them explicit dimensions, lazy-load them below the fold, and keep essential text out of them.

### Cited Findings
- Cards reflow from several columns to one on phones. A whole-card tap target helps meet a roughly 1×1 cm minimum. Hover can't be the only route to a function. Use skeleton cards matching the final layout and avoid reflow. Keep essential text out of images. — [UX Tigers (Nielsen)](https://www.uxtigers.com/post/card-pattern)
- Use `loading="lazy"` for off-screen images, but not for above-the-fold or LCP images, which should use `fetchpriority="high"`. Always set `width` and `height` to prevent layout shift. Supported in Chrome 77+, Firefox 75+ and Safari 15.4+, and ignored safely elsewhere. — [web.dev, Browser-level image lazy loading](https://web.dev/articles/browser-level-image-lazy-loading)
- Layouts must hold up when content length or image proportions vary. Limit functionality and tab stops. — [Inclusive Components](https://inclusive-components.design/cards/)
- Minimum target size is 24×24 CSS px (WCAG 2.2 AA), and 44×44 is advised for key controls. — [W3C](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
- Don't show "No records" during loading. Use progress indicators. — [NN/g empty states](https://www.nngroup.com/articles/empty-state-interface-design/)

### Inferences
- For low-bandwidth audiences, a text-only event card (date badge in CSS, no photo) costs almost nothing to load and avoids image-related layout shift. A CSS date badge also avoids the "essential text in images" problem.
- Server-render the upcoming-events list rather than fetching it client-side, so it appears without a loading state on slow connections.

### Gaps
- I found no event-specific mobile usability study, and no data on how event photos affect registration.

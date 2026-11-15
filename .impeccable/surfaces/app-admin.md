---
version: 1
slug: "app-admin"
primary_target: "app/admin"
related_targets: []
---

# Surface: CEAZ content dashboard (/admin)

Scope: every route under app/admin. Visitor mode: Operate.
Audience and job: CEAZ secretariat staff (editors, admins) publishing news, circulars, events, wage schedules, FAQs, leadership and legal pages, mostly on a laptop at the office, sometimes on a phone. Frequency: a few times a month; must be learnable again after weeks away.
Constraints: Supabase auth (email and password, admin invites), editor/admin roles, WCAG 2.2 AA, UK English, Figtree, Phosphor icons. Public site must never break from an edit.

## Direction contract

seed: none (pinned) — the user pinned a Notion-style workspace.

THESIS: Content as calm documents, not database forms. Each entry opens as a page with a large title, a short block of properties, then the writing. Refuses the category default of a dense admin table plus modal forms.

OWN-WORLD: Warm neutral workspace: soft grey sidebar, white page, hairline dividers, text in near-black and quiet greys. Figtree throughout at document sizes (title 2.25rem, body 16px). Phosphor icons at 18px in one weight. One accent, CEAZ maroon, only for the primary action, selection and focus. Status pills in muted tints (Draft grey, Published green, Needs check amber).

STORY: Staff land on Home: what changed recently and what needs attention (unchecked wages, placeholders). Sidebar lists each content type like workspace pages. Opening an entry feels like opening a document.

FIRST VIEWPORT: Left sidebar (CEAZ workspace name, Home, content types, People for admins, account at foot). Main: list view of the chosen type as quiet rows (title, status pill, date, last edited by) with a "New" button.

SIGNATURE: The properties block under the title, Notion-style rows of label and value (Status, Date, Category, PDF), editable in place, above the body editor.

RISK: Too plain to feel finished; craft must show in spacing, states, focus and empty states.

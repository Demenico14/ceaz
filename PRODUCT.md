# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Public site visitors:** HR managers, owners and payroll staff at Zimbabwe's hotels, restaurants, fast-food outlets, clubs and caterers. They come, mostly on phones, for specific obligations: current minimum wages, the collective bargaining agreement (CBA), NEC circulars, levies, compliance and how to join CEAZ.
- **CEAZ staff (content dashboard at /admin):** a small secretariat team who keep the site current. Two roles, confirmed 15 November 2026:
  - **Editors** write: drafts of news, events and CBA library documents (sent to an admin with Ask to publish), FAQs, leadership, wage drafts, applications and messages.
  - **Admins** publish: everything editors do, plus publishing and changing live content, legal pages, the President's quote, putting wage schedules live, deleting, and managing people (updated 15 November 2026).

## Product Purpose

The Catering Employers' Association of Zimbabwe (CEAZ) is the employer party to the National Employment Council for the Catering Industry (NEC Catering). The website makes the industry agreement, wage schedules and compliance guidance easy to find and trust, and brings in members. The dashboard lets CEAZ publish that material themselves, without a developer, and without breaking the site.

Success: a circular or wage change is on the site the day it is gazetted, typed accurately, and members can find it from a phone.

## Positioning

The employers' own source for the catering industry's agreements and wages, written in plain English, with every figure traceable to a gazetted instrument or NEC circular.

## Operating Context

- Content changes are triggered by NEC circulars, gazetted statutory instruments (S.I.s), AGMs and trainings, and advocacy positions.
- Wage figures come from signed NEC instruments or circulars, often scanned PDFs. A named person at CEAZ must check typed figures against the source before they go live.
- Hosting: Vercel (confirmed 15 November 2026). Content and staff accounts: Supabase (email-and-password sign-in, invitations by an admin).

## Capabilities and Constraints

- Next.js 16 App Router, React 19, TypeScript, Tailwind 4, Zod. Public pages are static and must stay fast on mobile data.
- Dashboard content types: news, events, CBA library documents (with PDF upload), wage schedules, FAQs, leadership (with photos), and the Privacy Policy, Terms and Cookie notice.
- UK English. Always spelt "Catering Employers' Association of Zimbabwe".
- Never invent facts: unknown content uses visible "[CEAZ to supply: …]" or "[CEAZ to confirm: …]" placeholders, tracked in CONTENT_TODO.md.
- Third-party embeds (Facebook, Google Maps) load only after cookie consent.

## Brand Commitments

- Name and spelling as above; logo files in public/brand/.
- Maroon "Oxblood" brand colour (#5F0403), one typeface (Figtree), Phosphor icons.
- Plain, factual, calm voice; no hype.

## Evidence on Hand

- Real: CEAZ address, phone, office hours, partner logos (permission reported 15 November 2026), the President's name and role, statutory instrument references and Veritas source links.
- Absent, must not be fabricated: executive names, class criteria, current wage figures, member testimonials, real photos of members' workplaces (stock placeholders are used and labelled as such).

## Product Principles

1. Accuracy over speed: a wrong wage figure under the employers' name is worse than none.
2. Plain language first: say what an obligation means for an employer, then cite the instrument.
3. Phone-first: every page works on a small screen and a slow connection.
4. Staff can publish without a developer, and cannot break the public site by doing so.

## Accessibility & Inclusion

WCAG 2.2 AA across the public site and the dashboard.

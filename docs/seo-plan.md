# CEAZ website: search and engagement plan

What was done on the site (November 2026), which searches each page is built
for, and what CEAZ needs to do after launch. No search-volume figures are
given: they need Google Search Console data from the live site, which does not
exist yet. Revisit this plan three months after launch with real query data.

## Who searches, and for what

CEAZ's audience is HR managers, owners and payroll staff in Zimbabwe's catering
and hospitality businesses. They search for answers to specific obligations,
mostly from phones, often with an SI number or a month in the query.

| Search intent | Example queries | Page built for it |
|---|---|---|
| Current minimum wages | "catering industry minimum wages Zimbabwe", "NEC catering wages 2026", "hotel workers minimum wage Zimbabwe" | `/labour-desk/wages` |
| A specific agreement | "SI 25 of 2022", "catering CBA Zimbabwe", "catering industry collective bargaining agreement" | `/labour-desk/cba-library` and each document page |
| An NEC circular | "NEC catering circular July 2026", "NEC catering allowances" | Each circular's page in the CBA library |
| Working conditions | "catering overtime rate Zimbabwe", "annual leave catering industry", "wage exemption NEC" | `/labour-desk/conditions` |
| Does it apply to me | "catering NEC registration", "class 1A establishment" | `/who-is-covered` |
| Levies and the NEC | "NEC levy catering", "NEC catering contact" | `/faqs`, `/labour-desk#nec-portals` |
| The association | "CEAZ", "catering employers association Zimbabwe", "join CEAZ" | `/`, `/about`, `/membership` |

## What is on the site now

**Titles and descriptions**
- Every page title leads with what the page is ("Catering industry minimum
  wages and allowances") and ends with a short "| CEAZ". Most are 35–65
  characters, so search results show them in full.
- Every page has its own description, mostly 120–165 characters.
- CBA document pages read "S.I. 25 of 2022: Catering CBA (General
  Conditions)" (the number people search for comes first, and is not repeated).
  Circulars are prefixed "NEC Catering".

**Structured data** (what search engines read beyond the text)
- Organisation and website, with a site search that points into the CBA library.
- Breadcrumbs on every inner page.
- FAQs, with the answers also in the page's HTML.
- Statutory instruments marked as Zimbabwean legislation, with their SI number.
- NEC circulars marked as documents issued by the NEC.
- News articles and dated events.

**Internal links**
- A "Related" list at the foot of the wages, conditions,
  who-is-covered and FAQ pages, and every news article.
- Every CBA document links to related documents and the main Labour Desk pages.
- Services link to the contact form with the subject already chosen.

**Technical**
- Sitemap with last-modified dates, robots.txt, canonical URLs, Open Graph
  images, security headers, fast static pages, phone-first layouts, alt text on
  every photo.
- FAQ answers are in the HTML (hidden until opened), so search engines can read
  them and the browser's find-in-page reaches them.

## AI search (GEO and AEO)

Added 18 November 2026, so CEAZ can be cited in AI answers as well as search results.

- **Answer engines are allowed, training crawlers are not.** ChatGPT search
  (OAI-SearchBot, ChatGPT-User), Claude (Claude-SearchBot, Claude-User),
  Perplexity, DuckDuckGo and Le Chat may read the public site and cite it.
  Crawlers that only collect text to train AI models (GPTBot, ClaudeBot,
  Common Crawl, Google-Extended, ByteDance and others) are refused by robots.txt
  and by the server. Lists: `lib/ai-bots.ts`. Google's AI Overviews and Bing
  Copilot use the normal Googlebot and Bingbot, which were never blocked.
- **`/llms.txt`**: a plain-language guide to the site for AI engines, built from
  the live content (key facts, main pages, the CBA library, FAQ answers, latest
  news). It states plainly when wage figures aren't published yet, so engines
  don't attribute other figures to CEAZ.
- **Answer-ready content:** FAQ answers are in the page HTML with FAQPage
  structured data; the organisation's structured data names its slogan and
  the topics it is an authority on.
- **What helps most from here:** publish the current wage schedule with its
  source instrument (the question people ask most), keep FAQ answers short
  and direct (first sentence answers the question), and date every change.

## What CEAZ needs to do

### At launch
1. Set `NEXT_PUBLIC_SITE_URL` to the live address.
2. Add the site to **Google Search Console** and **Bing Webmaster Tools**, put
   their verification codes in `.env`
   (`NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, `NEXT_PUBLIC_BING_SITE_VERIFICATION`),
   rebuild, then submit `https://<site>/sitemap.xml` in both.
3. Create or claim the **Google Business Profile** for CEAZ (office address,
   phone, hours, website link). This is what shows on Maps and for "CEAZ" searches.
4. Ask partners (NEC Catering, HAZ, TBCZ, ROAZ) to link to the new site.
   TBCZ's association page for CEAZ is <https://tbcz.co.zw/associations/ceaz>.

### Content that will matter most
These are the biggest search opportunities, and each one depends on CEAZ:
1. **Typed wage tables.** People search for current rates, and a typed table
   ranks, while a link to a PDF circular does not. Publish each new schedule
   in `content/wages.ts` as soon as it is gazetted.
2. **PDFs of the agreements** uploaded to each CBA library entry, so document pages answer
   the search instead of only describing the document.
3. **A news story for every circular and wage change.** Use a plain-language
   title ("New catering allowances from July 2026"), then link to the
   document. That gives each change a page that matches how people search.
4. **The class criteria** (Class 1A, 1 and 2) on "Who is covered?".
   "What class is my establishment" is a common question with no good answer
   online.
5. **Real photos** of members' workplaces, with descriptive file names and alt text.

### Every month
- In Search Console, check **Pages** for errors and **Performance** for the
  queries that bring people in. A query with many impressions but few clicks
  means the title or description should answer it more directly.
- Add FAQs for questions members actually ask by phone or email.

### Each time content is added
- Title: say what it is, put the searched words first, keep it under ~60 characters.
- Description: one or two plain sentences, 120–160 characters.
- Link to it from at least one related page.
- Photos: descriptive file name (`hotel-kitchen-team.jpg`, not `IMG_0042.jpg`)
  and alt text describing what is in the picture.

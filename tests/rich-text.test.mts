import { test } from "node:test"
import assert from "node:assert/strict"
import { cleanPastedHtml, docToMarkdown, markdownToDoc } from "../lib/admin/rich-text.ts"
import { bodyFileUrls } from "../lib/media-embed.ts"

test("uploaded document links survive saving and reopening, and are tracked for file cleanup", () => {
  const previous = process.env.NEXT_PUBLIC_SUPABASE_URL
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://ceaz-test.supabase.co"
  try {
    const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/documents/2026-12-11/Programme-12345678.pdf`
    const label = "Download programme [final] (PDF)"
    const doc = { type: "doc", content: [{ type: "paragraph", content: [
      { type: "text", text: label, marks: [{ type: "link", attrs: { href: url } }] },
    ] }] }
    const saved = docToMarkdown(doc)
    assert.deepEqual(markdownToDoc(saved), doc)
    assert.deepEqual(bodyFileUrls(saved), [url])
    assert.deepEqual(bodyFileUrls(`${saved}\n\n${saved}`), [url])
    assert.deepEqual(bodyFileUrls("Document removed."), [])
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL
    else process.env.NEXT_PUBLIC_SUPABASE_URL = previous
  }
})

/** Saving in the Word-like editor must not change what the website shows. */
function roundTrip(md: string) {
  const doc = markdownToDoc(md)
  const back = docToMarkdown(doc)
  assert.deepEqual(markdownToDoc(back), doc, `changed on save:\n--- before\n${md}\n--- after\n${back}`)
  return back
}

test("plain paragraphs, headings and lists stay exactly the same", () => {
  const md = "First paragraph.\n\n## What to do now\n\n- Check your rates.\n- Speak to your adviser.\n\n### Smaller heading\n\n1. One\n2. Two"
  assert.equal(roundTrip(md), md)
})

test("bold, italics and links", () => {
  const md = "This is **bold**, *italic*, ***both*** and a [link](https://example.com) with **[bold link](/news)**."
  // Same on the website; the link is written outside the bold.
  assert.equal(roundTrip(md), "This is **bold**, *italic*, ***both*** and a [link](https://example.com) with [**bold link**](/news).")
})

test("placeholders keep their square brackets untouched", () => {
  const md = "Venue: [CEAZ to supply: AGM venue]. Date [CEAZ to confirm: date]."
  assert.equal(roundTrip(md), md)
})

test("photo, gallery and video lines", () => {
  const md =
    "Intro.\n\n![A caption](/images/kitchen-team.jpg)\n\n![Gallery caption](/images/waiter-tray.jpg)\n![](/images/barista-kampala.jpg)\n\n![A video](https://www.youtube.com/watch?v=aqz-KE-bpKQ)"
  assert.equal(roundTrip(md), md)
  const doc = markdownToDoc(md)
  assert.deepEqual(
    doc.content?.map((n) => n.type),
    ["paragraph", "media", "gallery", "media"],
  )
})

test("characters that look like formatting are kept as plain text", () => {
  const doc = {
    type: "doc",
    content: [
      { type: "paragraph", content: [{ type: "text", text: "# not a heading, 5 * 3 = 15, snake_case, a <b> tag and [x](y)" }] },
      { type: "paragraph", content: [{ type: "text", text: "- not a list" }] },
      { type: "paragraph", content: [{ type: "text", text: "2026. A year, not a list" }] },
    ],
  }
  const md = docToMarkdown(doc)
  assert.deepEqual(markdownToDoc(md), doc)
})

test("marks that overlap and spaces at their edges", () => {
  const doc = {
    type: "doc",
    content: [
      {
        type: "paragraph",
        content: [
          { type: "text", text: "Start " },
          { type: "text", text: "bold ", marks: [{ type: "bold" }] },
          { type: "text", text: "and italic", marks: [{ type: "bold" }, { type: "italic" }] },
          { type: "text", text: " end." },
        ],
      },
    ],
  }
  const md = docToMarkdown(doc)
  assert.deepEqual(markdownToDoc(md), doc)
})

test("underscores inside words are left alone", () => {
  const md = "- ceaz_consent: records your choice."
  assert.equal(roundTrip(md), md)
})

test("line breaks inside a paragraph", () => {
  roundTrip("Line one\\\nLine two")
})

test("nested lists", () => {
  roundTrip("- One\n  - One a\n  - One b\n- Two")
})

test("empty text gives an empty document and saves as empty", () => {
  assert.equal(docToMarkdown(markdownToDoc("")), "")
})

test("pasting from Word: headings and tables", () => {
  assert.equal(cleanPastedHtml('<h1 class="x">Big</h1><h4>Small</h4>'), "<h2>Big</h2><h3>Small</h3>")
  assert.equal(
    cleanPastedHtml("<table><tbody><tr><td>Grade 1</td> <td>US$120</td></tr><tr><th>Grade 2</th><th>US$130</th></tr></tbody></table>"),
    "<p>Grade 1 · US$120</p><p>Grade 2 · US$130</p>",
  )
})

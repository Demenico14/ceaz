import { test } from "node:test"
import assert from "node:assert/strict"
import { renderNewsEmail, type NewsEmail } from "../lib/news-email.ts"

const base: NewsEmail = {
  lead: { title: "Lead story", summary: "Summary", section: "Notice", date: "18 November 2026", url: "https://ceaz.co.zw/news/lead" },
  siteUrl: "https://ceaz.co.zw",
  unsubscribeUrl: "https://ceaz.co.zw/unsubscribe?t=abc",
  address: "Harare",
  issueDate: "Wednesday 18 November 2026",
}

test("every news email has an unsubscribe link, in HTML and plain text", () => {
  const { html, text } = renderNewsEmail(base)
  assert.ok(html.includes("https://ceaz.co.zw/unsubscribe?t=abc"))
  assert.ok(text.includes("Unsubscribe: https://ceaz.co.zw/unsubscribe?t=abc"))
})

test("a news email can't be sent without a working unsubscribe link", () => {
  assert.throws(() => renderNewsEmail({ ...base, unsubscribeUrl: "" }))
  assert.throws(() => renderNewsEmail({ ...base, unsubscribeUrl: "javascript:alert(1)" }))
})

test("story text is escaped and unsafe links are dropped", () => {
  const { html } = renderNewsEmail({
    ...base,
    lead: { ...base.lead, title: `<script>x</script>`, imageUrl: "javascript:alert(1)" },
    more: [
      { title: "Good", summary: "s", section: "Notice", date: "d", url: "https://ceaz.co.zw/news/good" },
      { title: "Bad", summary: "s", section: "Notice", date: "d", url: "data:text/html,x" },
    ],
  })
  assert.ok(!html.includes("<script>x"))
  assert.ok(!html.includes("javascript:"))
  assert.ok(!html.includes("data:text"))
  assert.ok(html.includes("Good") && !html.includes(">Bad<"))
})

test("the photo and the 'Also from CEAZ' list are optional", () => {
  const { html } = renderNewsEmail(base)
  assert.ok(!html.includes("<img src=\"https://ceaz.co.zw/images"))
  assert.ok(!html.includes("Also from CEAZ"))
  const withMore = renderNewsEmail({ ...base, more: Array.from({ length: 6 }, (_, i) => ({ title: `Item ${i}`, summary: "s", section: "Notice", date: "d", url: `https://ceaz.co.zw/news/${i}` })) })
  assert.ok(withMore.html.includes("Also from CEAZ"))
  assert.ok(withMore.html.includes("Item 3") && !withMore.html.includes("Item 4"), "at most four more stories")
})

test("the subject is the headline and the inbox preview is the summary", () => {
  const r = renderNewsEmail(base)
  assert.equal(r.subject, "Lead story")
  assert.equal(r.preheader, "Summary")
})

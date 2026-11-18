import { test } from "node:test"
import assert from "node:assert/strict"
import { cleanVisitorText, escapeHtml, renderEmail, safeHref } from "../lib/email-render.ts"

const brand = { shortName: "CEAZ", slogan: "Catering to the Nation", name: "Catering Employers' Association of Zimbabwe", domain: "ceaz.co.zw" }

test("HTML typed into a form can't run or show as markup in an email", () => {
  const { html } = renderEmail(
    { subject: `<img src=x onerror=alert(1)>`, paragraphs: [`<script>alert("x")</script> & "quotes"`] },
    brand,
  )
  assert.ok(!html.includes("<script>"))
  assert.ok(!html.includes("<img src=x"))
  assert.ok(html.includes("&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; &quot;quotes&quot;"))
})

test("buttons only link to https (or localhost), never javascript: or data:", () => {
  assert.equal(safeHref("javascript:alert(1)"), null)
  assert.equal(safeHref("data:text/html,<b>x</b>"), null)
  assert.equal(safeHref("http://evil.example/"), null)
  assert.equal(safeHref("not a url"), null)
  assert.equal(safeHref("https://ceaz.vercel.app/admin/messages/1"), "https://ceaz.vercel.app/admin/messages/1")
  assert.equal(safeHref("http://localhost:3000/admin"), "http://localhost:3000/admin")
  const { html, text } = renderEmail({ subject: "s", paragraphs: [], button: { label: "Open", href: "javascript:alert(1)" } }, brand)
  assert.ok(!html.includes("javascript:"))
  assert.ok(!text.includes("javascript:"))
})

test("a button's link is attribute-escaped", () => {
  const { html } = renderEmail({ subject: "s", paragraphs: [], button: { label: "Open", href: `https://ceaz.co.zw/a?b="><script>` } }, brand)
  assert.ok(!html.includes(`"><script>`))
})

test("visitor text can't add lines or headers", () => {
  assert.equal(cleanVisitorText("Acme\r\nBcc: victim@example.com"), "Acme Bcc: victim@example[.]com")
  assert.equal(cleanVisitorText("a\u2028b\u0000c\u0085d"), "a b c d")
})

test("web addresses typed into a form aren't clickable in the email", () => {
  const out = cleanVisitorText("Visit https://evil.example/login now or www.evil.example")
  assert.ok(!/https?:\/\//.test(out))
  assert.ok(!/evil\.example/.test(out))
  assert.ok(out.includes("evil[.]example"))
})

test("hidden and direction-changing characters are removed", () => {
  assert.equal(cleanVisitorText("Ac\u200bme\u202eHotel\ufeff"), "AcmeHotel")
})

test("long visitor text is cut short", () => {
  const out = cleanVisitorText("x".repeat(500), 80)
  assert.equal(out.length, 80)
  assert.ok(out.endsWith("…"))
})

test("ordinary names come through unchanged", () => {
  assert.equal(cleanVisitorText("  Rainbow Towers Hotel (Pvt) Ltd  "), "Rainbow Towers Hotel (Pvt) Ltd")
  assert.equal(cleanVisitorText("Tendai Moyo"), "Tendai Moyo")
  assert.equal(escapeHtml("O'Brien & Sons"), "O&#39;Brien &amp; Sons")
})

test("the plain-text version carries the same words and link", () => {
  const { text } = renderEmail({ subject: "New message", paragraphs: ["Hello"], button: { label: "Open", href: "https://ceaz.co.zw/admin" } }, brand)
  assert.ok(text.startsWith("New message\n\nHello"))
  assert.ok(text.includes("Open: https://ceaz.co.zw/admin"))
})

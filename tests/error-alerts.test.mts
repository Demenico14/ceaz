import { test, beforeEach } from "node:test"
import assert from "node:assert/strict"
import { formatAlert, pathOnly, resetThrottle, shouldSend, signature } from "../lib/error-alerts.ts"

beforeEach(() => resetThrottle())

test("alerts never include the page's query string (it can hold private links)", () => {
  assert.equal(pathOnly("/unsubscribe?t=0eb0ee4de6521cd29a421065893bf9469969ea6c91269ce7"), "/unsubscribe")
  assert.equal(pathOnly("/admin/news/1#x"), "/admin/news/1")
  const { subject, text } = formatAlert({ message: "boom", path: "/unsubscribe?t=secret" })
  assert.ok(!subject.includes("secret") && !text.includes("secret"))
})

test("the same error is emailed once, then held back for 6 hours", () => {
  const r = { message: "Database timeout after 5000ms", path: "/news" }
  const t = 1_000_000_000_000
  assert.equal(shouldSend(r, t), true)
  assert.equal(shouldSend({ ...r, message: "Database timeout after 7000ms" }, t + 1000), false, "numbers don't make it a new error")
  assert.equal(shouldSend(r, t + 6 * 3600_000 + 1), true)
})

test("different errors are emailed separately, up to 10 an hour", () => {
  const t = 2_000_000_000_000
  let sent = 0
  for (let i = 0; i < 15; i++) if (shouldSend({ message: `different problem ${"x".repeat(i)}`, path: `/p${"y".repeat(i)}` }, t + i)) sent++
  assert.equal(sent, 10)
  assert.equal(shouldSend({ message: "another", path: "/q" }, t + 3600_000 + 5), true, "a new hour starts a new allowance")
})

test("ids in messages don't split one bug into many alerts", () => {
  assert.equal(
    signature({ message: "Row 40b36805-d5f5-454c-9cb0-6d2a41070dce missing", routePath: "/admin/news/[id]" }),
    signature({ message: "Row 88a63bfa-1111-4222-8333-944455556666 missing", routePath: "/admin/news/[id]" }),
  )
})

test("the alert says when, where, what and how to find it", () => {
  const { subject, text } = formatAlert({
    message: "fetch failed\nsecond line",
    method: "POST",
    path: "/admin/news/abc?x=1",
    routePath: "/admin/news/[id]",
    routeType: "action",
    digest: "2715188214",
    at: new Date("2026-11-18T08:00:00Z"),
  })
  assert.equal(subject, "CEAZ site error: /admin/news/abc")
  assert.ok(text.includes("10:00 (Harare time)"))
  assert.ok(text.includes("POST /admin/news/abc (route /admin/news/[id]), in a dashboard or form action"))
  assert.ok(text.includes("fetch failed second line"), "one line only")
  assert.ok(text.includes("2715188214"))
})

test("a skipped dashboard entry says the page still loaded", () => {
  const { subject, text } = formatAlert({
    kind: "content",
    message: 'Leadership entry "A Person": organisation: Too small',
    path: "/about/leadership",
  })
  assert.match(subject, /left off \/about\/leadership/)
  assert.match(text, /still loaded/)
  assert.match(text, /A Person/)
  assert.doesNotMatch(text, /error page/)
})

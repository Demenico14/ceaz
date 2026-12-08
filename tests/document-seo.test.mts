import { test } from "node:test"
import assert from "node:assert/strict"
import { seoTitle } from "../lib/document-seo.ts"

test("seoTitle: SI number first, CBA name shortened", () => {
  assert.equal(
    seoTitle({
      title: "Collective Bargaining Agreement: Catering Industry (General Conditions)",
      type: "main-agreement",
      siNumber: "S.I. 25 of 2022",
    }),
    "S.I. 25 of 2022: Catering CBA (General Conditions)",
  )
})

test("seoTitle: does not repeat a number already in the title", () => {
  assert.equal(
    seoTitle({
      title: "Collective Bargaining Agreement: Catering Industry (53 of 2026)",
      type: "amendment",
      siNumber: "53 of 2026",
    }),
    "Catering CBA (53 of 2026)",
  )
})

test("seoTitle: circulars are prefixed with NEC Catering", () => {
  assert.equal(seoTitle({ title: "Circular NEC02/2025", type: "circular", siNumber: null }), "NEC Catering Circular NEC02/2025")
  assert.equal(
    seoTitle({ title: "Updated Wages January to March 2026", type: "circular", siNumber: null }),
    "NEC Catering: Updated Wages January to March 2026",
  )
})

test("seoTitle: documents without an SI number keep their title", () => {
  assert.equal(
    seoTitle({ title: "Catering Industry HIV-AIDS and TB Policy", type: "policy", siNumber: null }),
    "Catering Industry HIV-AIDS and TB Policy",
  )
})

test("seoTitle: the Catering and Hotels Industry name is shortened and the trailing year dropped", () => {
  assert.equal(
    seoTitle({
      title: "Collective Bargaining Agreement: Catering and Hotels Industry (General Conditions), 2026",
      type: "main-agreement",
      siNumber: "S.I. 53 of 2026",
    }),
    "S.I. 53 of 2026: Catering CBA (General Conditions)",
  )
})

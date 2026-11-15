import { test } from "node:test"
import assert from "node:assert/strict"
import { pageItems, rangeLabel } from "../lib/page-items.ts"

test("pageItems: a single page has one item", () => {
  assert.deepEqual(pageItems(1, 1), [1])
})

test("pageItems: short runs show every page", () => {
  assert.deepEqual(pageItems(1, 3), [1, 2, 3])
  assert.deepEqual(pageItems(2, 4), [1, 2, 3, 4])
})

test("pageItems: a gap of one page shows the number, not an ellipsis", () => {
  // 1 … 3 would hide a single page behind "…": show 2 instead.
  assert.deepEqual(pageItems(4, 5), [1, 2, 3, 4, 5])
})

test("pageItems: long runs collapse with gaps on both sides", () => {
  assert.deepEqual(pageItems(10, 20), [1, "gap", 9, 10, 11, "gap", 20])
  assert.deepEqual(pageItems(1, 20), [1, 2, "gap", 20])
  assert.deepEqual(pageItems(20, 20), [1, "gap", 19, 20])
})

test("rangeLabel: ranges, a short last page and an empty list", () => {
  assert.equal(rangeLabel(0, 10, 24), "1–10 of 24")
  assert.equal(rangeLabel(20, 30, 24), "21–24 of 24")
  assert.equal(rangeLabel(0, 10, 0), "0")
})

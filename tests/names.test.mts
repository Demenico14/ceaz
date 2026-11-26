import { test } from "node:test"
import assert from "node:assert/strict"
import { nameWords, similarNames } from "../lib/admin/names.ts"

test("titles, punctuation and spacing are ignored", () => {
  assert.deepEqual(nameWords("Mrs. Agnes  Mtotela"), ["agnes", "mtotela"])
  assert.ok(similarNames("Mrs Agnes Mtotela", "agnes mtotela"))
})

test("same surname with a matching first name or initial is similar", () => {
  assert.ok(similarNames("Gibson Sibanda", "G. Sibanda"))
  assert.ok(similarNames("Gibson Sibanda", "Gibson T. Sibanda"))
})

test("different people are not similar", () => {
  assert.ok(!similarNames("Richard Musakwa", "Whatmore Chiware"))
  assert.ok(!similarNames("Grace Nkomo", "Gibson Nkomo"))
  assert.ok(!similarNames("Sibanda", "Gibson Sibanda"))
  assert.ok(!similarNames("", "Gibson Sibanda"))
})

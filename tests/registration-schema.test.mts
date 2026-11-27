import { test } from "node:test"
import assert from "node:assert/strict"
import { registrationSchema } from "../lib/schemas/registration.ts"

// Exactly what a browser form sends: every value is a string, ticked boxes are "on".
const base = {
  event: "agm-2026",
  name: "Tendai Moyo",
  organisation: "Test Hotel",
  jobTitle: "HR Manager",
  email: "Tendai@Example.co.zw",
  phone: "077 123 4567",
  attendees: "1",
  member: "yes",
  needs: "",
  consentPrivacy: "on",
}

test("a single registration from form values parses (no crash)", () => {
  const r = registrationSchema.safeParse(base)
  assert.ok(r.success, JSON.stringify(!r.success && r.error.issues))
  assert.equal(r.data.attendees, 1)
  assert.deepEqual(r.data.people, [{ name: "Tendai Moyo", jobTitle: "HR Manager", email: "tendai@example.co.zw" }])
})

test("a group of three from form values parses, booker first", () => {
  const r = registrationSchema.safeParse({
    ...base,
    attendees: "3",
    person1Name: "Rudo Chari",
    person1JobTitle: "",
    person1Email: "",
    person2Name: "Farai Ncube",
    person2Email: "farai@example.co.zw",
  })
  assert.ok(r.success, JSON.stringify(!r.success && r.error.issues))
  assert.deepEqual(
    r.data.people.map((p) => p.name),
    ["Tendai Moyo", "Rudo Chari", "Farai Ncube"],
  )
})

test("'I won't attend myself' books only the named people", () => {
  const r = registrationSchema.safeParse({ ...base, attendees: "2", notAttending: "on", person1Name: "Rudo Chari", person2Name: "Farai Ncube" })
  assert.ok(r.success, JSON.stringify(!r.success && r.error.issues))
  assert.deepEqual(
    r.data.people.map((p) => p.name),
    ["Rudo Chari", "Farai Ncube"],
  )
})

test("missing names and a bad email are reported together with other errors", () => {
  const r = registrationSchema.safeParse({ ...base, phone: "", attendees: "3", person1Name: "", person2Name: "F", person2Email: "nope" })
  assert.ok(!r.success)
  const paths = r.error.issues.map((i) => String(i.path[0]))
  for (const p of ["phone", "person1Name", "person2Name", "person2Email"]) assert.ok(paths.includes(p), `${p} missing from ${paths}`)
})

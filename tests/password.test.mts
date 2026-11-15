import { test } from "node:test"
import assert from "node:assert/strict"
import { passwordProblem, passwordRules, passwordStrength } from "../lib/admin/password.ts"

const broken = (pw: string, personal: string[] = []) => passwordRules(pw, personal).filter((r) => !r.ok).map((r) => r.id)

test("a strong passphrase meets every rule", () => {
  assert.deepEqual(broken("Mango-Kettle-Bridge-47!"), [])
  assert.equal(passwordProblem("Mango-Kettle-Bridge-47!"), null)
  assert.equal(passwordStrength("Mango-Kettle-Bridge-47!"), 4)
})

test("too short, and each missing character type, are reported", () => {
  assert.ok(broken("Ab1!").includes("length"))
  assert.ok(broken("mango-kettle-47!").includes("upper"))
  assert.ok(broken("MANGO-KETTLE-47!").includes("lower"))
  assert.ok(broken("Mango-Kettle-Bridge!").includes("number"))
  assert.ok(broken("MangoKettleBridge47").includes("symbol"))
})

test("common passwords, sequences and repeats are refused", () => {
  assert.ok(broken("Password-2026!xy").includes("guessable"))
  assert.ok(broken("Zimbabwe#2026Ab").includes("guessable"))
  assert.ok(broken("Kettle-1234-Mango!").includes("guessable"))
  assert.ok(broken("Kettle-aaaa-Mango7!").includes("guessable"))
})

test("passwords built from the person's name, email or CEAZ are refused", () => {
  assert.ok(broken("Tendai-Kettle-47!", ["Tendai Moyo", "tendai.moyo@ceaz.co.zw"]).includes("personal"))
  assert.ok(broken("Ceaz-Kettle-Bridge-47!").includes("personal"))
  assert.deepEqual(broken("Mango-Kettle-Bridge-47!", ["Tendai Moyo", "tendai.moyo@ceaz.co.zw"]), [])
})

test("the first problem is described in words", () => {
  assert.equal(passwordProblem("short"), "Your password needs: at least 12 characters")
})

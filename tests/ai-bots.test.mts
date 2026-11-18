import { test } from "node:test"
import assert from "node:assert/strict"
import { isAiBot } from "../lib/ai-bots.ts"

test("AI answer engines and search engines are let in", () => {
  for (const ua of [
    "Mozilla/5.0 (compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot)",
    "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0",
    "Mozilla/5.0 (compatible; Claude-SearchBot/1.0)",
    "Mozilla/5.0 (compatible; Claude-User/1.0)",
    "Mozilla/5.0 (compatible; PerplexityBot/1.0)",
    "Mozilla/5.0 (compatible; Perplexity-User/1.0)",
    "DuckAssistBot/1.2",
    "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    "Mozilla/5.0 (compatible; bingbot/2.0)",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1",
  ])
    assert.equal(isAiBot(ua), false, ua)
})

test("AI training crawlers are refused", () => {
  for (const ua of ["Mozilla/5.0 (compatible; GPTBot/1.1)", "Mozilla/5.0 (compatible; ClaudeBot/1.0)", "CCBot/2.0", "Bytespider", "meta-externalagent/1.1"])
    assert.equal(isAiBot(ua), true, ua)
})

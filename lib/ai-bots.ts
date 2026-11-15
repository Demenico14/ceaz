/**
 * Crawlers that collect pages for AI models or AI answer engines. robots.txt
 * asks them to stay away; proxy.ts also refuses them (403), because not all
 * of them obey robots.txt. Search engines (Googlebot, Bingbot) are NOT listed,
 * so the site stays in search results.
 *
 * To let a service in again (for example if CEAZ wants to be cited in
 * ChatGPT search answers), delete its line. Update the list now and then:
 * new crawlers appear.
 */
export const aiBots = [
  "GPTBot", // OpenAI training
  "ChatGPT-User", // OpenAI: fetches pages for ChatGPT answers
  "OAI-SearchBot", // OpenAI search
  "ClaudeBot", // Anthropic training
  "Claude-User",
  "Claude-SearchBot",
  "anthropic-ai",
  "CCBot", // Common Crawl, widely used for AI training
  "Google-Extended", // Google AI training (robots.txt token only; Googlebot search is unaffected)
  "Applebot-Extended", // Apple AI training (robots.txt token only)
  "PerplexityBot",
  "Perplexity-User",
  "Bytespider", // ByteDance
  "meta-externalagent", // Meta AI
  "meta-externalfetcher",
  "FacebookBot",
  "Amazonbot",
  "cohere-ai",
  "cohere-training-data-crawler",
  "Diffbot",
  "DuckAssistBot",
  "MistralAI-User",
  "YouBot",
  "ImagesiftBot",
  "Omgilibot",
  "omgili",
  "Timpibot",
  "PetalBot",
  "AI2Bot",
  "Ai2Bot-Dolma",
  "Kangaroo Bot",
  "img2dataset",
] as const

const pattern = new RegExp(aiBots.map((b) => b.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "i")

export function isAiBot(userAgent: string | null): boolean {
  return Boolean(userAgent && pattern.test(userAgent))
}

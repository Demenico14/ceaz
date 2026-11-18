/**
 * AI crawlers, in two groups (CEAZ's decision, 18 November 2026):
 *
 *   answerBots: ALLOWED. They fetch pages to answer someone's question in
 *     ChatGPT search, Perplexity, Claude, DuckDuckGo and so on, and cite and
 *     link back to the page. This is how CEAZ appears in AI answers (GEO/AEO).
 *
 *   trainingBots: BLOCKED. They collect pages to train AI models, with no
 *     link back. robots.txt asks them to stay away, and proxy.ts also refuses
 *     them (403), because not all of them obey robots.txt.
 *
 * Search engines (Googlebot, Bingbot, Applebot) are in neither list: they are
 * always welcome, and Google's AI Overviews and Bing Copilot use them.
 * New crawlers appear often: review both lists now and then.
 */
export const answerBots = [
  "OAI-SearchBot", // ChatGPT search
  "ChatGPT-User", // ChatGPT fetching a page a person asked about
  "Claude-SearchBot", // Claude search
  "Claude-User", // Claude fetching a page a person asked about
  "PerplexityBot", // Perplexity search index
  "Perplexity-User", // Perplexity fetching a page for an answer
  "DuckAssistBot", // DuckDuckGo AI answers
  "MistralAI-User", // Le Chat fetching a page a person asked about
] as const

export const trainingBots = [
  "GPTBot", // OpenAI training
  "ClaudeBot", // Anthropic training
  "anthropic-ai",
  "CCBot", // Common Crawl, widely used for AI training
  "Google-Extended", // Google AI training (robots.txt token only; Googlebot search is unaffected)
  "Applebot-Extended", // Apple AI training (robots.txt token only)
  "Bytespider", // ByteDance
  "meta-externalagent", // Meta AI training
  "FacebookBot",
  "Amazonbot",
  "cohere-ai",
  "cohere-training-data-crawler",
  "Diffbot",
  "ImagesiftBot",
  "Omgilibot",
  "omgili",
  "Timpibot",
  "AI2Bot",
  "Ai2Bot-Dolma",
  "Kangaroo Bot",
  "img2dataset",
] as const

/** Kept for older imports: the crawlers that are refused. */
export const aiBots = trainingBots

const escape = (b: string) => b.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
const training = new RegExp(trainingBots.map(escape).join("|"), "i")

/** True for an AI-training crawler, which is refused. Answer engines and search engines are not. */
export function isAiBot(userAgent: string | null): boolean {
  return Boolean(userAgent && training.test(userAgent))
}

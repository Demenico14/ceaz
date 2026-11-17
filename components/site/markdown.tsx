import { Children, type ReactNode } from "react"
import Link from "next/link"
import ReactMarkdown, { type Components } from "react-markdown"
import { Text } from "./text"
import { classifyMedia } from "@/lib/media-embed"
import { MediaFigure, MediaGallery, type MediaItem } from "./article-media"

/**
 * Renders an article body written in the content editor (Markdown). Only the
 * elements the editor offers are allowed: paragraphs, headings (shown as h2 and
 * h3, since the page title is the h1), lists, bold, italics and links. Raw HTML
 * is never rendered. Photos and videos written as ![Caption](address) on their
 * own lines show as figures, a gallery or a video player (lib/media-embed.ts);
 * addresses that aren't allowed are dropped.
 * "[CEAZ to supply: …]" text keeps its highlighted placeholder style.
 */
export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose-ceaz">
      <ReactMarkdown
        allowedElements={["p", "h2", "h3", "ul", "ol", "li", "strong", "em", "a", "br", "img"]}
        unwrapDisallowed
        skipHtml
        components={components}
      >
        {demoteHeadings(children)}
      </ReactMarkdown>
    </div>
  )
}

/** An "# Heading" in the body would compete with the page's h1: treat it as "##". */
function demoteHeadings(md: string) {
  return md.replace(/^#(?!#)\s*/gm, "## ").replace(/^#{4,}\s*/gm, "### ")
}

/** Placeholder highlighting for plain-text children. */
function withPlaceholders(children: ReactNode) {
  return Children.map(children, (child) => (typeof child === "string" ? <Text value={child} /> : child))
}

type HastNode = { type: string; tagName?: string; value?: string; properties?: Record<string, unknown> }

/** The media in a paragraph that holds nothing but ![…](…) lines, or null. */
function mediaOnly(node: { children?: HastNode[] } | undefined): MediaItem[] | null {
  const kids = node?.children ?? []
  const imgs = kids.filter((k) => k.type === "element" && k.tagName === "img")
  const rest = kids.filter((k) => !(k.type === "element" && k.tagName === "img") && !(k.type === "text" && !k.value?.trim()))
  if (!imgs.length || rest.length) return null
  return imgs.flatMap((k) => {
    const media = classifyMedia(String(k.properties?.src ?? ""))
    return media ? [{ media, caption: String(k.properties?.alt ?? "").trim() }] : []
  })
}

/** Consecutive photos become a gallery; anything else (a video, a lone photo) its own figure. */
function MediaBlocks({ items }: { items: MediaItem[] }) {
  const groups: MediaItem[][] = []
  for (const item of items) {
    const last = groups.at(-1)
    if (item.media.kind === "image" && last?.[0].media.kind === "image") last.push(item)
    else groups.push([item])
  }
  return (
    <>
      {groups.map((g, i) =>
        g.length > 1 ? <MediaGallery key={i} items={g} /> : <MediaFigure key={i} item={g[0]} />,
      )}
    </>
  )
}

const components: Components = {
  p: ({ node, children }) => {
    const media = mediaOnly(node as { children?: HastNode[] } | undefined)
    if (media) return media.length ? <MediaBlocks items={media} /> : null
    return <p>{withPlaceholders(children)}</p>
  },
  // A photo or video in the middle of a sentence: a plain link, never an embed.
  img: ({ src, alt }) => {
    const media = typeof src === "string" ? classifyMedia(src) : null
    if (!media) return null
    const href = media.kind === "youtube" || media.kind === "facebook" ? media.href : media.src
    return (
      <a href={href} className="text-primary underline underline-offset-4">
        {alt || (media.kind === "image" ? "Photo" : "Video")}
      </a>
    )
  },
  li: ({ children }) => <li>{withPlaceholders(children)}</li>,
  h2: ({ children }) => <h2>{children}</h2>,
  h3: ({ children }) => <h3>{children}</h3>,
  a: ({ href = "", children }) => {
    const label = Children.count(children) > 0 ? children : href
    if ((href.startsWith("/") && !href.startsWith("//")) || href.startsWith("#")) {
      return (
        <Link href={href} className="text-primary underline underline-offset-4">
          {label}
        </Link>
      )
    }
    const safe = /^(https?:|mailto:|tel:)/i.test(href)
    if (!safe) return <>{label}</>
    const external = /^https?:/i.test(href)
    return (
      <a
        href={href}
        className="text-primary underline underline-offset-4"
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {label}
        {external && <span className="sr-only"> (opens in a new tab)</span>}
      </a>
    )
  },
}

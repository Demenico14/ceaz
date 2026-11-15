import { Children, type ReactNode } from "react"
import Link from "next/link"
import ReactMarkdown, { type Components } from "react-markdown"
import { Text } from "./text"

/**
 * Renders an article body written in the content editor (Markdown). Only the
 * elements the editor offers are allowed: paragraphs, headings (shown as h2 and
 * h3, since the page title is the h1), lists, bold, italics and links. Raw HTML
 * is never rendered. Server component: no JavaScript reaches the browser.
 * "[CEAZ to supply: …]" text keeps its highlighted placeholder style.
 */
export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose-ceaz">
      <ReactMarkdown
        allowedElements={["p", "h2", "h3", "ul", "ol", "li", "strong", "em", "a", "br"]}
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

const components: Components = {
  p: ({ children }) => <p>{withPlaceholders(children)}</p>,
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

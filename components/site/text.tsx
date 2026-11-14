import { cn } from "@/lib/utils"

const PLACEHOLDER_RE = /(\[CEAZ to (?:supply|confirm): [^\]]+\])/g

/**
 * Renders a content string. Any placeholder such as "[CEAZ to supply: …]",
 * anywhere in the text, gets a dashed highlight so nobody mistakes it for a fact.
 */
export function Text({ value, className }: { value: string; className?: string }) {
  if (!value.includes("[CEAZ to ")) return <span className={className}>{value}</span>
  const parts = value.split(PLACEHOLDER_RE)
  return (
    <span className={className}>
      {parts.map((part, i) =>
        part.startsWith("[CEAZ to ") ? <Placeholder key={i}>{part}</Placeholder> : <span key={i}>{part}</span>,
      )}
    </span>
  )
}

export function Placeholder({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "box-decoration-clone rounded-md border border-dashed border-brand-accent bg-brand-accent-soft px-1.5 py-0.5 font-sans text-brand-accent-ink",
        className,
      )}
    >
      {children}
    </span>
  )
}

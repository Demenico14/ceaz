import type { Block } from "@/content/schema"
import { Text } from "./text"

/** Renders article body blocks from content files. */
export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="prose-ceaz">
      {blocks.map((b, i) => {
        if (b.type === "h2") return <h2 key={i}>{b.text}</h2>
        if (b.type === "ul")
          return (
            <ul key={i}>
              {b.items.map((it) => (
                <li key={it}>
                  <Text value={it} />
                </li>
              ))}
            </ul>
          )
        return (
          <p key={i}>
            <Text value={b.text} />
          </p>
        )
      })}
    </div>
  )
}

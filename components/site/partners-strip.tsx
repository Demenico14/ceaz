import Image from "next/image"
import { partners } from "@/content/partners"

/** Partner names (or logos, once permission is given) in a quiet row. */
export function PartnersStrip() {
  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
      {partners.map((p) => {
        const content = p.logo ? (
          <Image src={p.logo} alt={p.name} width={160} height={64} className="h-12 w-auto object-contain" />
        ) : (
          <>
            <span className="text-xl font-bold tracking-tight text-primary">{p.shortName}</span>
            <span className="mt-1 text-sm leading-snug text-muted-foreground">{p.name}</span>
          </>
        )
        return (
          <li key={p.shortName}>
            {p.url ? (
              <a href={p.url} target="_blank" rel="noopener noreferrer" className="card-link flex h-full flex-col p-5">
                {content}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : (
              <div className="flex h-full flex-col rounded-lg bg-card p-5 shadow-card">{content}</div>
            )}
          </li>
        )
      })}
    </ul>
  )
}

import type { CbaDocument } from "@/content/documents"

/** Search title: "S.I. 25 of 2022: Catering CBA (General Conditions)", without repeating the number. */
export function seoTitle(doc: Pick<CbaDocument, "title" | "type" | "siNumber">) {
  const short = doc.title.replace("Collective Bargaining Agreement: Catering Industry", "Catering CBA")
  if (doc.type === "circular") {
    if (short.startsWith("NEC")) return short
    return short.startsWith("Circular") ? `NEC Catering ${short}` : `NEC Catering: ${short}`
  }
  const number = doc.siNumber?.replace(/^S\.I\.\s*/, "")
  return doc.siNumber && number && !short.includes(number) ? `${doc.siNumber}: ${short}` : short
}

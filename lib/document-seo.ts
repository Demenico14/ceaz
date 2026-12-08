import type { CbaDocument } from "@/content/schema"

/** Search title: "S.I. 25 of 2022: Catering CBA (General Conditions)", without repeating the number. */
export function seoTitle(doc: Pick<CbaDocument, "title" | "type" | "siNumber">) {
  // "Catering Industry" and "Catering and Hotels Industry" both become "Catering CBA"; ", 2026" after the brackets is dropped
  // because the SI number already carries the year, keeping the title near 60 characters.
  const short = doc.title
    .replace(/Collective Bargaining Agreement: Catering(?: and Hotels?)? Industry/, "Catering CBA")
    .replace(/(\))\s*,\s*\d{4}$/, "$1")
  if (doc.type === "circular") {
    if (short.startsWith("NEC")) return short
    return short.startsWith("Circular") ? `NEC Catering ${short}` : `NEC Catering: ${short}`
  }
  const number = doc.siNumber?.replace(/^S\.I\.\s*/, "")
  return doc.siNumber && number && !short.includes(number) ? `${doc.siNumber}: ${short}` : short
}

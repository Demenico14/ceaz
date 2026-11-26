/**
 * Name matching for linking leadership entries that are the same person.
 * Deliberately cautious: it only suggests, staff decide.
 */

const TITLES = new Set(["mr", "mrs", "ms", "miss", "dr", "prof", "eng", "rev", "hon", "sir", "madam"])

/** Lower-case words of a name, without titles or punctuation: "Mrs. Agnes  Mtotela" → ["agnes", "mtotela"]. */
export function nameWords(name: string): string[] {
  return name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z\s'-]/g, " ")
    .split(/\s+/)
    .map((w) => w.replace(/^['-]+|['-]+$/g, ""))
    .filter((w) => w && !TITLES.has(w))
}

/**
 * True when two names probably belong to the same person: the same words, or
 * the same surname with a matching first name or first initial
 * ("Gibson Sibanda" / "G. Sibanda" / "Mr Gibson T. Sibanda").
 */
export function similarNames(a: string, b: string): boolean {
  const x = nameWords(a)
  const y = nameWords(b)
  if (x.length === 0 || y.length === 0) return false
  if (x.join(" ") === y.join(" ")) return true
  if (x.length < 2 || y.length < 2) return false
  if (x[x.length - 1] !== y[y.length - 1]) return false
  const [fx, fy] = [x[0], y[0]]
  if (fx === fy) return true
  // An initial on either side: "g" matches "gibson".
  return (fx.length === 1 || fy.length === 1) && fx[0] === fy[0]
}

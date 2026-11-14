/**
 * Placeholder helpers.
 *
 * Anything CEAZ has not yet confirmed is written with `tbc("what is needed")`.
 * It produces the text "[CEAZ to supply: what is needed]", which the site
 * renders with a dashed, highlighted style so it cannot be mistaken for a fact.
 *
 * Before launch, search the /content folder for "tbc(" and replace each one
 * with the real value. CONTENT_TODO.md lists them all.
 */

export const PLACEHOLDER_PREFIX = "[CEAZ to supply"

/** Marks content CEAZ still has to supply. */
export function tbc(what: string): string {
  return `${PLACEHOLDER_PREFIX}: ${what}]`
}

/** Marks a fact that exists but CEAZ must confirm. */
export function confirm(what: string): string {
  return `[CEAZ to confirm: ${what}]`
}

export function isPlaceholder(value: string | null | undefined): boolean {
  if (!value) return true
  return value.startsWith("[CEAZ to ")
}

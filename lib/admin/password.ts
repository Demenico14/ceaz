/**
 * The password standard for dashboard accounts. Checked in the browser (a live
 * checklist while typing) and again on the server before anything is saved.
 *
 * Length matters most, so the floor is 12 characters. A mix of character
 * types is also required, plus checks that stop the most-guessed passwords and
 * ones built from the person's own name, email or "CEAZ".
 * Supabase's leaked-password protection (docs/security-audit.md) adds a check
 * against passwords exposed in public data breaches.
 */

export const PASSWORD_MIN = 12
export const PASSWORD_MAX = 72 // Supabase's limit

/** Commonly guessed passwords and patterns (lower case, compared without spaces). */
const COMMON = [
  "password",
  "passw0rd",
  "123456",
  "12345678",
  "123456789",
  "1234567890",
  "qwerty",
  "qwertyuiop",
  "asdfgh",
  "zxcvbn",
  "letmein",
  "welcome",
  "admin",
  "administrator",
  "iloveyou",
  "monkey",
  "dragon",
  "football",
  "sunshine",
  "princess",
  "zimbabwe",
  "harare",
  "bulawayo",
  "catering",
  "hospitality",
  "employers",
  "association",
  "changeme",
  "secret",
  "abc123",
  "111111",
  "000000",
]

export type PasswordRule = { id: string; label: string; ok: boolean }

export function passwordRules(password: string, personal: string[] = []): PasswordRule[] {
  const lower = password.toLowerCase().replace(/\s+/g, "")
  const words = personal
    .flatMap((p) => p.toLowerCase().split(/[\s@._-]+/))
    .concat(["ceaz"])
    .filter((w) => w.length >= 3)
  return [
    { id: "length", label: `At least ${PASSWORD_MIN} characters`, ok: password.length >= PASSWORD_MIN && password.length <= PASSWORD_MAX },
    { id: "upper", label: "An uppercase letter (A–Z)", ok: /[A-Z]/.test(password) },
    { id: "lower", label: "A lowercase letter (a–z)", ok: /[a-z]/.test(password) },
    { id: "number", label: "A number (0–9)", ok: /\d/.test(password) },
    { id: "symbol", label: "A symbol, such as ! ? # or &", ok: /[^A-Za-z0-9\s]/.test(password) },
    {
      id: "guessable",
      label: "Not a common password, repeated character or simple sequence",
      ok:
        password.length > 0 &&
        !COMMON.some((c) => lower.includes(c)) &&
        !/(.)\1{3,}/.test(password) &&
        !/(0123|1234|2345|3456|4567|5678|6789|abcd|bcde|cdef|qwer|asdf|zxcv)/i.test(password),
    },
    {
      id: "personal",
      label: "Doesn't contain your name, email or “CEAZ”",
      ok: password.length > 0 && !words.some((w) => lower.includes(w)),
    },
  ]
}

/** The first rule a password breaks, in words, or null when it meets the standard. */
export function passwordProblem(password: string, personal: string[] = []): string | null {
  const broken = passwordRules(password, personal).find((r) => !r.ok)
  if (!broken) return null
  if (broken.id === "length" && password.length > PASSWORD_MAX) return `Use at most ${PASSWORD_MAX} characters`
  return `Your password needs: ${broken.label.charAt(0).toLowerCase()}${broken.label.slice(1)}`
}

/** 0–4 for the strength bar: rules met, plus credit for length beyond the minimum. */
export function passwordStrength(password: string, personal: string[] = []): number {
  if (!password) return 0
  const rules = passwordRules(password, personal)
  const met = rules.filter((r) => r.ok).length
  if (met < rules.length) return Math.min(2, Math.floor((met / rules.length) * 3))
  return password.length >= 16 ? 4 : 3
}

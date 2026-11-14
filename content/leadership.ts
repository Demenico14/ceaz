import { confirm, tbc } from "./placeholder"

export type Leader = {
  name: string
  role: string
  organisation: string
  bio: string[]
  /** Photo in /public/images/leadership/. Null shows initials. */
  photo: string | null
  /** Shown as a note until CEAZ approves the entry. */
  approvalNote?: string
}

export const president: Leader = {
  name: "Kennedy Dera",
  role: "President",
  organisation: "HR Executive, Tsebo Zimbabwe",
  bio: [
    "Kennedy Dera leads CEAZ as President. He is HR Executive at Tsebo Zimbabwe.",
    "His priorities for the association are regulatory reform with labour partners, skills development to slow skills migration, a service-delivery code for the industry, and environmental, social and governance standards.",
  ],
  photo: null,
  approvalNote: "Bio and photo awaiting CEAZ approval. " + confirm("term of office"),
}

/** Other executive members. Replace each placeholder with a confirmed person. */
export const executive: Leader[] = [1, 2, 3, 4, 5].map(() => ({
  name: tbc("name"),
  role: tbc("executive role"),
  organisation: tbc("organisation"),
  bio: [],
  photo: null,
}))

export const secretariat: Leader[] = [
  {
    name: tbc("name"),
    role: tbc("secretariat role, e.g. Executive Director"),
    organisation: "CEAZ secretariat",
    bio: [],
    photo: null,
  },
]

/** Quote for the About page. Use only wording CEAZ approves. */
export const presidentQuote = {
  text: tbc("short quote from the President, approved by CEAZ"),
  attribution: "Kennedy Dera, President",
}

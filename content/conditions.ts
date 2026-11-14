/**
 * CONDITIONS SUMMARY — plain-language summary of the main conditions in the
 * catering industry agreement. Always label it a summary; the gazetted SI is the law.
 */

export type ConditionItem = { label: string; value: string; note?: string }
export type ConditionGroup = { id: string; title: string; intro?: string; items: ConditionItem[] }

export const conditionsSource = "S.I. 25 of 2022 (General Conditions), as amended"

export const conditions: ConditionGroup[] = [
  {
    id: "hours",
    title: "Hours and overtime",
    items: [
      { label: "Normal working week", value: "45 hours" },
      { label: "Overtime", value: "1.5 times the normal rate" },
      { label: "Rest days and public holidays", value: "2 times the normal rate" },
    ],
  },
  {
    id: "leave",
    title: "Leave",
    items: [
      { label: "Vacation leave", value: "30 days a year" },
      { label: "Sick leave", value: "Up to 90 days on full pay" },
      { label: "Maternity leave", value: "98 days" },
    ],
  },
  {
    id: "casual-part-time",
    title: "Casual and part-time work",
    items: [
      {
        label: "Casual workers",
        value: "Work under 20 hours a week",
        note: "Paid at double the permanent employee's hourly rate. Casual workers do not earn leave.",
      },
      {
        label: "Part-time workers",
        value: "Work up to 30 hours a week",
        note: "Must have a written contract. Part-time workers do earn leave.",
      },
    ],
  },
  {
    id: "deductions",
    title: "Deductions from pay",
    items: [{ label: "Maximum deductions", value: "25% of wages" }],
  },
  {
    id: "exemptions",
    title: "Wage exemptions",
    intro:
      "An employer in financial difficulty can apply to the NEC for an exemption from paying the full minimum wage.",
    items: [
      { label: "Minimum while on exemption", value: "At least 50% of current wages" },
      { label: "Deadline", value: "Signed exemption agreement must reach the NEC within 14 days" },
    ],
  },
  {
    id: "nec-charges",
    title: "NEC levies and fees",
    intro: "These are NEC charges, paid to the NEC. They are not CEAZ membership subscriptions.",
    items: [
      { label: "NEC levy", value: "1.5% from the employee plus 1.5% from the employer" },
      { label: "NEC declaration fee", value: "4% to 6% of the class minimum wage, depending on headcount" },
    ],
  },
]

import { photos } from "./images"

/** Photos of the kinds of business the agreement covers (Who is covered? carousel). */
export const coverageSlides = [
  {
    photo: photos.hotelReception,
    word: "Hotels",
    title: "Hotels and lodging",
    body: "Hotels and other licensed premises, and boarding houses with five or more beds.",
  },
  {
    photo: photos.restaurantService,
    word: "Restaurants",
    title: "Restaurants and food service",
    body: "Restaurants, cafés, takeaways and fast-food outlets.",
  },
  {
    photo: photos.cateringBuffet,
    word: "Canteens",
    title: "Canteens and catering",
    body: "Canteens run under a permit, including canteens that serve the uniformed forces, and businesses that serve food without a liquor licence.",
  },
  {
    photo: photos.conferenceAudience,
    word: "Conferences",
    title: "Conferences and functions",
    // Covered as part of the licensed premises (hotels and similar) where they are held, not as a separate category in S.I. 25 of 2022.
    body: "Conference and function venues at hotels and other licensed premises, and the catering staff who serve them.",
  },
]

/**
 * WHO IS COVERED — plain-language summary of the scope clause of
 * S.I. 25 of 2022 (General Conditions). Check the gazetted text for edge cases.
 */

export const covered = [
  {
    title: "Licensed premises",
    body: "Premises licensed under the Liquor Act or the Lotteries and Gaming Act.",
    examples: ["Hotels", "Restaurants", "Bars", "Night clubs", "Airport canteens"],
  },
  {
    title: "Canteens",
    // S.I. 25 of 2022 names canteens for the uniformed forces run under a permit; kept here rather than as a separate category.
    body: "Canteens run under a permit, including canteens that serve the uniformed forces. Check the agreement's scope clause for a particular canteen.",
    examples: ["Uniformed-forces canteens"],
  },
  {
    title: "Unlicensed catering and lodging",
    body: "Businesses that serve food or offer lodging without a liquor or gaming licence.",
    examples: ["Unlicensed hotels", "Boarding houses with five or more beds", "Cafés", "Takeaways", "Canteens"],
  },
]

export const excluded = [
  { title: "National Railways of Zimbabwe", body: "Catering run by the National Railways of Zimbabwe." },
  {
    title: "Catering units inside other businesses",
    body: "For example, a restaurant inside a department store.",
  },
  { title: "Mine clubs and beer halls", body: "These fall outside the catering agreement." },
]

export const classes = {
  intro:
    "The agreement grades every establishment as Class 1A, Class 1 or Class 2. The class affects the minimum wages and NEC fees you pay.",
  items: [
    { name: "Class 1A", body: "The highest minimum wage rates of the three classes." },
    { name: "Class 1", body: "Minimum wage rates between Class 1A and Class 2." },
    { name: "Class 2", body: "The lowest minimum wage rates of the three classes." },
  ],
  note: "The criteria for each class are set out in the agreement. If you are not sure of your class, ask CEAZ or the NEC.",
}

/** "Am I covered?" mini-checklist. The answer logic is in components/site/coverage-checklist.tsx. */
export const checklist = {
  questions: [
    { id: "liquor", text: "Do you hold a licence under the Liquor Act or the Lotteries and Gaming Act?", covers: true },
    { id: "food", text: "Do you run a café, takeaway, canteen or unlicensed hotel?", covers: true },
    { id: "beds", text: "Do you run a boarding house with five or more beds?", covers: true },
    { id: "forces", text: "Do you run a canteen under permit, for example one serving the uniformed forces?", covers: true },
    {
      id: "excluded",
      text: "Is your catering run by the National Railways of Zimbabwe, part of another business (such as a department-store restaurant), or a mine club or beer hall?",
      covers: false,
    },
  ],
}

/**
 * PHOTOS — every photo on the site is registered here with its alt text and credit.
 *
 * These are free-licence stock photos from Pexels (https://www.pexels.com/license/):
 * free for commercial use, no attribution required. They are PLACEHOLDERS:
 * replace them with CEAZ's own photos of members' workplaces when available
 * (same file name, or update `src`). The people shown are not CEAZ members,
 * so captions must never imply they endorse CEAZ.
 *
 * Photo rules (UI Design Principles): real people doing real work, one clear
 * focal point, high resolution, consistent treatment (see `.photo` in globals.css).
 */
export type Photo = {
  src: string
  alt: string
  credit: string
  sourceUrl: string
  /** Focal point for cropping, CSS object-position. */
  position?: string
}

export const photos = {
  heroChef: {
    src: "/images/hero-chef-fire.jpg",
    alt: "A chef in whites cooks over a flaming pan in a busy outdoor kitchen",
    credit: "Karl Rayson / Pexels",
    sourceUrl: "https://www.pexels.com/photo/chef-cooking-on-fire-14621560/",
    position: "50% 40%",
  },
  kitchenTeam: {
    src: "/images/kitchen-team.jpg",
    alt: "Two cooks in hairnets and aprons prepare food in a commercial kitchen",
    credit: "Jajemelo Pizzake / Pexels",
    sourceUrl: "https://www.pexels.com/photo/chefs-preparing-dishes-in-a-kenyan-kitchen-28459125/",
    position: "50% 55%",
  },
  barista: {
    src: "/images/barista-kampala.jpg",
    alt: "A barista in an apron prepares coffee at a café counter",
    credit: "iam_ magezi / Pexels",
    sourceUrl: "https://www.pexels.com/photo/barista-in-apron-preparing-coffee-16659669/",
    position: "50% 35%",
  },
  cafeOwner: {
    src: "/images/cafe-owner.jpg",
    alt: "A smiling café owner in an apron stands beside her shelves",
    credit: "Andrea Piacquadio / Pexels",
    sourceUrl: "https://www.pexels.com/photo/woman-wearing-an-apron-standing-by-the-shelves-3906984/",
    position: "35% 40%",
  },
  hrDocuments: {
    src: "/images/hr-documents.jpg",
    alt: "Two colleagues review documents together in an office",
    credit: "Gustavo Fring / Pexels",
    sourceUrl: "https://www.pexels.com/photo/women-holding-documents-7446593/",
    position: "50% 35%",
  },
  teamDiscussion: {
    src: "/images/team-discussion.jpg",
    alt: "A small team discusses work around a laptop",
    credit: "Mikhail Nilov / Pexels",
    sourceUrl: "https://www.pexels.com/photo/a-team-having-discussion-while-sitting-in-front-of-a-laptop-9301316/",
    position: "50% 40%",
  },
  housekeeping: {
    src: "/images/housekeeping-towels.jpg",
    alt: "A hotel housekeeper holds a stack of folded white towels",
    credit: "cottonbro studio / Pexels",
    sourceUrl: "https://www.pexels.com/photo/person-holding-a-stack-of-white-towels-6466228/",
    position: "50% 50%",
  },
  waiter: {
    src: "/images/waiter-tray.jpg",
    alt: "A waiter carries a tray of food and drinks through a restaurant",
    credit: "Andrea Piacquadio / Pexels",
    sourceUrl: "https://www.pexels.com/photo/waiter-with-tray-working-in-stylish-restaurant-3769740/",
    position: "45% 35%",
  },
  waitress: {
    src: "/images/waitress-order.jpg",
    alt: "A waitress smiles as she writes down an order",
    credit: "Andrea Piacquadio / Pexels",
    sourceUrl: "https://www.pexels.com/photo/shallow-focus-photo-of-woman-smiling-while-holding-pen-and-paper-3801649/",
    position: "40% 35%",
  },
  professionals: {
    src: "/images/professionals-talking.jpg",
    alt: "Two professionals in business dress talk in an office",
    credit: "Katrin Bolovtsova / Pexels",
    sourceUrl: "https://www.pexels.com/photo/man-in-black-suit-standing-beside-woman-in-blazer-6077545/",
    position: "50% 30%",
  },
  /** Homepage "At the bargaining table for employers". Representatives in discussion around a boardroom table. */
  bargainingTable: {
    src: "/images/bargaining-table.jpg",
    alt: "Representatives seated around a boardroom table in discussion, one speaking while the others listen and respond",
    credit: "Ninthgrid / Pexels",
    sourceUrl: "https://www.pexels.com/photo/diverse-team-in-business-meeting-at-lagos-office-30677714/",
    position: "50% 35%",
  },
  /** Services page, "Need help with a labour question?" band. Supplied by CEAZ, not from Pexels. */
  labourDeskManager: {
    src: "/images/labour-desk-manager.jpg",
    alt: "A hotel manager in a dark suit holds up a set of brass scales in a hotel lobby",
    credit: "Supplied by CEAZ",
    sourceUrl: "",
    position: "55% 35%",
  },
  /** Who is covered? carousel: hotels. */
  hotelReception: {
    src: "/images/wide/hotel-reception.jpg",
    alt: "A hotel receptionist in a suit speaks with guests at the front desk",
    credit: "cottonbro studio / Pexels",
    sourceUrl: "https://www.pexels.com/photo/people-at-front-desk-5378703/",
    position: "60% 40%",
  },
  /** Who is covered? carousel: restaurants and food service. */
  restaurantService: {
    src: "/images/wide/restaurant-service.jpg",
    alt: "A waiter carries plated meals to diners in a busy restaurant",
    credit: "Matheus Bertelli / Pexels",
    sourceUrl: "https://www.pexels.com/photo/waiter-carrying-plates-with-salad-25809277/",
    position: "45% 50%",
  },
  /** Who is covered? carousel: canteens and institutional catering. */
  cateringBuffet: {
    src: "/images/wide/catering-buffet.jpg",
    alt: "Catering staff in gloves serve meals from a buffet line",
    credit: "Prosper Buka / Pexels",
    sourceUrl: "https://www.pexels.com/photo/banquet-buffet-in-enugu-nigeria-28736731/",
    position: "50% 45%",
  },
  /** Who is covered? carousel: conferences and functions. Cropped to a landscape band from the portrait original. */
  conferenceAudience: {
    src: "/images/wide/conference-audience.jpg",
    alt: "Delegates seated at a business conference listen to a speaker, one recording the talk on his phone",
    credit: "Mogomotsi Makolo / Pexels",
    sourceUrl: "https://www.pexels.com/photo/business-conference-audience-engaging-with-speaker-33411205/",
    position: "50% 50%",
  },
} satisfies Record<string, Photo>

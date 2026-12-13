/**
 * Single source of truth for every fact on the site.
 * Source: the public Google Maps listing, captured December 2026.
 * Anything marked TODO is unconfirmed. Leave it empty — the site hides or degrades it.
 */

export type Weekday = 'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat';

/** "HH:MM" 24-hour local (America/Chicago) times. */
export interface DayHours {
  open: string;
  close: string;
}

export interface Dish {
  id: string;
  name: string;
  line: string;
  flag?: string;
}

export interface Review {
  quote: string;
  author: string;
  source: string;
  date: string;
  style: 'fan' | 'order-slip';
}

export const business = {
  // ── Site flags ────────────────────────────────────────────────
  /** false = concept preview: adds noindex + "Concept site" footer line. Flip to true after owner approval. */
  isApprovedByOwner: false,
  /** Google lists http://memphisbestsoulfood.com/ as the menu. Checked Dec 13 2026: domain does not resolve (no DNS). */
  menuLinkConfirmed: false,
  /** Google shows "Identifies as Black-owned". Only display after the owner says yes. */
  blackOwnedDisplayConfirmed: false,

  // ── Identity ─────────────────────────────────────────────────
  name: 'Memphis Best Soul Food',
  category: 'Soul food restaurant',
  servesCuisine: ['Soul food', 'Southern'],
  siteUrl: 'https://saiharshilk.github.io/memphis-best-soul-food/',

  // ── Location ─────────────────────────────────────────────────
  address: {
    street: '1499 S Third St',
    city: 'Memphis',
    region: 'TN',
    postalCode: '38106',
    country: 'US',
    /** Exact single-line form as shown on Google. */
    oneLine: '1499 S Third St, Memphis, TN 38106',
  },
  /** TODO: confirm the owner's preferred neighborhood wording. Not shown on the site until confirmed. */
  neighborhood: { value: 'South Memphis', confirmed: false },
  plusCode: '4W4V+HQ Memphis, Tennessee',
  geo: { lat: 35.1063789, lng: -90.0556089 },
  mapsUrl:
    'https://www.google.com/maps/place/Memphis+Best+Soul+Food/@35.1063789,-90.0556089,17z/data=!3m1!4b1!4m6!3m5!1s0x87d57c3fddc8d1c7:0x24805c00e3e76acd!8m2!3d35.1063789!4d-90.0556089!16s%2Fg%2F11c1vk9xfp',
  googleFeatureId: '0x87d57c3fddc8d1c7:0x24805c00e3e76acd',
  directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=35.1063789,-90.0556089',
  mapEmbedUrl:
    'https://maps.google.com/maps?q=Memphis+Best+Soul+Food,+1499+S+Third+St,+Memphis,+TN+38106&z=16&output=embed',

  // ── Contact ──────────────────────────────────────────────────
  phone: { display: '(901) 946-4303', tel: '+19019464303', schema: '+1-901-946-4303' },
  timezone: 'America/Chicago',

  /**
   * TODO: full weekly hours — confirm with the owner.
   * Only confirmed fact: Sunday closes 6 PM (opening time unknown).
   * Leave a day null until both open and close are confirmed. The open/closed badge,
   * the hours table and JSON-LD openingHoursSpecification switch on automatically
   * once ALL seven days are filled in (use null only for a day that is truly closed
   * and set closedDays accordingly).
   */
  hours: {
    sun: null,
    mon: null,
    tue: null,
    wed: null,
    thu: null,
    fri: null,
    sat: null,
  } as Record<Weekday, DayHours | null>,
  /** Days the owner confirms are closed all day, e.g. ['mon']. TODO */
  closedDays: [] as Weekday[],
  /** Partial facts kept for reference only — not rendered as hours. */
  hoursNotes: ['Sunday: closes 6 PM (from Google listing)'],

  // ── Price, rating, services ─────────────────────────────────
  priceRange: '$10–20',
  priceNote: 'per person, reported by 60 people on Google',
  rating: { value: 4.1, count: 715, asOf: 'Dec 2026' },
  services: ['Dine-in', 'Takeout', 'Delivery'],
  busyNote: 'Sundays get busy — call ahead for big takeout orders.',

  // ── Menu ─────────────────────────────────────────────────────
  /** Google's listed menu link. Dead as of Dec 13 2026, so it is hidden while menuLinkConfirmed is false. */
  menuUrl: 'http://memphisbestsoulfood.com/',
  menuLinkLive: false,
  /** TODO: prices — none confirmed. Do not add prices until the owner provides them. */
  menu: {
    meats: [
      { id: 'neck-bones', name: 'Neck bones', line: 'Slow-cooked and tender', flag: 'Most mentioned in reviews' },
      { id: 'ham-hocks', name: 'Ham hocks', line: 'Smoky, slow-simmered' },
      { id: 'turkey-legs', name: 'Turkey legs', line: 'A big, hearty plate' },
      { id: 'pork-chops', name: 'Smothered pork chops', line: 'Pork chops under gravy' },
    ],
    sides: [
      { id: 'collards', name: 'Collard greens', line: 'Slow-cooked Southern greens' },
      { id: 'black-eyed-peas', name: 'Black-eyed peas', line: 'A Southern table staple' },
      { id: 'cabbage', name: 'Cabbage', line: 'Cooked down soft' },
      { id: 'green-beans', name: 'Green beans', line: 'Southern-style' },
      { id: 'candied-yams', name: 'Candied yams', line: 'Sweet potatoes, sweet and soft' },
    ],
    sweets: [
      { id: 'banana-pudding', name: 'Banana pudding', line: 'Layered and cool' },
      { id: 'peach-cobbler', name: 'Peach cobbler', line: 'Baked peaches under crust' },
      { id: 'cookies', name: 'Cookies', line: 'Something sweet to go' },
    ],
  } satisfies Record<string, Dish[]>,

  /**
   * TODO: daily specials. Fill per weekday, e.g. fri: ['Fried catfish', 'Mac and cheese'].
   * The "Today's specials" board stays hidden until at least one day has entries.
   */
  specials: {} as Partial<Record<Weekday, string[]>>,

  // ── Reviews (verbatim — do not edit punctuation) ─────────────
  reviews: [
    { quote: 'The food is top notch here.', author: 'D. W.', source: 'Google review', date: 'Oct 2026', style: 'fan' },
    {
      quote: 'Friendly staff and lots of menu options for everyone.. Everything was delicious',
      author: 'Roger L.',
      source: 'Google review',
      date: 'Aug 2026',
      style: 'fan',
    },
    { quote: 'Ham Hocks, Cabbage and Green Beans', author: '', source: 'Google visitor update', date: '2024', style: 'order-slip' },
  ] as Review[],

  // ── Not yet available ───────────────────────────────────────
  /** TODO: social links, e.g. { label: 'Facebook', url: '...' } */
  socials: [] as { label: string; url: string }[],
  /** TODO: owner photos. Put files in /public/photos and list them here, e.g. { src: 'photos/plate.webp', alt: '...' } */
  photos: [] as { src: string; alt: string }[],
  /** Google listing appears unclaimed — owner question only, never shown on the site. */
  googleListingClaimed: false,
};

export type Business = typeof business;

export const hasSpecials = () => Object.values(business.specials).some((d) => d && d.length > 0);
export const showMenuLink = () => business.menuLinkConfirmed || business.menuLinkLive;

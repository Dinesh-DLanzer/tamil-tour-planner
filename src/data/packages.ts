// Records transcribed from the design system migration register and tamiltourplanner.in (checked 07 Dec 2026).
// Only add days / inclusions here when a live page states them.
export type Region = 'golden-triangle' | 'himachal' | 'kashmir' | 'kerala' | 'sri-lanka' | 'south-india';
export type Section = { title: string; items: string[] };
export type Tour = {
  slug: string; // preserved path without slashes; ".html" slugs build as files
  title: string;
  regions: Region[];
  route: string[];
  summary: string;
  days?: number; // verified exact duration, used by filters
  advertised?: number; // shown, never filtered
  flexible?: boolean;
  origin?: 'Chennai' | 'Delhi';
  pickup?: string;
  itinerary?: Section[];
  included?: string[];
  excluded?: string[];
  confirm?: string[];
  canonical?: string;
};

const quote = ['Vehicle class and capacity', 'Hotel category and meals', 'Entry tickets and guide charges', 'Tolls, parking and taxes'];

const enquiry = (slug: string, title: string, regions: Region[], route: string[], extra: Partial<Tour> = {}): Tour => ({
  slug, title, regions, route,
  summary: `Ask the team about a private trip covering ${route.join(', ')}. The day plan is agreed with your quote.`,
  ...extra,
});

export const tours: Tour[] = [
  { slug: 'munnar-3-days-trip', title: 'Munnar 3 Days Trip', regions: ['kerala', 'south-india'], route: ['Munnar'], advertised: 3,
    summary: 'A short Munnar getaway with tea estates, misty hills and scenic viewpoints.' },
  { slug: 'munnar-alleppey-cochin-5-days-trip', title: 'Munnar, Alleppey & Cochin', regions: ['kerala', 'south-india'], route: ['Munnar', 'Alleppey', 'Kochi'], advertised: 5,
    summary: 'A Kerala circuit covering Munnar’s hills, Alleppey’s backwaters and the heritage of Cochin.' },

  { slug: 'delhi-agra-jaipur-tour-package.html', title: 'Golden Triangle Tour', regions: ['golden-triangle'], route: ['Delhi', 'Agra', 'Jaipur'], flexible: true,
    summary: 'A private Golden Triangle tour with vehicle, hotel and travel assistance, planned around your dates.',
    itinerary: [
      { title: 'Delhi', items: ['India Gate', 'Qutub Minar', 'Humayun’s Tomb', 'Red Fort', 'Lotus Temple'] },
      { title: 'Agra', items: ['Taj Mahal', 'Agra Fort', 'Mehtab Bagh', 'Marble craft markets'] },
      { title: 'Jaipur', items: ['Amber Fort', 'Hawa Mahal', 'City Palace', 'Jantar Mantar', 'Local markets'] },
    ], confirm: quote },
  { slug: 'delhi-agra-tour-package', title: 'Delhi & Agra Tour', regions: ['golden-triangle'], route: ['Delhi', 'Agra'], flexible: true,
    summary: 'A customisable Delhi and Agra trip. Choose the number of days and the stops with the team.', confirm: quote },
  { slug: '1-day-agra-tour-package', title: 'Agra Day Trip from Delhi', regions: ['golden-triangle'], route: ['Delhi', 'Agra', 'Delhi'], days: 1, origin: 'Delhi', pickup: 'Delhi',
    summary: 'A same-day private trip from Delhi to the Taj Mahal and back.',
    itinerary: [
      { title: 'Pickup', items: ['Morning pickup in Delhi', 'Drive to Agra'] },
      { title: 'Sightseeing', items: ['Taj Mahal (closed on Fridays)', 'Agra Fort, subject to time'] },
      { title: 'Return', items: ['Drive back to Delhi'] },
    ], confirm: quote },
  { slug: 'delhi-agra-tour-package-from-chennai', title: 'Delhi & Agra from Chennai', regions: ['golden-triangle'], route: ['Chennai', 'Delhi', 'Agra', 'Delhi'], flexible: true, origin: 'Chennai', pickup: 'Delhi airport or railway station',
    summary: 'Travel from Chennai by flight or train, then tour Delhi and Agra by private vehicle.', confirm: quote },
  { slug: '2-days-delhi-agra-tour-package-from-chennai.html', title: 'Delhi & Agra from Chennai · 2 days', regions: ['golden-triangle'], route: ['Chennai', 'Delhi', 'Agra', 'Delhi'], days: 2, origin: 'Chennai', pickup: 'Delhi, at an agreed location',
    summary: 'Two days of Delhi and Agra sightseeing. Travel from Chennai to Delhi is planned separately.',
    itinerary: [
      { title: 'Day 1 · Delhi sightseeing', items: ['Pickup in Delhi', 'India Gate and Rashtrapati Bhavan area', 'Humayun’s Tomb', 'Qutub Minar', 'Lotus Temple or Akshardham', 'Hotel check-in'] },
      { title: 'Day 2 · Agra and return', items: ['Drive to Agra', 'Taj Mahal (closed on Fridays)', 'Agra Fort', 'Lunch and local exploration', 'Return to Delhi'] },
    ], confirm: quote },
  { slug: '3-days-delhi-agra-tour-package-from-chennai.html', title: 'Delhi & Agra from Chennai · 3 days', regions: ['golden-triangle'], route: ['Chennai', 'Delhi', 'Agra', 'Delhi'], days: 3, origin: 'Chennai', pickup: 'Delhi airport or railway station',
    summary: 'A sample three-day, two-night programme with private transfers and hotel options.',
    itinerary: [
      { title: 'Day 1 · Arrival and Delhi sightseeing', items: ['Arrive in Delhi', 'India Gate', 'Qutub Minar or Humayun’s Tomb', 'Night in Delhi'] },
      { title: 'Day 2 · Delhi to Agra', items: ['Drive to Agra (about 3–4 hours)', 'Taj Mahal (closed on Fridays)', 'Agra Fort', 'Optional Mehtab Bagh', 'Night in Agra'] },
      { title: 'Day 3 · Return and departure', items: ['Optional Itmad-ud-Daulah', 'Drive to Delhi', 'Airport or station drop'] },
    ],
    included: ['2 nights’ hotel', 'Private vehicle for the agreed itinerary', 'Delhi and Agra sightseeing transfers', 'Delhi airport or station pickup and drop, if selected', 'Travel coordination'],
    excluded: ['Chennai–Delhi flight or train tickets', 'Monument tickets', 'Meals beyond the hotel meal plan', 'Guide charges', 'Personal expenses', 'Sightseeing or vehicle use outside the itinerary'] },
  { slug: '4-days-delhi-agra-tour-package-from-chennai.html', title: 'Delhi & Agra from Chennai · 4 days', regions: ['golden-triangle'], route: ['Chennai', 'Delhi', 'Agra', 'Delhi'], days: 4, origin: 'Chennai', pickup: 'Delhi airport or railway station',
    summary: 'Four days and three nights across Delhi and Agra with private cab, hotel and sightseeing options.',
    itinerary: [
      { title: 'Day 1 · Arrival and local sightseeing', items: ['Arrive in Delhi', 'India Gate and central Delhi', 'Qutub Minar', 'Night in Delhi'] },
      { title: 'Day 2 · Delhi heritage', items: ['Humayun’s Tomb', 'Lotus Temple or another attraction', 'Old Delhi area', 'Night in Delhi'] },
      { title: 'Day 3 · Delhi to Agra', items: ['Drive to Agra (about 3–4 hours)', 'Taj Mahal (closed on Fridays)', 'Agra Fort', 'Night in Agra'] },
      { title: 'Day 4 · Return and departure', items: ['Optional Itmad-ud-Daulah', 'Drive to Delhi', 'Airport or station drop'] },
    ], confirm: ['Chennai–Delhi travel tickets', ...quote] },
  { slug: 'delhi-tour-package-from-chennai.html', title: 'Delhi Tour from Chennai', regions: ['golden-triangle'], route: ['Chennai', 'Delhi'], flexible: true, origin: 'Chennai', pickup: 'Delhi airport, New Delhi or Hazrat Nizamuddin station',
    summary: 'A customised Delhi city holiday with private cab, hotel and language support.', confirm: quote },
  { slug: 'north-india-tour-package-from-chennai.html', title: 'North India Tours from Chennai', regions: ['golden-triangle', 'himachal', 'kashmir'], route: ['Chennai', 'Delhi or Chandigarh', 'North India'], flexible: true, origin: 'Chennai', pickup: 'Delhi or Chandigarh airport or station',
    summary: 'Build a trip from Chennai across Delhi, Agra, Jaipur, Manali, Shimla or Kashmir with private cabs and hotel choices.', confirm: quote },
  enquiry('delhi-tour-package', 'Delhi Tour', ['golden-triangle'], ['Delhi']),
  enquiry('1-day-delhi-tour-package', 'Delhi City Day Tour', ['golden-triangle'], ['Delhi'], { advertised: 1 }),
  enquiry('delhi-jaipur-tour-package', 'Delhi & Jaipur Tour', ['golden-triangle'], ['Delhi', 'Jaipur']),
  enquiry('jaipur-2-days-package', 'Jaipur Tour', ['golden-triangle'], ['Jaipur'], { advertised: 2 }),

  { slug: 'manali-tour-package-from-chennai.html', title: 'Manali Tour from Chennai', regions: ['himachal'], route: ['Chennai', 'Delhi or Chandigarh', 'Manali'], flexible: true, origin: 'Chennai', pickup: 'Delhi or Chandigarh airport or station',
    summary: 'Travel from Chennai to Delhi or Chandigarh, then by private vehicle to Manali.',
    itinerary: [{ title: 'Places to visit', items: ['Manali town', 'Solang Valley', 'Atal Tunnel region', 'Hadimba Devi Temple', 'Vashisht Temple', 'Old Manali'] }], confirm: quote },
  enquiry('shimla-manali-tour-package', 'Shimla & Manali Tour', ['himachal'], ['Shimla', 'Manali']),
  enquiry('manali-tour-package', 'Manali Tour', ['himachal'], ['Manali']),
  enquiry('kullu-manali-tour-package', 'Kullu & Manali Tour', ['himachal'], ['Kullu', 'Manali']),
  enquiry('shimla-kullu-manali-tour-package', 'Shimla, Kullu & Manali Tour', ['himachal'], ['Shimla', 'Kullu', 'Manali'], { advertised: 6 }),
  enquiry('shimla-tour-package', 'Shimla Tour', ['himachal'], ['Shimla']),
  enquiry('shimla-kullu-manali-kasol-7-days-tour-package', 'Himachal Circuit with Kasol', ['himachal'], ['Shimla', 'Kullu', 'Manali', 'Kasol'], { advertised: 7 }),

  { slug: 'kashmir-tour-package', title: 'Kashmir Tour', regions: ['kashmir'], route: ['Srinagar', 'Gulmarg', 'Pahalgam', 'Sonmarg'], flexible: true,
    summary: 'Srinagar, Gulmarg, Pahalgam and Sonmarg, with the length of stay agreed in your quote.', confirm: quote },
  { slug: 'kashmir-tour-package-from-chennai', title: 'Kashmir Tour from Chennai', regions: ['kashmir'], route: ['Chennai', 'Srinagar', 'Gulmarg', 'Pahalgam', 'Sonmarg'], flexible: true, origin: 'Chennai',
    summary: 'Kashmir planning from Chennai, with flight-inclusive or land-only enquiries.',
    itinerary: [{ title: 'Illustrative route, not a fixed schedule', items: ['Chennai to Srinagar', 'Srinagar sightseeing', 'Gulmarg excursion', 'Pahalgam visit', 'Sonmarg or more Srinagar time', 'Return journey'] }], confirm: quote },

  { slug: 'sri-lanka-tour-package-from-chennai', title: 'Sri Lanka Tour from Chennai', regions: ['sri-lanka'], route: ['Chennai', 'Colombo or Negombo', 'Sri Lanka'], flexible: true, origin: 'Chennai', pickup: 'Private airport pickup in Sri Lanka',
    summary: 'A private Sri Lanka tour with hotel options and Tamil or English driver or guide requests.',
    itinerary: [{ title: 'Sample 7-day plan, adjustable', items: ['Arrival in Colombo or Negombo', 'Sigiriya and cultural sites', 'Kandy', 'Nuwara Eliya tea country', 'Ella', 'Southern coast', 'Departure transfer'] }],
    confirm: ['Airfare and visa or travel authorisation', 'Attraction tickets', 'Meals and personal expenses'] },

  enquiry('ooty-3-days-trip', 'Ooty Tour', ['south-india'], ['Ooty'], { advertised: 3 }),
  enquiry('kodaikanal-3-days-trip', 'Kodaikanal Tour', ['south-india'], ['Kodaikanal'], { advertised: 3 }),
  enquiry('ooty-mysore-tour-package', 'Ooty & Mysore Tour', ['south-india'], ['Ooty', 'Mysore']),
  enquiry('yercaud-2-days-trip', 'Yercaud Tour', ['south-india'], ['Yercaud'], { advertised: 2 }),
];

// Second live URLs for the same offer; served with a canonical, no redirect is mapped.
export const aliases: Record<string, string> = {
  'delhi-agra-jaipur-tour-package': 'delhi-agra-jaipur-tour-package.html',
  'delhi-1-day-tour-package': '1-day-delhi-tour-package',
};

// Cloudflare Pages serves `foo.html` at /foo and redirects the long form there, so links use the short one.
export const tourUrl = (t: Pick<Tour, 'slug'>) => (t.slug.endsWith('.html') ? `/${t.slug.slice(0, -5)}` : `/${t.slug}/`);
export const bySlug = (slug: string) => tours.find((t) => t.slug === slug)!;
export const duration = (t: Tour) =>
  t.days ? `${t.days} day${t.days > 1 ? 's' : ''}` : t.advertised ? `${t.advertised} day${t.advertised > 1 ? 's' : ''} advertised` : t.flexible ? 'Flexible duration' : '';
export const actionLabel = (t: Tour) => (t.itinerary ? 'View itinerary' : 'Enquire about this tour');

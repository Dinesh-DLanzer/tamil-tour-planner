// Descriptions are drafted editorial copy (needs client approval). Photos are Wikimedia Commons, credited per photo-credits.json.
import credits from './photo-credits.json';
import type { Tour } from './packages';

const photos = import.meta.glob<{ default: ImageMetadata }>('../assets/places/*.jpg', { eager: true });

const text = {
  delhi: ['Delhi', 'India Gate', 'India’s capital pairs the wide avenues of New Delhi with the lanes and bazaars of the old city. Common stops include India Gate, Qutub Minar, Humayun’s Tomb and the Red Fort.'],
  agra: ['Agra', 'The Taj Mahal', 'Home of the Taj Mahal, the white marble tomb built by Shah Jahan, and the red sandstone Agra Fort. The Taj Mahal is closed on Fridays, so plan your dates around it.'],
  jaipur: ['Jaipur', 'Hawa Mahal', 'The Pink City of Rajasthan, known for the Hawa Mahal, the hilltop Amber Fort, the City Palace and the Jantar Mantar observatory, with busy markets for textiles and crafts.'],
  munnar: ['Munnar', 'Munnar town below forested hills', 'A hill station in Kerala’s Western Ghats, surrounded by tea estates. Expect cool air, winding roads, misty mornings and viewpoints over the plantations.'],
  alleppey: ['Alleppey', 'A houseboat on the Alleppey backwaters', 'Alappuzha is the gateway to Kerala’s backwaters: canals, lagoons and paddy fields seen from a houseboat or a smaller boat.'],
  kochi: ['Kochi (Cochin)', 'Chinese fishing nets at Kochi', 'A historic port city. Fort Kochi is known for its Chinese fishing nets, old churches, the Mattancherry area and a walkable mix of colonial-era streets.'],
  manali: ['Manali', 'Manali town under snowy slopes', 'A mountain town on the Beas river with pine forests and snow peaks. Visitors often see Hadimba Devi Temple, Old Manali, Vashisht and Solang Valley.'],
  shimla: ['Shimla', 'Hillside houses of Shimla', 'The capital of Himachal Pradesh and a former summer capital under British rule, known for the Mall Road, the Ridge and its hillside architecture.'],
  kullu: ['Kullu', 'The Beas valley near Kullu and Manali', 'A broad valley along the Beas river, with orchards, temples and mountain scenery on the road towards Manali.'],
  kasol: ['Kasol', 'The Parvati valley at Kasol', 'A small village in the Parvati valley, popular for riverside walks, forest trails and views of the surrounding peaks.'],
  srinagar: ['Srinagar', 'Boats on Dal Lake', 'Kashmir’s summer capital, set around Dal Lake with its shikara rides and houseboats, and the terraced Mughal gardens.'],
  gulmarg: ['Gulmarg', 'A temple in the Gulmarg meadow', 'A high meadow resort known for its gondola cable car, snow in winter and open green slopes in summer.'],
  pahalgam: ['Pahalgam', 'The Lidder river at Pahalgam', 'A valley town on the Lidder river, with pine forests and access to Betaab Valley and Aru.'],
  sonmarg: ['Sonmarg', 'Snow-streaked mountains at Sonmarg', 'A mountain valley on the road to Ladakh, known for glaciers, meadows and the Sindh river. Access depends on the season.'],
  sigiriya: ['Sigiriya', 'Sigiriya rock fortress', 'A fifth-century rock fortress rising above the plains, reached through water gardens and a climb past old frescoes.'],
  kandy: ['Kandy', 'Kandy Lake', 'Sri Lanka’s hill capital, set around a lake and home to the Temple of the Sacred Tooth Relic.'],
  'nuwara-eliya': ['Nuwara Eliya', 'Nuwara Eliya from above', 'The centre of Sri Lanka’s tea country, with cool weather, tea estates and colonial-era buildings.'],
  ella: ['Ella', 'The Nine Arch Bridge near Ella', 'A hill village known for the Nine Arch Bridge, scenic train journeys and short hikes such as Little Adam’s Peak.'],
  ooty: ['Ooty', 'Boats on Ooty Lake', 'The Nilgiri hill station of Tamil Nadu, known for its lake, botanical gardens, tea estates and the mountain railway.'],
  kodaikanal: ['Kodaikanal', 'Boating on Kodaikanal Lake in mist', 'A hill town in the Palani hills around a star-shaped lake, with forest walks, viewpoints and cool, misty weather.'],
  mysore: ['Mysore', 'Brindavan Gardens near Mysore', 'A former royal capital known for Mysore Palace, Chamundi Hill, silk and sandalwood, and the Brindavan Gardens nearby.'],
  yercaud: ['Yercaud', 'Yercaud Lake', 'A quiet hill station in the Shevaroy hills near Salem, with a lake, coffee estates and viewpoints.'],
} as const;

type Id = keyof typeof text;
const byStop: Record<string, Id> = { ...Object.fromEntries(Object.keys(text).map((id) => [text[id as Id][0], id as Id])), Kochi: 'kochi' };
// Routes that name a whole region rather than its stops.
const bySlug: Record<string, Id[]> = {
  'sri-lanka-tour-package-from-chennai': ['sigiriya', 'kandy', 'nuwara-eliya', 'ella'],
  'north-india-tour-package-from-chennai.html': ['delhi', 'agra', 'jaipur', 'manali', 'shimla', 'srinagar'],
};

// List photos for tours that would otherwise all show the same landmark side by side.
export const covers: Record<string, [keyof typeof credits, string]> = {
  'delhi-agra-tour-package': ['delhi', 'India Gate'],
  'delhi-agra-tour-package-from-chennai': ['red-fort', 'Red Fort'],
  '2-days-delhi-agra-tour-package-from-chennai.html': ['lotus', 'Lotus Temple'],
  '3-days-delhi-agra-tour-package-from-chennai.html': ['humayun', 'Humayun’s Tomb'],
  '4-days-delhi-agra-tour-package-from-chennai.html': ['delhi', 'India Gate'],
  'delhi-tour-package-from-chennai.html': ['red-fort', 'Red Fort'],
  'north-india-tour-package-from-chennai.html': ['amber', 'Amber Fort'],
  'delhi-tour-package': ['lotus', 'Lotus Temple'],
  '1-day-delhi-tour-package': ['humayun', 'Humayun’s Tomb'],
  'delhi-jaipur-tour-package': ['jaipur', 'Hawa Mahal'],
  'jaipur-2-days-package': ['amber', 'Amber Fort'],
};

export const coverFor = (tour: Tour) => {
  const own = covers[tour.slug];
  const id = own?.[0] ?? placesFor(tour)[0].id;
  return { photo: photos[`../assets/places/${id}.jpg`].default, credit: credits[id], name: own?.[1] ?? placesFor(tour)[0].name };
};

export const placesFor = (tour: Tour) =>
  (bySlug[tour.slug] ?? [...new Set(tour.route.flatMap((s) => byStop[s] ?? []))]).map((id) => ({
    id,
    name: text[id][0],
    alt: text[id][1],
    description: text[id][2],
    photo: photos[`../assets/places/${id}.jpg`].default,
    credit: credits[id],
  }));

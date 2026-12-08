import type { Region } from './packages';
import artGT from '../../ttp-homepage-hd/art/golden-triangle.png';
import artHP from '../../ttp-homepage-hd/art/himachal.png';
import artKA from '../../ttp-homepage-hd/art/kashmir.png';
import artKL from '../../ttp-homepage-hd/art/kerala.png';
import artSL from '../../ttp-homepage-hd/art/sri-lanka.png';
import gt from '../../ttp-homepage-hd/photos/golden-triangle.png';
import hp from '../../ttp-homepage-hd/photos/himachal.png';
import ka from '../../ttp-homepage-hd/photos/kashmir.png';
import kl from '../../ttp-homepage-hd/photos/kerala-hero.png';
import sl from '../../ttp-homepage-hd/photos/sri-lanka.png';

export const listUrl = (id: Region) => `/tour-packages/${id}/`;

export type Destination = {
  id: Region; name: string; short: string; summary: string; intro: string; alt: string; focus: string;
  art: ImageMetadata; photo: ImageMetadata; featured: string[];
};

export const destinations: Destination[] = [
  { id: 'golden-triangle', name: 'Delhi, Agra & Jaipur', short: 'Golden Triangle', summary: 'Mughal monuments, forts and bazaars across the Golden Triangle.',
    intro: 'Private tours of Delhi, Agra and Jaipur, including departures planned from Chennai.', alt: 'The Taj Mahal in Agra', focus: '50% 9%',
    art: artGT, photo: gt, featured: ['delhi-agra-jaipur-tour-package.html', '1-day-agra-tour-package'] },
  { id: 'himachal', name: 'Himachal', short: 'Himachal', summary: 'Snow peaks, pine valleys and hill towns around Shimla and Manali.',
    intro: 'Private tours of Shimla, Kullu, Manali and Kasol.', alt: 'A Himachal mountain valley', focus: '50% 16%',
    art: artHP, photo: hp, featured: ['manali-tour-package-from-chennai.html', 'shimla-kullu-manali-tour-package'] },
  { id: 'kashmir', name: 'Kashmir', short: 'Kashmir', summary: 'Dal Lake shikaras, meadows and mountain roads.',
    intro: 'Srinagar, Gulmarg, Pahalgam and Sonmarg by private vehicle.', alt: 'A lake and mountains in Kashmir', focus: '50% 40%',
    art: artKA, photo: ka, featured: ['kashmir-tour-package', 'kashmir-tour-package-from-chennai'] },
  { id: 'kerala', name: 'Kerala', short: 'Kerala', summary: 'Serene backwaters, lush hills, spice plantations and timeless coastal charm.',
    intro: 'Handpicked Kerala tour packages with scenic hills, backwaters and heritage towns.', alt: 'Wooden houseboat on a palm-lined Kerala backwater', focus: '58% 40%',
    art: artKL, photo: kl, featured: ['munnar-3-days-trip', 'munnar-alleppey-cochin-5-days-trip'] },
  { id: 'sri-lanka', name: 'Sri Lanka', short: 'Sri Lanka', summary: 'Rock fortresses, tea country and southern beaches.',
    intro: 'Private Sri Lanka tours planned from Chennai.', alt: 'A Sri Lankan landscape', focus: '50% 18%',
    art: artSL, photo: sl, featured: ['sri-lanka-tour-package-from-chennai'] },
];

// Wider catalogue: published as a collection but not one of the five index rows.
export const southIndia = { id: 'south-india' as Region, name: 'South India', intro: 'Hill stations and Kerala trips: Ooty, Kodaikanal, Yercaud, Mysore, Munnar and more.' };

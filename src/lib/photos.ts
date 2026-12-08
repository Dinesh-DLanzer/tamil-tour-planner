import type { Tour } from '../data/packages';
import { destinations } from '../data/destinations';
import { coverFor, covers } from '../data/places';
import munnar from '../../ttp-homepage-hd/photos/munnar-tea-estate.png';
import alleppey from '../../ttp-homepage-hd/photos/alleppey-backwaters.png';

// Only show a photo of a place the route actually visits.
export const photoFor = (t: Tour): { src: ImageMetadata; focus: string; credit?: ReturnType<typeof coverFor>['credit']; name?: string } => {
  if (t.slug === 'munnar-3-days-trip') return { src: munnar, focus: '50% 50%' };
  if (t.slug === 'munnar-alleppey-cochin-5-days-trip') return { src: alleppey, focus: '50% 60%' };
  const d = destinations.find((d) => d.id === t.regions[0]);
  // The golden-triangle photo is the Taj Mahal, so routes without Agra use their first place instead.
  if (d && !covers[t.slug] && (d.id !== 'golden-triangle' || t.route.includes('Agra'))) return { src: d.photo, focus: d.focus };
  const { photo, credit, name } = coverFor(t);
  return { src: photo, focus: '50% 50%', credit, name };
};

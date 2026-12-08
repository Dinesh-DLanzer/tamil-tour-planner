import type { APIRoute } from 'astro';
import { tours, tourUrl } from '../data/packages';
import { destinations, southIndia, listUrl } from '../data/destinations';

const paths = ['/', '/about/', '/contact/', '/private-cabs-drivers/', '/tours-from-chennai/', '/tour-packages/', '/privacy/', '/terms/',
  ...[...destinations, southIndia].map((d) => listUrl(d.id)), ...tours.map(tourUrl)];

export const GET: APIRoute = ({ site }) => new Response(
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `<url><loc>${new URL(p, site).href}</loc></url>`).join('\n')}\n</urlset>\n`,
  { headers: { 'Content-Type': 'application/xml' } });

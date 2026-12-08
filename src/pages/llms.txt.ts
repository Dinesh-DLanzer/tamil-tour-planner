import type { APIRoute } from 'astro';
import { tours, tourUrl } from '../data/packages';
import { phone, email } from '../data/site';

export const GET: APIRoute = ({ site }) => new Response([
  '# Tamil Tour Planner', '',
  '> Private tours in India and Sri Lanka, with offices in New Delhi and Chennai.', '',
  `Contact: ${phone} (phone and WhatsApp), ${email}`, '',
  '## Tours', '',
  ...tours.map((t) => `- [${t.title}](${new URL(tourUrl(t), site).href}): ${t.summary}`), '',
].join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });

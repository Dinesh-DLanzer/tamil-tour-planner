import { defineConfig } from 'astro/config';

// 'preserve' keeps the legacy `.html` slugs as real files.
export default defineConfig({
  site: 'https://tamiltourplanner.in',
  // The stylesheet is small; inlining it removes the request that delays first paint.
  build: { format: 'preserve', inlineStylesheets: 'always' },
  image: { service: { entrypoint: 'astro/assets/services/sharp', config: { webp: { quality: 62, effort: 6 } } } },
  // Only the redirects the design system names as mapped.
  redirects: {
    '/1-day-delhi-agra-tour-package-from-chennai': '/1-day-agra-tour-package/',
    '/delhi-agra-jaipur-tour-package-from-chennai': '/north-india-tour-package-from-chennai',
  },
  vite: { server: { fs: { allow: ['.'] } } },
});

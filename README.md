# Tamil Tour Planner website

Astro 7, static output, TypeScript. Node 22.12+.

```sh
npm install
npm run dev        # http://localhost:4321
npm run build      # dist/
npm run preview    # serve dist/
npm run check      # type check
npm test           # link check + browser tests (needs preview running and Google Chrome)
node tests/shots.mjs   # stitched captures at 1440 / 768 / 390 / 320
```

## Routes
- `/about/`
- Each tour has its own page at its original address (`/<slug>/`, or `/<slug>` for the old `.html` ones); `/tour-packages/?tour=<slug>` links forward there
- `/` (`?destination=<id>` preselects, then the address returns to `/`); `/destinations/` redirects to `/`
- `/tour-packages/{golden-triangle,himachal,kashmir,kerala,sri-lanka,south-india}/` (destination banner; old `/destinations/<id>/` addresses redirect here). Empty filters are left out of the address
- `/tour-packages/` (`q`, `destination`, `from`, `to`, `origin`, `page`). Dates hide only tours known to be longer than the trip; there are no departure schedules
- `/privacy/`, `/terms/` (drafted copy)
- `/tours-from-chennai/`, `/private-cabs-drivers/`, `/contact/` (`?tour=<slug>`, `#custom`)
- 29 tours; two alias slugs serve the same page with a canonical. `/sitemap.xml`, `/llms.txt` and `/robots.txt` are published
- Redirects: `public/_redirects` (301, Netlify-style hosts; port it for other hosts) and Astro meta-refresh fallbacks

Content lives in `src/data/`. Assets are imported from `ttp-homepage-hd/` (originals untouched, WebP generated at build).

## Deploy (Cloudflare Workers, Git connected)
Build command `npm run build`, deploy command `npx wrangler deploy` (settings in `wrangler.jsonc`). Node version comes from `.node-version`.

## Credits
Place photos are from Wikimedia Commons, credited per photo in `src/data/photo-credits.json` and on each tour page. Brand artwork belongs to Tamil Tour Planner and is not licensed for reuse.

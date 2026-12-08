// Needs `npm run preview` running (BASE overrides the URL).
import { chromium, devices } from 'playwright';
import assert from 'node:assert/strict';
const base = process.env.BASE ?? 'http://localhost:4321';
const browser = await chromium.launch({ channel: 'chrome' });
const errors = [];
const open = async (opts, path = '/') => {
  const page = await (await browser.newContext({ reducedMotion: 'reduce', ...opts })).newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(base + path, { waitUntil: 'networkidle' });
  return page;
};
const ok = (name) => console.log('✓', name);
const state = (page) => page.evaluate(() => ({
  pressed: [...document.querySelectorAll('.row[aria-pressed=true]')].map((r) => r.dataset.id),
  preview: [...document.querySelectorAll('[data-preview]:not([hidden])')].map((p) => p.dataset.preview),
  tours: [...document.querySelectorAll('[data-tours]:not([hidden])')].map((p) => p.dataset.tours),
  query: history.state?.destination ?? null, search: location.search,
}));
const ids = ['golden-triangle', 'himachal', 'kashmir', 'kerala', 'sri-lanka'];
const all = (id) => ({ pressed: [id], preview: [id], tours: [id], query: id, search: '' });

let page = await open({ viewport: { width: 1440, height: 810 } });
assert.deepEqual(await state(page), { ...all('kerala'), query: null, search: '' });
for (const id of ids) {
  await page.evaluate(() => scrollTo(0, 0));
  const art = await page.locator(`.row-${id} .row-art`).getAttribute('src');
  await page.click(`.row-${id}`);
  assert.deepEqual(await state(page), all(id));
  assert.equal(await page.locator(`.row-${id} .row-art`).getAttribute('src'), art);
  assert.equal(await page.evaluate(() => scrollY), 0);
  const img = page.locator(`[data-preview=${id}] img`);
  await img.evaluate((i) => i.decode());
  assert.match(await img.getAttribute('src'), new RegExp(id === 'kerala' ? 'kerala-hero' : id));
  assert.equal(await page.locator(`.row-${id}`).evaluate((r) => getComputedStyle(r, '::before').backgroundColor), 'rgb(239, 96, 35)');
  assert.equal(await page.locator(`[data-preview=${id}] a`).getAttribute('href'), `/tour-packages/${id}/`);
  await page.screenshot({ path: `docs/screenshots/select-${id}.png` });
}
ok('mouse: all five destinations update preview, tours, URL, engraving unchanged, no scroll');

await page.focus('.row-himachal');
await page.keyboard.press('Enter');
assert.deepEqual(await state(page), all('himachal'));
await page.keyboard.press('Tab');
await page.keyboard.press('Space');
assert.deepEqual(await state(page), all('kashmir'));
assert.equal(await page.evaluate(() => document.activeElement.dataset.id), 'kashmir');
ok('keyboard: Enter and Space select, focus stays on the row');

await page.reload();
assert.deepEqual(await state(page), all('kashmir'));
await page.goto(base + '/?destination=nowhere');
assert.deepEqual((await state(page)).pressed, ['kerala']);
await page.goto(base + '/?destination=sri-lanka');
await page.click('[data-preview=sri-lanka] a');
await page.goBack();
assert.deepEqual(await state(page), all('sri-lanka'));
assert.equal(new URL(page.url()).search, '');
ok('URL stays /, selection restore, invalid value fallback, back navigation');

await page.goto(base + '/');
await page.click('.search-open');
assert.equal(await page.evaluate(() => document.activeElement.name), 'q');
assert.equal(await page.locator('dialog .filters [name]').count(), 5);
await page.keyboard.type('munnar');
assert.equal(await page.locator('.results a').count(), 2);
await page.fill('dialog [name=q]', 'zzzz');
assert.match(await page.locator('dialog [role=status]').textContent(), /No tours match/);
await page.keyboard.press('Escape');
await page.keyboard.press('Escape');
assert.equal(await page.locator('dialog[open]').count(), 0);
await page.click('.search-open');
await page.fill('dialog [name=q]', 'kashmir');
await page.keyboard.press('Enter');
await page.waitForURL(/tour-packages\/?\?q=kashmir/);
assert.ok(await page.locator('.tour:visible').count() >= 2);
const day = (n) => new Date(Date.now() + n * 864e5).toLocaleDateString('en-CA');
const count = async (query) => {
  await page.goto(`${base}/tour-packages/?${query}`);
  return page.locator('.count [role=status]').textContent();
};
const chennai = await count('origin=chennai');
assert.notEqual(await count(`origin=chennai&from=${day(5)}&to=${day(6)}`), chennai); // 2-day trip hides 3 and 4 day tours
assert.equal(await count(`origin=chennai&from=${day(5)}&to=${day(30)}`), chennai);
await count(`from=${day(9)}&to=${day(5)}`);
assert.match(await page.locator('main .error').textContent(), /before the start/);
await count(`from=${day(-3)}&to=${day(5)}`);
assert.match(await page.locator('main .error').first().textContent(), /past/);
await page.goto(base + '/tour-packages/');
await page.fill('main [name=from]', day(5));
await page.click('main .filters button');
assert.match(await page.locator('main .error').textContent(), /Add an end date/);
assert.ok(!page.url().includes('from='));
await page.goto(base + '/tour-packages/?from=bogus');
assert.equal(await page.locator('.tour:visible').count(), 12);
await page.click('.pager a[data-page="1"]');
await page.waitForURL(/page=2/); // a real host answers slower than localhost
assert.match(await page.locator('.pager span').textContent(), /Page 2/);
ok('search dialog, submit to catalogue, filters, date range validation, paging');

await page.goto(base + '/contact/?tour=munnar-3-days-trip');
await page.evaluate(() => { window.opened = []; window.open = (u) => window.opened.push(u); });
await page.getByRole('button', { name: 'Submit enquiry' }).click();
assert.equal(await page.locator('.error-summary a').count(), 3);
assert.equal(await page.evaluate(() => window.opened.length), 0);
await page.fill('[name=name]', 'Test Traveller');
await page.fill('[name=phone]', 'abc');
await page.fill('[name=brief]', 'Four of us want to see Munnar.');
await page.fill('.enquiry-form [name=from]', day(10));
await page.fill('.enquiry-form [name=to]', day(8));
await page.fill('[name=group]', '0');
await page.getByRole('button', { name: 'Submit enquiry' }).click();
assert.equal(await page.locator('.error-summary a').count(), 3);
await page.fill('[name=phone]', '+91 98765 43210');
await page.fill('.enquiry-form [name=to]', day(13));
await page.fill('[name=group]', '4');
await page.getByRole('button', { name: 'Submit enquiry' }).click();
assert.ok(await page.locator('.error-summary').isHidden());
const sent = decodeURIComponent((await page.evaluate(() => window.opened))[0]);
for (const part of ['wa.me/918122421365', 'Munnar 3 Days Trip', 'Test Traveller', '+91 98765 43210', `${day(10)} to ${day(13)}`, 'People Count: 4']) assert.ok(sent.includes(part), part);
await page.check('[name=flexible]');
for (const n of ['from', 'to']) assert.deepEqual(await page.locator(`.enquiry-form [name=${n}]`).evaluate((i) => [i.disabled, getComputedStyle(i).cursor]), [true, 'not-allowed']);
await page.fill('[name=email]', 'a@example.com');
await page.getByRole('button', { name: 'Submit enquiry' }).click();
const second = decodeURIComponent((await page.evaluate(() => window.opened))[1]);
assert.ok(second.includes('Travel dates: Flexible') && second.includes('a@example.com') && second.includes('98765'));
assert.match(await page.locator('.sent a').last().getAttribute('href'), /^mailto:booking@/);
await page.fill('[name=phone]', '');
await page.fill('[name=email]', '');
await page.getByRole('button', { name: 'Submit enquiry' }).click();
assert.match(await page.locator('.error-summary').textContent(), /phone number or an email/);
assert.ok(!page.url().includes('Traveller'));
await page.screenshot({ path: 'docs/screenshots/contact-form.png', fullPage: true });
await page.fill('[name=phone]', '+91 98765 43210');
const opened = () => page.evaluate(() => window.opened.length);
const before = await opened();
await page.getByRole('button', { name: 'Send by email only' }).click();
assert.equal(await opened(), before);
assert.deepEqual(await page.locator('.sent a').allTextContents(), ['open email']);
await page.getByRole('button', { name: 'Send on WhatsApp only' }).click();
assert.equal(await opened(), before + 1);
assert.deepEqual(await page.locator('.sent a').allTextContents(), ['open WhatsApp']);
const options = (s) => page.locator(s).evaluate((el) => [...el.options].slice(1).map((o) => o.text));
assert.deepEqual(await options('.enquiry-form [name=pickup]'), ['Chennai', 'Delhi']);
assert.deepEqual(await options('dialog [name=origin]'), ['Chennai', 'Delhi']);
ok('enquiry form: validation, error summary, composed message, nothing in the page URL');

await page.goto(base + '/');
const faq = page.locator('.faq button').first();
assert.equal(await faq.getAttribute('aria-expanded'), 'false');
await faq.focus();
await page.keyboard.press('Enter');
assert.equal(await faq.getAttribute('aria-expanded'), 'true');
assert.ok(await page.locator('#faq-0').isVisible());
await page.keyboard.press('Space');
assert.ok(await page.locator('#faq-0').isHidden());
// Measured with the section at the top of the screen, before the sticky heading starts to travel.
const faqTop = () => page.locator('#faq-title').evaluate((h) => (h.closest('section').scrollIntoView(), h.getBoundingClientRect().top - h.parentElement.getBoundingClientRect().top));
const closedTop = await faqTop();
for (const b of await page.locator('.faq button').all()) if ((await b.getAttribute('aria-expanded')) === 'false') await b.click();
assert.equal(await faqTop(), closedTop, 'FAQ title moved when answers opened');
await page.evaluate(() => scrollBy(0, 400));
const stuck = await page.locator('#faq-title').evaluate((h) => h.getBoundingClientRect().top - document.querySelector('.masthead').getBoundingClientRect().bottom);
assert.ok(stuck >= 0 && stuck < 60, `FAQ title not stuck under the header: ${stuck}`);
ok('FAQ keyboard toggle');

const wa = await page.locator('.enquiry .btn').getAttribute('href');
assert.match(wa, /^https:\/\/wa\.me\/918122421365\?text=/);
assert.match(decodeURIComponent(wa), /Travel dates:[\s\S]*People Count:[\s\S]*Departure city:/);
await page.goto(base + '/2-days-delhi-agra-tour-package-from-chennai.html');
assert.equal(await page.locator('h3').filter({ hasText: /Day \d/ }).count(), 2);
assert.match(decodeURIComponent(await page.locator('.actions a[href*="wa.me"]').getAttribute('href')), /2 days/);
await page.goto(base + '/contact/?tour=<script>');
assert.ok(await page.locator('#tour-context').isHidden());
ok('itinerary page and WhatsApp messages; unknown ?tour ignored');

for (const url of ['/', '/about/', '/destinations/', '/tour-packages/south-india/', '/tour-packages/', '/tours-from-chennai/', '/private-cabs-drivers/', '/contact/', '/yercaud-2-days-trip/', '/manali-tour-package-from-chennai.html']) {
  for (const width of [320, 390]) {
    const p = await open({ viewport: { width, height: 800 } }, url);
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, `${url} overflows at ${width}`);
    await p.context().close();
  }
}
ok('no horizontal overflow at 320 and 390');

page = await open({ ...devices['iPhone 13'], defaultBrowserType: undefined });
await page.locator('.menu-btn').tap();
assert.equal(await page.locator('.menu-btn').getAttribute('aria-expanded'), 'true');
await page.keyboard.press('Escape');
assert.equal(await page.locator('.menu-btn').getAttribute('aria-expanded'), 'false');
await page.locator('.row-himachal').tap();
await page.locator('.row-kerala').tap();
assert.deepEqual(await state(page), all('kerala'));
for (const id of ['kashmir', 'golden-triangle', 'sri-lanka', 'kerala']) {
  const row = page.locator(`.row-${id}`);
  await row.scrollIntoViewIfNeeded();
  const before = (await row.boundingBox()).y;
  await row.tap();
  assert.ok(await row.evaluate((r) => r.nextElementSibling?.id === 'preview'), `${id}: preview is not under its row`);
  assert.ok(Math.abs((await row.boundingBox()).y - before) < 2, `${id}: tapped row jumped`);
}
await page.setViewportSize({ width: 768, height: 900 });
await page.waitForFunction(() => !document.querySelector('.rows #preview'), null, { timeout: 3000 });
await page.setViewportSize(devices['iPhone 13'].viewport);
await page.waitForFunction(() => document.querySelector('.row-kerala + #preview'), null, { timeout: 3000 });
ok('phone: preview sits under the selected row, row stays put, returns beside the list on wider screens');
await page.screenshot({ path: 'docs/screenshots/flow-1-home-390.png' });
await page.locator('[data-preview=kerala] a').tap();
await page.waitForURL(/tour-packages\/kerala/);
await page.screenshot({ path: 'docs/screenshots/flow-2-collection-390.png' });
await page.getByRole('link', { name: 'Munnar 3 Days Trip', exact: true }).tap();
await page.waitForURL(/\/munnar-3-days-trip\//);
await page.screenshot({ path: 'docs/screenshots/flow-3-detail-390.png' });
await page.getByRole('link', { name: 'Send enquiry' }).tap();
const popup = page.locator('.enquiry-dialog');
assert.equal(await popup.locator('[name=destination]').inputValue(), 'kerala');
await popup.locator('[name=from]').fill(day(20));
assert.equal(await popup.locator('[name=to]').inputValue(), day(22));
assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).overflowY), 'hidden');
await popup.locator('[name=name]').fill('Draft Person');
await popup.locator('[name=pickup]').selectOption('Delhi');
await popup.locator('[name=flexible]').check();
await page.reload();
await page.getByRole('link', { name: 'Send enquiry' }).tap();
assert.equal(await popup.locator('[name=name]').inputValue(), 'Draft Person');
assert.ok(await popup.locator('[name=from]').isDisabled());
await page.goto(base + '/contact/?tour=munnar-3-days-trip');
assert.equal(await page.locator('.enquiry-form [name=pickup]').inputValue(), 'Delhi');
await page.fill('[name=phone]', '+91 98765 43210');
await page.fill('[name=brief]', 'Draft is cleared once submitted.');
await page.evaluate(() => { window.open = () => {}; });
await page.getByRole('button', { name: 'Send on WhatsApp only' }).click();
await page.reload();
assert.equal(await page.locator('.enquiry-form [name=name]').inputValue(), '');
assert.equal(await page.locator('#tour-context strong').textContent(), 'Munnar 3 Days Trip');
assert.match(decodeURIComponent(await page.locator('#wa').getAttribute('href')), /Munnar 3 Days Trip/);
await page.screenshot({ path: 'docs/screenshots/flow-4-enquiry-390.png' });
ok('touch: menu, selection, home → collection → detail → enquiry');

for (const [width, height] of [[1024, 700], [1440, 810], [1920, 990], [2560, 1300], [2560, 1000], [3840, 2000]]) {
  const p = await open({ viewport: { width, height } });
  for (const id of ids) {
    await p.click(`.row-${id}`);
    const bad = await p.evaluate(() => {
      const clip = document.querySelector('[data-preview]:not([hidden])').getBoundingClientRect();
      const seam = clip.height * (parseFloat(getComputedStyle(document.querySelector('.hero')).minHeight) * 0.237) / clip.height;
      const seamAt = (y) => clip.left + seam * (1 - (y - clip.top) / clip.height);
      const row = document.querySelector('.row[aria-pressed=true]');
      return ['.row-name', '.row-arrow', '.row-art'].filter((s) => {
        const el = row.querySelector(s);
        if (!el.offsetParent) return false;
        const r = el.getBoundingClientRect();
        return r.right - parseFloat(getComputedStyle(el).paddingRight) > seamAt(r.top + r.height / 2) + 1;
      });
    });
    assert.deepEqual(bad, [], `${id} hidden under the photo at ${width}x${height}`);
  }
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
  if (width > 1440) {
    await p.click('.row-kerala');
    await p.locator('[data-preview=kerala] img').evaluate((i) => i.decode());
    await p.screenshot({ path: `docs/screenshots/hero-${width}x${height}.png` });
  }
  await p.context().close();
}
ok('large screens: selected row stays clear of the diagonal photo');

page = await open({ viewport: { width: 1440, height: 810 }, reducedMotion: 'no-preference' });
const angles = await page.evaluate(() => {
  const { a, c } = new DOMMatrix(getComputedStyle(document.querySelector('.row'), '::before').transform);
  const seam = parseFloat(getComputedStyle(document.querySelector('.hero')).minHeight) * 0.237;
  return [-c / a, seam / document.querySelector('.previews').getBoundingClientRect().height];
});
assert.ok(Math.abs(angles[0] - angles[1]) < 0.005, `row slant ${angles[0]} differs from seam ${angles[1]}`);
await page.click('.row-himachal');
await page.waitForTimeout(150);
assert.equal(await page.locator('[data-preview]').evaluateAll((els) => els.filter((e) => getComputedStyle(e).display !== 'none').length), 2);
await page.waitForTimeout(900);
assert.equal(await page.locator('[data-preview]').evaluateAll((els) => els.filter((e) => getComputedStyle(e).display !== 'none').length), 1);
const total = await page.evaluate(() => document.documentElement.scrollHeight);
for (let y = 0; y <= total; y += 400) { await page.evaluate((v) => scrollTo(0, v), y); await page.waitForTimeout(60); }
await page.waitForTimeout(900);
assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('.reveal')].filter((e) => e.offsetParent && getComputedStyle(e).opacity !== '1').map((e) => e.className)), []);
ok('row slant matches seam, crossfade runs, every block reveals on scroll');

const { readFileSync } = await import('node:fs');
const slugs = [...readFileSync('src/data/packages.ts', 'utf8').matchAll(/(?:slug: |enquiry\()'([^']+)'/g)].map((m) => m[1]);
assert.ok(slugs.length >= 29);
const detail = (slug) => readFileSync(`dist/${slug}${slug.endsWith('.html') ? '' : '/index.html'}`, 'utf8');
for (const slug of slugs) {
  const html = detail(slug);
  assert.match(html, /class="places"[^>]*>\s*<li/, `${slug} has no places`);
  assert.match(html, /Photos from Wikimedia Commons/);
  assert.equal([...html.matchAll(/commons\.wikimedia\.org\/wiki\/File:/g)].length >= 1, true, `${slug} is missing photo credits`);
}
page = await open({ viewport: { width: 390, height: 800 } }, '/delhi-agra-jaipur-tour-package.html');
assert.deepEqual(await page.locator('.places h3').allTextContents(), ['Delhi', 'Agra', 'Jaipur']);
for (const img of await page.locator('.places img').all()) {
  await img.scrollIntoViewIfNeeded();
  await img.evaluate((i) => i.decode());
}
assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
ok('every tour page has credited places with descriptions');

for (const [width, height] of [[1440, 810], [390, 700], [667, 375]]) {
  const p = await open({ viewport: { width, height } }, '/delhi-agra-jaipur-tour-package.html');
  await p.evaluate(() => scrollTo(0, 1200));
  assert.equal(Math.round((await p.locator('.masthead').boundingBox()).y), 0, `header not stuck at ${width}`);
  if (width < 1024) {
    await p.click('.menu-btn');
    await p.locator('.masthead nav a').last().scrollIntoViewIfNeeded();
    const last = await p.locator('.masthead nav a').last().boundingBox();
    assert.ok(last.y + last.height <= height, `last menu link unreachable at ${width}x${height}`);
  }
  await p.context().close();
}
ok('header stays on screen; phone menu fits or scrolls');

for (let n = 1; n <= 3; n++) {
  const p = await open({ viewport: { width: 1440, height: 810 } }, `/tour-packages/?page=${n}`);
  for (const row of await p.locator('.tour:visible').all()) {
    const img = row.locator('.tour-media img');
    await img.scrollIntoViewIfNeeded();
    assert.ok(await img.evaluate(async (i) => (await i.decode(), i.naturalWidth > 0)), `no image: ${await row.locator('.tour-title').textContent()}`);
  }
  await p.context().close();
}
const north = detail('north-india-tour-package-from-chennai.html');
assert.match(north, /Amber Fort: <a href="https:\/\/commons/);
for (const sel of ['.tour-title a', '.tour-media a']) {
  await page.goto(base + '/tour-packages/');
  await page.locator(`.tour ${sel.split(' ')[0]} ${sel.split(' ')[1]}`).first().click();
  await page.waitForURL(/\/munnar-3-days-trip\//);
}
await page.goto(base + '/tour-packages/?tour=kashmir-tour-package-from-chennai');
await page.waitForURL(/\/kashmir-tour-package-from-chennai\/$/);
assert.equal(await page.locator('main h1:visible').textContent(), 'Kashmir Tour from Chennai');
assert.equal(await page.locator('main .filters').count(), 0);
await page.goto(base + '/tour-packages/?destination=kerala');
assert.equal(await page.locator('.tour:visible .tour-media img:visible').count(), 2, 'filtered tours lost their photos');
await page.goto(base + '/tour-packages/');
await page.evaluate(() => localStorage.clear());
await page.goto(`${base}/tour-packages/?destination=kerala&from=${day(5)}&to=${day(7)}&origin=chennai`);
await page.goto(base + '/munnar-3-days-trip/');
await page.click('#enquire');
const filled = await page.locator('.enquiry-dialog').evaluate((d) => ['from', 'to', 'pickup'].map((n) => d.querySelector(`[name=${n}]`).value));
assert.deepEqual(filled, [day(5), day(7), 'Chennai']);
await page.evaluate(() => localStorage.clear());
await page.setViewportSize({ width: 1342, height: 900 }); // the filter bar is desktop and tablet only
await page.goto(`${base}/tour-packages/?q=&destination=kerala&from=${day(5)}&to=${day(7)}&origin=`);
await page.waitForURL(`${base}/tour-packages/kerala/?from=${day(5)}&to=${day(7)}`);
assert.equal(await page.locator('main .filters [name=destination]').inputValue(), 'kerala');
await page.selectOption('main .filters [name=destination]', 'himachal');
await page.click('main .filters button');
await page.waitForURL(`${base}/tour-packages/himachal/?from=${day(5)}&to=${day(7)}`);
await page.selectOption('main .filters [name=destination]', '');
await page.fill('main .filters [name=from]', '');
await page.fill('main .filters [name=to]', '');
await page.click('main .filters button');
await page.waitForURL(`${base}/tour-packages/`);
await page.evaluate(() => localStorage.clear());
ok('searched dates and departure city fill the enquiry form');
const phonePage = await open({ viewport: { width: 390, height: 800 } }, '/tour-packages/');
assert.ok(await phonePage.locator('main .filters').isHidden());
await phonePage.click('.search-open');
assert.ok(await phonePage.locator('dialog .filters').isVisible());
await phonePage.context().close();
ok('phone: no filter bar on the page; header search still filters');
for (const [url, text] of [['/', 'plan a private tour'], ['/munnar-3-days-trip/', 'Munnar 3 Days Trip']]) {
  await page.goto(base + url);
  const fab = page.getByRole('link', { name: 'Chat with us on WhatsApp' });
  assert.ok(decodeURIComponent(await fab.getAttribute('href')).includes(text));
  assert.ok(await fab.isVisible());
}
ok('every tour in the catalogue has an image; hero photo is credited');

const small = await (await open({ viewport: { width: 390, height: 800 } })).evaluate(() =>
  [...document.querySelectorAll('a, button')].filter((e) => e.offsetParent && !e.closest('.skip-preview') && !e.matches('.skip, .skip-preview'))
    .map((e) => [e.textContent.trim() || e.getAttribute('aria-label'), Math.round(e.getBoundingClientRect().height)]).filter(([, h]) => h < 44));
assert.deepEqual(small, []);
ok('touch targets ≥44px');

const sitemap = readFileSync('dist/sitemap.xml', 'utf8').match(/(?<=<loc>)[^<]+/g);
assert.equal(sitemap.length, 43);
for (const loc of sitemap) {
  const path = new URL(loc).pathname;
  const html = readFileSync(`dist${path.endsWith('/') ? `${path}index.html` : `${path}.html`}`, 'utf8');
  assert.ok(html.includes(`<link rel="canonical" href="${loc}"`), `${path}: canonical`);
  assert.match(html, /property="og:image" content="https:/, `${path}: share image`);
  assert.ok(!html.includes('noindex'), `${path}: noindex`);
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)) JSON.parse(json);
}
const kashmir = readFileSync('dist/tour-packages/kashmir/index.html', 'utf8');
assert.ok(!kashmir.includes('/munnar-3-days-trip/"><img'), 'Kashmir list carries Kerala tours');
ok('sitemap pages: self canonical, share image, valid structured data');

assert.deepEqual(errors, []);
ok('no console errors');
await browser.close();

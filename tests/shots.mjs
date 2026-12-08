// Stitched full-page capture: warm lazy images by scrolling, then take settled viewport slices.
import { chromium } from 'playwright';
import sharp from 'sharp';
const base = process.env.BASE ?? 'http://localhost:4321';
const out = 'docs/screenshots';
const browser = await chromium.launch({ channel: 'chrome' });
for (const width of [1440, 768, 390, 320]) {
  const height = width === 1440 ? 810 : 900;
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.addStyleTag({ content: '.masthead { position: relative !important }' }); // else it repeats in every slice
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += height) { await page.evaluate((v) => scrollTo(0, v), y); await page.waitForTimeout(120); }
  await page.evaluate(() => Promise.all([...document.images].filter((i) => i.offsetParent).map((i) => i.decode().catch(() => {}))));
  const slices = [];
  for (let y = 0; y < total; y += height) {
    await page.evaluate((v) => scrollTo(0, v), y);
    await page.waitForTimeout(250);
    const top = await page.evaluate(() => scrollY);
    slices.push({ input: await page.screenshot(), top: Math.round(top), left: 0 });
  }
  await sharp({ create: { width, height: Math.max(total, height), channels: 3, background: '#fff' } }).composite(slices).png().toFile(`${out}/home-${width}.png`);
  if (width === 1440) { await page.evaluate(() => scrollTo(0, 0)); await page.screenshot({ path: `${out}/hero-1440.png` }); }
  const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  console.log(width, 'height', total, 'overflow', over);
  await page.close();
}
await browser.close();

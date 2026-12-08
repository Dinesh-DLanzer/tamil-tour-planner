// Every internal href/src/srcset in the built site must resolve to a file in dist.
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
const files = readdirSync('dist', { recursive: true }).filter((f) => f.endsWith('.html'));
const isFile = (p) => existsSync(p) && statSync(p).isFile();
const bad = new Set();
let n = 0;
for (const f of files) {
  const html = readFileSync(`dist/${f}`, 'utf8');
  const urls = [...html.matchAll(/\s(?:href|src)="([^"]+)"/g)].map((m) => m[1])
    .concat([...html.matchAll(/srcset="([^"]+)"/g)].flatMap((m) => m[1].split(',').map((s) => s.trim().split(' ')[0])));
  for (const u of urls.filter((u) => u.startsWith('/') && !u.startsWith('//'))) {
    n++;
    const p = 'dist' + decodeURI(u.split(/[?#]/)[0]);
    if (![p, `${p}.html`, `${p.replace(/\/$/, '')}/index.html`].some(isFile)) bad.add(`${f} -> ${u}`);
  }
}
if (bad.size) { console.error([...bad].join('\n')); process.exit(1); }
console.log(`links ok: ${n} references in ${files.length} pages`);

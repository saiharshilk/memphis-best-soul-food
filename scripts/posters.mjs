// Renders static WebP posters (and og.jpg) for every 3D scene from the running preview server.
// Usage: npm run build && npx vite preview --port 4173 &  then  npm run posters
import puppeteer from 'puppeteer-core';
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const BASE = process.env.BASE ?? 'http://localhost:4173/memphis-best-soul-food/';
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const OUT = 'public/posters';
mkdirSync(OUT, { recursive: true });

const shots = [
  { which: 'hero', w: 1600, h: 900, out: `${OUT}/hero`, q: 72 },
  { which: 'hero-mobile', w: 600, h: 1000, out: `${OUT}/hero-mobile`, q: 70 },
  { which: 'plate', w: 900, h: 675, out: `${OUT}/plate`, q: 78, alpha: true },
  { which: 'record', w: 500, h: 500, out: `${OUT}/record`, q: 80, alpha: true },
  { which: 'og', w: 1200, h: 630, out: 'public/og', jpg: true },
];

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
for (const s of shots) {
  const page = await browser.newPage();
  await page.setViewport({ width: s.w, height: s.h, deviceScaleFactor: 1 });
  await page.goto(`${BASE}?capture=${s.which}`, { waitUntil: 'networkidle0' });
  await page.waitForFunction('window.__ready === true', { timeout: 120000 });
  await new Promise((r) => setTimeout(r, 800));
  const png = `${s.out}.png`;
  await page.screenshot({ path: png, omitBackground: !!s.alpha, type: 'png' });
  if (s.jpg) execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '82', png, '--out', `${s.out}.jpg`]);
  else execFileSync('cwebp', ['-quiet', '-q', String(s.q), ...(s.alpha ? ['-alpha_q', '90'] : []), png, '-o', `${s.out}.webp`]);
  execFileSync('rm', [png]);
  console.log('wrote', s.out);
  await page.close();
}
await browser.close();

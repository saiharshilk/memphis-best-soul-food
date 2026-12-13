// Full-page screenshots at several widths: node scripts/shots.mjs <outdir> [url]
import puppeteer from 'puppeteer-core';
const out = process.argv[2] ?? 'shots';
const url = process.argv[3] ?? 'http://localhost:4173/memphis-best-soul-food/';
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errors = [];
for (const [w, h] of [[375, 812], [768, 1024], [1440, 900]]) {
  const p = await browser.newPage();
  p.on('console', (m) => m.type() === 'error' && errors.push(`${w}: ${m.text()}`));
  p.on('response', (r) => r.status() >= 400 && errors.push(`${w}: ${r.status()} ${r.url()}`));
  await p.setViewport({ width: w, height: h, isMobile: w < 500, hasTouch: w < 500 });
  await p.goto(url, { waitUntil: 'networkidle0' });
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); } window.scrollTo(0, 0); });
  await new Promise((r) => setTimeout(r, 3000));
  await p.screenshot({ path: `${out}/full-${w}.png`, fullPage: true });
  await p.screenshot({ path: `${out}/top-${w}.png` });
  await p.close();
}
console.log(errors.join('\n') || 'no errors');
await browser.close();

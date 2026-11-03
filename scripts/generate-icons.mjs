// Vygeneruje PNG ikony z public/favicon.svg pomocou Playwright (Chromium).
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); } catch { pw = require(require('node:child_process').execSync('npm root -g').toString().trim() + '/playwright'); }
const { chromium } = pw;
import { readFileSync, mkdirSync } from 'node:fs';
const svg = readFileSync(new URL('../public/favicon.svg', import.meta.url), 'utf8');
mkdirSync(new URL('../public/icons/', import.meta.url), { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
const targets = [
  ['icon-192.png', 192, false],
  ['icon-512.png', 512, false],
  ['icon-512-maskable.png', 512, true],
  ['apple-touch-icon.png', 180, true],
];
for (const [name, size, full] of targets) {
  await page.setViewportSize({ width: size, height: size });
  const inner = full
    ? svg.replace('rx="112"', 'rx="0"').replace('<svg ', `<svg width="${size}" height="${size}" `)
    : svg.replace('<svg ', `<svg width="${size}" height="${size}" `);
  await page.setContent(`<html><body style="margin:0;background:transparent">${inner}</body></html>`);
  await page.screenshot({ path: `public/icons/${name}`, omitBackground: !full, clip: { x: 0, y: 0, width: size, height: size } });
}
await browser.close();
console.log('ikony hotové');

import puppeteer from 'puppeteer-core';
import { readFileSync } from 'node:fs';

const prompt = readFileSync('/downloads/promptdeck/src/seed/__fixtures__/game_cover_sample.txt', 'utf8');
const now = Date.now();
const preset = {
  id: 'p1', title: 'Universal Game Cover', icon: 'Gamepad2', color: 'primary', size: 'wide', style: 'glass',
  category: 'Images', pinned: true, order: 0, text: prompt, optionOverrides: {}, lastValues: {}, createdAt: now, updatedAt: now,
};
const settings = { language: 'en', mode: 'dark', backgroundId: 'starry-swirl', customPalette: null, glassStyleId: 'default', glassFine: null, glassButtons: true, dynamicColors: false, motion: 'full' };

const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-gl=swiftshader'] });
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const logs = [];
page.on('console', (m) => logs.push(`${m.type()}: ${m.text().slice(0, 200)}`));
page.on('pageerror', (e) => logs.push(`pageerror: ${String(e).slice(0, 300)}`));
page.on('requestfailed', (r) => logs.push(`requestfailed: ${r.url()} ${r.failure()?.errorText}`));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

await page.goto('http://localhost:4173/', { waitUntil: 'domcontentloaded' });
await page.evaluate((p, s) => {
  localStorage.setItem('promptdeck.presets', JSON.stringify([p]));
  localStorage.setItem('promptdeck.settings', JSON.stringify(s));
}, preset, settings);
await page.reload({ waitUntil: 'networkidle0' });
await sleep(800);
await page.evaluate(() => { const t = document.querySelector('.tile'); if (t instanceof HTMLElement) t.click(); });
await sleep(900);

const input = await page.$('input[type=file][accept="image/*"]');
if (!input) {
  console.log('NO FILE INPUT');
} else {
  await input.uploadFile('/tmp/test-photo.jpg');
  console.log('uploaded, waiting for detection');
  await sleep(14000);
}
const chips = await page.evaluate(() => [...document.querySelectorAll('.chip-gender')].map((el) => (el.textContent || '').trim()));
const models = await page.evaluate(() => performance.getEntriesByType('resource').filter((r) => r.name.includes('models')).map((r) => r.name.split('/').pop()));
await page.screenshot({ path: '/downloads/preview/13-detection.png' });
console.log('chips:', JSON.stringify(chips));
console.log('model requests:', JSON.stringify(models));
console.log('logs:\n' + logs.slice(0, 25).join('\n'));
await browser.close();

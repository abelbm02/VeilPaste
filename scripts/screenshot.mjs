// scripts/screenshot.mjs — Puppeteer headless screenshot script for VeilPaste
// Run with: node scripts/screenshot.mjs

import puppeteer from 'puppeteer';
import { mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, '..', 'docs', 'screenshots');
mkdirSync(OUT_DIR, { recursive: true });

const BASE_URL = 'http://localhost:5173';

const browser = await puppeteer.launch({
  headless: true,
  args: ['--no-sandbox', '--disable-setuid-sandbox'],
  defaultViewport: { width: 1440, height: 900, deviceScaleFactor: 2 },
});

const page = await browser.newPage();
await page.goto(BASE_URL, { waitUntil: 'networkidle0', timeout: 15000 });
await new Promise(r => setTimeout(r, 800));

// Helper: save screenshot
async function shot(name, label) {
  const path = join(OUT_DIR, name);
  await page.screenshot({ path, fullPage: false });
  console.log(`✅ ${label} → docs/screenshots/${name}`);
}

// 1 — Blank slate (light mode)
await shot('01-inicio-claro.png', 'Pantalla inicial (claro)');

// 2 — Load "API Error & Stack Trace" sample
const sampleBtn = await page.$x("//button[contains(., 'API Error')]");
if (sampleBtn.length) {
  await sampleBtn[0].click();
  await new Promise(r => setTimeout(r, 900));
} else {
  // Try aria label / text selector fallback
  await page.evaluate(() => {
    const btns = [...document.querySelectorAll('button')];
    const btn = btns.find(b => b.textContent.includes('API Error'));
    if (btn) btn.click();
  });
  await new Promise(r => setTimeout(r, 900));
}
await shot('02-sanitizado-claro.png', 'Output sanitizado (claro)');

// 3 — Dark mode
await page.evaluate(() => {
  const btns = [...document.querySelectorAll('button')];
  const themeBtn = btns.find(b => b.getAttribute('aria-label')?.includes('dark') || b.getAttribute('aria-label')?.includes('oscuro') || b.title?.toLowerCase().includes('dark'));
  if (themeBtn) themeBtn.click();
});
await new Promise(r => setTimeout(r, 600));
await shot('03-sanitizado-oscuro.png', 'Output sanitizado (oscuro)');

// 4 — Rules modal
await page.evaluate(() => {
  const btns = [...document.querySelectorAll('button')];
  const rulesBtn = btns.find(b => b.textContent.trim().startsWith('Rules'));
  if (rulesBtn) rulesBtn.click();
});
await new Promise(r => setTimeout(r, 600));
await shot('04-modal-reglas.png', 'Modal de reglas');

// Close modal
await page.keyboard.press('Escape');
await new Promise(r => setTimeout(r, 400));

// 5 — Unmask Reply tab
await page.evaluate(() => {
  const btns = [...document.querySelectorAll('button')];
  const tab = btns.find(b => b.textContent.includes('Unmask'));
  if (tab) tab.click();
});
await new Promise(r => setTimeout(r, 600));
await shot('05-unmask-reply.png', 'Pestaña Unmask Reply');

await browser.close();
console.log('\n🎉 Todas las capturas guardadas en docs/screenshots/');


/**
 * 批量截取应用各模块页面截图（需本地 server 运行在 8080）
 * 用法: node scripts/capture-screenshots.mjs
 */
import { chromium } from 'playwright';
import { mkdir } from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, '../docs/screenshots');
const BASE = 'http://localhost:8080';

const shots = [
  { name: '01-dashboard', action: null },
  { name: '02-vocabulary', section: 'vocabulary' },
  { name: '03-sentences', section: 'sentences' },
  { name: '04-glossary', section: 'glossary' },
  { name: '05-emails', section: 'emails' },
  { name: '06-typing', section: 'typing' },
];

async function goSection(page, section) {
  await page.click(`[data-section="${section}"]`);
  await page.waitForTimeout(400);
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);

  for (const shot of shots) {
    if (shot.section) await goSection(page, shot.section);
    await page.screenshot({
      path: path.join(OUT_DIR, `${shot.name}.png`),
      fullPage: false,
    });
    console.log('Saved', shot.name);
  }

  await page.click('#theme-panel-toggle');
  await page.waitForTimeout(300);
  await page.screenshot({
    path: path.join(OUT_DIR, '07-theme-panel.png'),
    fullPage: false,
  });
  console.log('Saved 07-theme-panel');

  await goSection(page, 'typing');
  await page.click('[data-typing-mode="音节"]');
  await page.waitForTimeout(400);
  await page.screenshot({
    path: path.join(OUT_DIR, '08-typing-syllable.png'),
    fullPage: false,
  });
  console.log('Saved 08-typing-syllable');

  await browser.close();
  console.log('Done → docs/screenshots/');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

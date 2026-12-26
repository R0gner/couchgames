/** node tools/map/demo/shots.mjs <folder>: pictures of both maps, while the server of the demo runs */
import { chromium } from '@playwright/test';

const folder = process.argv[2] ?? 'test-results/map', address = 'http://localhost:5220/';
const browser = await chromium.launch({ channel: 'chrome' });
const errors = [];
const open = async (hash, width, height, ratio = 1) => {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: ratio, hasTouch: true });
  page.on('pageerror', e => errors.push(`${hash}: ${e.message}`));
  await page.goto(address + hash);
  return page;
};
const tv = async (set, step = 'distances') => {
  const page = await open(`#tv-${set}-${step}`, 1280, 720);
  await page.waitForTimeout(800);
  await page.waitForSelector('[data-busy=false]');
  await page.screenshot({ path: `${folder}/tv-${set}-${step}.png` });
};
const phone = async (width, height, hash = '') => {
  const page = await open(hash, width, height, 2), shot = name => page.screenshot({ path: `${folder}/phone${hash.replace('#', '-')}-${width}-${name}.png` });
  await page.waitForTimeout(500);
  await shot('first');
  await page.touchscreen.tap(width / 2, height * 0.45);
  await page.waitForTimeout(1000);
  await shot('tapped');
  await page.getByRole('button').first().tap();
  await page.waitForTimeout(1000);
  await shot('closer');
};
await Promise.all([phone(360, 560), phone(640, 320), tv('0'), tv('1'), tv('2'), tv('8'), tv('close'), tv('world'), tv('date'),
  phone(360, 560, '#germany'), phone(640, 320, '#germany'), tv('town'), tv('near')]);
await browser.close();
console.log(errors.length ? errors.join('\n') : 'no errors');

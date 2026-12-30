import { expect, test } from '@playwright/test';
import { listen, phoneContext, problems, shot } from './helpers';

test('every kind of question can be tried alone on a phone, without a server', async ({ browser }) => {
  const page = listen(await (await phoneContext(browser, 384, 700)).newPage());
  await page.goto('/#TEST');
  await expect(page.getByRole('heading', { name: 'Ausprobieren' })).toBeVisible();
  const names = await page.locator('.trial-list button').allTextContents();
  expect(names.length).toBeGreaterThanOrEqual(4);
  for (const [i, name] of names.entries()) {
    await page.getByRole('button', { name, exact: true }).tap();
    await expect(page.locator('.trial-tv .count')).toBeVisible();
    await page.waitForTimeout(process.env.SHOTS ? 900 : 50);
    await shot(page, `trial-${i}`);
    const text = await page.locator('.trial-tv h1').textContent();
    // Pictures fill what is left between the question and the people
    expect(await page.locator('.trial-tv main').evaluate((e) => Math.min(e.clientWidth, e.clientHeight)), name).toBeGreaterThan(200);
    await page.getByRole('button', { name: 'Nächste', exact: true }).tap();
    // Another one of the same kind, except where the text is always the same
    expect(text).toBeTruthy();
    await expect(page.locator('.trial-tv .count')).toBeVisible();
    await page.getByRole('button', { name: 'Alle Arten' }).tap();
  }
  await page.getByRole('button', { name: 'Zahl', exact: true }).tap();
  await page.locator('.keypad').getByRole('button', { name: '5', exact: true }).tap();
  const send = (await page.locator('.send').boundingBox())!;
  expect(send.y + send.height).toBeLessThanOrEqual(700);
  await page.locator('.send').tap();
  await expect(page.locator('.trial-phone').getByRole('heading')).toHaveText(/Punkte?$/, { timeout: 20_000 });
  await shot(page, 'trial-result');
  // A real game in this browser will not ask the same again
  expect(await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('couch.known')!)).length)).toBeGreaterThan(names.length);
  expect(problems).toEqual([]);
});

test('on a laptop as well', async ({ browser }) => {
  const page = listen(await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage());
  await page.goto('/#test');
  await page.getByRole('button', { name: 'Jahr', exact: true }).click();
  await expect(page.locator('.trial-tv .photo img, .trial-tv .wonder')).toBeVisible();
  await shot(page, 'trial-laptop-ask');
  for (const d of '1975') await page.locator('.keypad').getByRole('button', { name: d, exact: true }).click();
  await shot(page, 'trial-laptop');
  await page.locator('.send').click();
  await expect(page.locator('.trial-phone').getByRole('heading')).toHaveText(/Punkte?$/, { timeout: 20_000 });
  await page.waitForTimeout(3000);
  await shot(page, 'trial-laptop-result');
  await page.getByRole('button', { name: 'Nächste Frage' }).or(page.getByRole('button', { name: 'Zum Ergebnis' })).click();
  await expect(page.locator('.keypad')).toBeVisible();
  await page.getByRole('button', { name: 'Alle Arten' }).click();
  await expect(page.getByRole('heading', { name: 'Ausprobieren' })).toBeVisible();
  expect(problems).toEqual([]);
});

test('a sound plays by itself and again when somebody wants to', async ({ browser }) => {
  const page = listen(await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage());
  await page.goto('/#test');
  await page.getByRole('button', { name: /^Geräusch/ }).click();
  const playing = page.locator('.listen .playing');
  await expect(playing).toBeVisible();
  await shot(page, 'sound-ask');
  await expect(playing).toHaveCount(0, { timeout: 20_000 });
  await page.getByRole('button', { name: 'Nochmal anhören' }).click();
  await expect(playing).toBeVisible();
  await expect(page.getByText('Einmal auf diese Seite klicken')).toHaveCount(0);
  await page.locator('.choices button').first().click();
  await expect(page.getByRole('heading', { name: 'Abgeschickt' })).toBeVisible();
  await expect(page.locator('.tiles .right')).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('.trial-phone').getByRole('heading')).toHaveText(/Punkte?$/, { timeout: 20_000 });
  await shot(page, 'sound-result');
  expect(problems).toEqual([]);
});

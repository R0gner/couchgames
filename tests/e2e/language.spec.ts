/** The device decides about the language, one tap changes it, and what everybody reads together is in that of the group. */
import { expect, test, type Browser, type Page } from '@playwright/test';
import { asked, listen, measure, problems, shot } from './helpers';

const page = async (browser: Browser, locale: string, phone?: { width: number; height: number }): Promise<Page> =>
  listen(await (await browser.newContext(phone ? { locale, viewport: phone, screen: phone, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : { locale, viewport: { width: 1280, height: 720 } })).newPage());
const PORTRAIT = { width: 360, height: 560 }, LANDSCAPE = { width: 640, height: 320 };
const lang = (p: Page) => p.locator('html').getAttribute('lang');

async function join(p: Page, code: string, name: string, what = ''): Promise<void> {
  await p.goto(`/#${code}`);
  await p.locator('#name').fill(name);
  if (what) { await measure(p, `${what}: name`); await shot(p, `${what}-name`); }
  await p.locator('.form .button').first().tap();
  await p.locator('.figures .mine').tap();
  await expect(p.getByRole('heading')).toContainText(name);
}
const fits = (tv: Page) => tv.evaluate(() => Array.from(document.querySelectorAll('.extras, .start-main, .game-card, .corner-link, .invite, .couch, .lobby-next')).filter((e) => {
  const r = e.getBoundingClientRect();
  return r.left < 0 || r.top < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1;
}).map((e) => e.className));

for (const [what, size] of [['portrait', PORTRAIT], ['landscape', LANDSCAPE]] as const) {
  test(`an evening in English, phones in ${what}`, async ({ browser }) => {
    // There are no texts in French, so it is English
    const tv = await page(browser, 'fr-FR'), host = await page(browser, 'en-GB', size), guest = await page(browser, 'de-DE', size);
    // The server says which games still ask in German. Here it is always this one, however much is translated.
    await host.routeWebSocket(/\/ws$/, (ws) => {
      const server = ws.connectToServer();
      server.onMessage((data) => {
        const m = JSON.parse(String(data)) as { session?: { otherwise: string[] } };
        if (m.session) m.session.otherwise = ['guess'];
        ws.send(JSON.stringify(m));
      });
    });
    await tv.goto('/?old');
    await expect(tv.getByRole('button', { name: 'New game' })).toBeVisible();
    expect(await lang(tv)).toBe('en');
    expect(await fits(tv)).toEqual([]);
    await shot(tv, 'en-tv-start');
    await tv.getByRole('button', { name: 'New game' }).click();
    const code = (await tv.locator('.invite-code b').textContent())!;
    await host.goto('/');
    await measure(host, 'code');
    await shot(host, `en-${what}-code`);
    await join(host, code, 'Maximiliane1', `en-${what}`);
    await join(guest, code, 'Ute');
    await expect(tv.getByText('Maximiliane1 starts on the phone')).toBeVisible();
    expect(await fits(tv)).toEqual([]);
    await shot(tv, 'en-tv-lobby');
    // Everybody has their own language on the phone
    await expect(guest.getByText('startet gleich das Spiel')).toBeVisible();
    await measure(host, 'lobby of the host');
    await measure(guest, 'lobby');
    await shot(host, `en-${what}-lobby`);
    await host.getByRole('button', { name: 'Take a Guess' }).tap();
    await expect(host.getByText('The questions are still in German.')).toBeVisible();
    await measure(host, 'ready');
    await shot(host, `en-${what}-ready`);
    for (const choice of ['questions', 'time limit']) {
      await host.locator('.ready-choices button', { hasText: choice }).tap();
      await measure(host, choice);
      await host.locator('.ready-options button').first().tap();
    }
    await host.locator('.ready-choices button', { hasText: 'All kinds' }).tap();
    await measure(host, 'kinds');
    await shot(host, `en-${what}-kinds`);
    await host.getByRole('button', { name: 'Done' }).tap();
    await host.getByRole('button', { name: 'Let’s go' }).tap();
    await expect(tv.getByText('You type your guess into your phone.')).toBeVisible();
    await measure(host, 'intro');
    await host.getByRole('button', { name: 'Got it' }).tap();
    await expect(tv.locator('.count')).toHaveText('Question 1 of 10');
    await asked(host);
    await measure(host, 'question');
    await expect(host.locator('.language')).toHaveCount(0);
    expect(problems).toEqual([]);
  });
}

test('an English laptop shows German to a German group, one tap changes it, and the device remembers', async ({ browser }) => {
  const tv = await page(browser, 'en-US'), host = await page(browser, 'de-DE', PORTRAIT), guest = await page(browser, 'de-DE', PORTRAIT);
  await tv.goto('/?old');
  await tv.getByRole('button', { name: 'New game' }).click();
  await expect(tv.getByText('Who is playing?')).toBeVisible();
  const code = (await tv.locator('.invite-code b').textContent())!;
  await join(host, code, 'Papa');
  await expect(tv.getByText('Papa startet am Handy')).toBeVisible();
  expect(await lang(tv)).toBe('de');
  await join(guest, code, 'Ute');
  // Only the host decides for all
  await guest.getByRole('button', { name: 'English' }).tap();
  await expect(guest.getByText('Papa is about to start the game.')).toBeVisible();
  await expect(tv.getByText('Papa startet am Handy')).toBeVisible();
  await host.getByRole('button', { name: 'English' }).tap();
  await expect(tv.getByText('Papa starts on the phone')).toBeVisible();
  await expect(host.getByRole('button', { name: 'Masterpiece' })).toBeVisible();
  await host.reload();
  await expect(host.getByRole('button', { name: 'Masterpiece' })).toBeVisible();
  expect(await lang(host)).toBe('en');
  // And with the mouse at the laptop, for everybody but the phones
  await tv.getByRole('button', { name: 'Deutsch' }).click();
  await expect(tv.getByText('Papa startet am Handy')).toBeVisible();
  await expect(host.getByRole('button', { name: 'Masterpiece' })).toBeVisible();
  expect(problems).toEqual([]);
});

test('the other two games fit in English as well', async ({ browser }) => {
  const tv = await page(browser, 'en-US'), host = await page(browser, 'en-US', PORTRAIT), wide = await page(browser, 'en-US', LANDSCAPE), guest = await page(browser, 'en-US', PORTRAIT);
  const all = [host, wide, guest];
  await tv.goto('/?old');
  await tv.getByRole('button', { name: 'New game' }).click();
  const code = (await tv.locator('.invite-code b').textContent())!;
  for (const [i, p] of all.entries()) await join(p, code, ['Maximiliane1', 'Wilhelmina 2', 'Bartholomew3'][i]!);
  const look = async (what: string) => {
    for (const [i, p] of all.entries()) { await measure(p, `${what} ${i}`); await shot(p, `en-${what}-${i}`); }
    // Every text on the TV is in the picture, once it has stopped moving
    await tv.evaluate(() => { document.getAnimations().forEach((a) => { if (a.effect?.getComputedTiming().iterations === 1) a.finish(); }); });
    await shot(tv, `en-${what}-tv`);
    expect(await tv.evaluate(() => Array.from(document.querySelectorAll('h1, p, li, figcaption')).filter((e) => {
      const r = e.getBoundingClientRect();
      return r.width && (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1);
    }).map((e) => e.textContent)), what).toEqual([]);
  };

  await host.getByRole('button', { name: 'Who’s Fibbing?' }).tap();
  await host.getByRole('button', { name: 'Let’s go' }).tap();
  await expect(tv.getByText('Then everybody looks for the truth.')).toBeVisible();
  await look('bluff-intro');
  await host.getByRole('button', { name: 'Got it' }).tap();
  await host.locator('.bluff-write input').waitFor();
  await look('bluff-write');
  for (const [i, p] of all.entries()) { await p.locator('.bluff-write input').fill(`some old hat ${'abc'[i]}`); await p.getByRole('button', { name: 'Done' }).tap(); }
  await wide.locator('.bluff-options button').first().waitFor();
  await look('bluff-choose');
  for (const p of all) await p.locator('.bluff-options button').first().tap();
  await host.getByRole('button', { name: /Next round|See the result/ }).waitFor({ timeout: 40_000 });
  await look('bluff-truth');

  // A new evening, because a game is played to its end
  const second = [await page(browser, 'en-US', PORTRAIT), await page(browser, 'en-US', LANDSCAPE), await page(browser, 'en-US', PORTRAIT)];
  all.splice(0, 3, ...second);
  await tv.goto('/?old');
  await tv.getByRole('button', { name: 'New game' }).click();
  const next = (await tv.locator('.invite-code b').textContent())!;
  for (const [i, p] of all.entries()) await join(p, next, ['Maximiliane1', 'Wilhelmina 2', 'Bartholomew3'][i]!);
  await second[0]!.getByRole('button', { name: 'Masterpiece' }).tap();
  await second[0]!.getByRole('button', { name: 'Let’s go' }).tap();
  await expect(tv.getByText('Then you see every picture')).toBeVisible();
  await look('painter-intro');
  await second[0]!.getByRole('button', { name: 'Got it' }).tap();
  for (const p of all) {
    const box = (await p.locator('.mw-sheet').boundingBox())!;
    await p.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.2);
    await p.mouse.down();
    await p.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.7, { steps: 5 });
    await p.mouse.up();
    await p.getByRole('button', { name: 'Done' }).tap();
  }
  for (let nth = 1; nth <= 3; nth++) {
    await expect(tv.locator('.mw-count')).toContainText(`Picture ${nth} of 3`);
    if (nth === 1) await look('painter-rate');
    for (const [i, p] of all.entries()) await p.getByRole('button', { name: String(3 + i + nth), exact: true }).tap();
  }
  await expect(tv.locator('.mw-wall figure')).toHaveCount(3);
  await look('painter-wall');
  expect(problems).toEqual([]);
});

test('trying it out speaks both languages', async ({ browser }) => {
  const p = await page(browser, 'en-US', PORTRAIT);
  await p.goto('/#test');
  await expect(p.getByRole('heading', { name: 'Try it out' })).toBeVisible();
  await shot(p, 'en-test');
  await p.getByRole('button', { name: 'Country', exact: true }).tap();
  await expect(p.getByText(/Which country has this (flag|shape)\?/).first()).toBeVisible();
  await p.getByRole('button', { name: 'All kinds' }).tap();
  await p.getByRole('button', { name: 'Deutsch' }).tap();
  await expect(p.getByRole('heading', { name: 'Ausprobieren' })).toBeVisible();
  expect(problems).toEqual([]);
});

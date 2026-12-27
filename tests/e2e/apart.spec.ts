/** People at a TV with their phones, and somebody else far away: there, or gone long ago (#41) */
import { expect, test, type Browser, type Page } from '@playwright/test';
import { inGame, inside, listen, join, newTv, phoneContext, problems, shot, withPads, wrong } from './helpers';

const publish = async (page: Page, version: string) => expect((await page.request.post(`/restart?version=${version}`, { timeout: 120_000 })).ok()).toBe(true);
// The template of the SDK, which can also be played by everybody on their own device
test.beforeAll(async ({ browser }) => { const page = await browser.newPage(); await publish(page, 'e2e-others-own'); await page.close(); });
test.afterAll(async ({ browser }) => { const page = await browser.newPage(); await publish(page, 'e2e'); await page.close(); });
test.beforeEach(() => { problems.length = 0; });
test.afterEach(() => { expect(problems).toEqual([]); });

const NAMES = ['Ada', 'Ben', 'Cem', 'Dora', 'Emil', 'Fay'];
async function evening(browser: Browser, near: number) {
  const { tv, code } = await newTv(browser), people: Page[] = [];
  for (const name of NAMES.slice(0, near)) people.push(await join(browser, code, name));
  const anna = listen(await (await phoneContext(browser)).newPage());
  await anna.goto(`/#${code}.away`);
  await anna.locator('#name').fill('Anna');
  await anna.getByRole('button', { name: 'Mitspielen' }).tap();
  await anna.locator('.figures .mine').tap();
  await expect(tv.locator('.lb-seat')).toHaveCount(near + 1);
  return { tv, code, people, host: people[0]!, anna };
}
const fine = async (page: Page, name: string): Promise<void> => { await page.waitForTimeout(400); await shot(page, `apart-${name}`); expect.soft(await wrong(page), name).toEqual([]); };
const open = async (host: Page): Promise<void> => {
  const tile = host.locator('[data-game=mygame]');
  if (!await tile.count()) await host.locator('.lb-pages button').last().tap();
  await tile.tap();
};
const WHY = 'Anna ist weit weg, deshalb spielt jeder am eigenen Gerät';

test('five at the TV, and the sixth has closed the page long ago: it opens on the TV, and she can come back', async ({ browser }) => {
  const { tv, people, host, anna } = await evening(browser, 5);
  await open(host);
  await expect(host.locator('.lb-pmode')).toContainText(WHY);
  await fine(host, 'why-phone');
  await fine(tv, 'why-tv');
  const { url, context } = { url: anna.url(), context: anna.context() };
  await anna.close();
  // The server is six times as fast, so this is well after the 20 seconds
  await expect(host.locator('.lb-pmode')).toContainText('Alle am großen Bildschirm', { timeout: 10_000 });
  await expect(tv.locator('.lb-mode')).toContainText('An diesem Bildschirm');
  await host.getByRole('button', { name: 'Los geht' }).tap();
  await inGame(tv);
  for (const p of people) await expect(p.locator('.pad-page')).toBeVisible();
  const back = listen(await context.newPage());
  await back.goto(url);
  await expect(back.getByRole('heading', { name: 'Die anderen spielen gerade Münzen' })).toBeVisible();
  await expect(back.getByText('Das geht nur im selben Zimmer')).toBeVisible();
  await fine(back, 'back');
});

test('with one tap five play at the TV with their phones, and Anna on her own', async ({ browser }) => {
  const { tv, people, host, anna } = await evening(browser, 5);
  await open(host);
  await host.locator('.lb-pmode').tap();
  await expect(host.locator('.lb-pmode')).toContainText('Am großen Bildschirm, Anna am eigenen Gerät');
  await expect(tv.locator('.lb-mode')).toContainText('Am großen Bildschirm, Anna am eigenen Gerät');
  await fine(host, 'tv-phone');
  await fine(tv, 'tv-tv');
  // Lying on its side and small
  await host.setViewportSize({ width: 640, height: 320 });
  await fine(host, 'tv-lying');
  await host.locator('.lb-pmode').tap();
  await expect(host.locator('.lb-pmode')).toContainText('Lieber am Bildschirm');
  await fine(host, 'why-lying');
  await host.locator('.lb-pmode').tap();
  await expect(host.locator('.lb-pmode')).toContainText('Anna am eigenen Gerät');
  await host.getByRole('button', { name: 'Los geht' }).tap();
  await inGame(tv, anna);
  for (const p of people) await expect(p.locator('.pad-page')).toBeVisible();
  // Everybody is in the game on both devices
  for (const page of [tv, anna]) await expect(inside(page).locator('.people img')).toHaveCount(6);
  await fine(anna, 'far-plays');
  await shot(tv, 'apart-tv-plays');
});

test('left as it is everybody has it on their own device, and the TV says why. Six can play without her.', async ({ browser }) => {
  const { tv, people, host, anna } = await evening(browser, 6);
  await open(host);
  await host.getByRole('button', { name: 'Los geht' }).tap();
  await inGame(...people, anna);
  await expect(tv.getByText(WHY)).toBeVisible();
  await fine(tv, 'tv-says-why');
  await tv.getByRole('button', { name: 'Andere Spiele' }).click();
  await tv.getByRole('button', { name: 'Ja, aufhören' }).click();
  // With the keyboard at the TV as well
  await expect(tv.locator('.lb-mode')).toContainText(WHY);
  await tv.locator('.lb-mode').click();
  await expect(tv.locator('.lb-mode')).toContainText('Am großen Bildschirm, ohne Anna');
  await tv.locator('.lb-go').click();
  await inGame(tv);
  for (const p of people) await expect(p.locator('.pad-page')).toBeVisible();
  await expect(anna.getByRole('heading', { name: 'Die anderen spielen gerade Münzen' })).toBeVisible();
});

test('with a controller alone: why, the other way, and off', async ({ browser }) => {
  const { page: tv, press } = await withPads(browser, 1);
  await tv.goto('/#play=mygame');
  const code = (await tv.locator('.lb-code').textContent())!;
  await press('choose');
  await press('choose');
  // Somebody sits there without a phone, so whoever is near is asked whether it is them
  const [ben, far] = await Promise.all(([['Ben', ''], ['Maximilianes', '.away']] as const).map(async ([name, where]) => {
    const page = listen(await (await phoneContext(browser)).newPage());
    await page.goto(`/#${code}${where}`);
    if (!where) await page.getByRole('button', { name: 'Ich bin neu dabei' }).tap();
    await page.locator('#name').fill(name);
    await page.getByRole('button', { name: 'Mitspielen' }).tap();
    await page.locator('.figures .mine').tap();
    return page;
  }));
  await expect(tv.locator('.lb-mode')).toContainText('Maximilianes ist weit weg');
  await fine(tv, 'pad-why');
  // The button stays on the panel, however long the name is
  const under = (selector: string) => tv.locator(selector).evaluate((e) => e.getBoundingClientRect().bottom);
  expect(await under('.lb-go')).toBeLessThan(await under('.lb-panel'));
  await press('wish');
  await expect(tv.locator('.lb-mode')).toContainText('Maximilianes am eigenen Gerät');
  await fine(tv, 'pad-tv');
  await press('choose');
  await inGame(tv, far!);
  await expect(ben!.locator('.pad-page')).toBeVisible();
  await expect(tv.locator('.late.plate')).toBeVisible();
});

test('a laptop used alone and far away shows no code plate over the game, while the TV keeps it', async ({ browser }) => {
  const { tv, code } = await newTv(browser), ada = await join(browser, code, 'Ada'), ben = await join(browser, code, 'Ben');
  const cem = listen(await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage());
  await cem.goto('/');
  await cem.getByRole('button', { name: 'Ich bin woanders' }).click();
  await cem.locator('#far').fill(code);
  await cem.keyboard.press('Enter');
  await cem.getByRole('button', { name: 'Nur mit diesem Computer' }).click();
  await cem.locator('#name').fill('Cem');
  await cem.keyboard.press('Enter');
  await expect(cem.locator('.lb-seat', { hasText: 'Cem' })).toBeVisible();
  // Guest laptop has no start button
  await expect(cem.locator('.lb-go')).toHaveCount(0);
  await expect(cem.locator('.lb-who')).toContainText('Ada sucht aus');
  await open(ada);
  // Switch to TV + Cem on their own device so both the TV and Cem's laptop show the game
  await ada.locator('.lb-pmode').tap();
  await ada.getByRole('button', { name: 'Los geht' }).tap();
  await inGame(tv, cem);
  await expect(ada.locator('.pad-page')).toBeVisible();
  await expect(ben.locator('.pad-page')).toBeVisible();
  // TV keeps the plate, solo far laptop does not
  await expect(tv.locator('.late.plate')).toBeVisible();
  await expect(cem.locator('.late')).toHaveCount(0);
});

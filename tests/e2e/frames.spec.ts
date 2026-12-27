/** The real lobby with the games in frames: into a game together, out of it, and everything that can happen in between (#26). */
import { expect, test, type Browser, type Frame, type Page } from '@playwright/test';
import { asked, choose, join, listen, newTv, phoneContext, problems, shot } from './helpers';

const inside = (page: Page): Frame => page.frames().find((f) => f.url().includes('/games/'))!;
/** In the game, with the curtain gone */
async function inGame(...pages: Page[]): Promise<void> {
  for (const page of pages) { await page.locator('iframe.visit').waitFor(); await expect(page.locator('.curtain')).toHaveCount(0, { timeout: 15_000 }); }
}
const tap = (page: Page, name: string | RegExp) => inside(page).getByRole('button', { name }).tap();
/** In the middle of a game: only the name is asked, and the game is there */
async function joinLate(browser: Browser, code: string, name: string): Promise<Page> {
  const page = listen(await (await phoneContext(browser)).newPage());
  await page.goto(`/#${code}`);
  await page.locator('#name').fill(name);
  await page.getByRole('button', { name: 'Mitspielen' }).tap();
  await inGame(page);
  return page;
}
/** Of the lobby, laid over a game: nothing cut off, everything large enough */
const fits = async (page: Page, what: string) => expect(await page.evaluate(() => Array.from(document.querySelectorAll('.asking *, .curtain *, .phone .message *')).map((e) => ({ e, r: e.getBoundingClientRect() }))
  .filter(({ e, r }) => r.width && !e.closest('svg, .backdrop') && (r.left < 0 || r.top < 0 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5 || (e.tagName === 'BUTTON' && r.height < 63.5))).map(({ e }) => e.outerHTML)), what).toEqual([]);
const restart = async (page: Page, how = '') => expect((await page.request.post(`/restart?${how}`, { timeout: 120_000 })).ok()).toBe(true);

test.afterEach(async ({ request }, info) => { if (info.title.includes('new version')) await request.post('/restart?version=e2e', { timeout: 120_000 }); });

test('into a game together, somebody comes late, somebody leaves and comes in again, back to the lobby and into the next', async ({ browser }) => {
  const { tv, code } = await newTv(browser), max = await join(browser, code, 'Max'), ute = await join(browser, code, 'Ute', 640, 320);
  await choose(max, 'Schätz mal');
  await inGame(tv, max, ute);
  await expect(inside(tv).getByRole('heading', { name: 'Schätz mal' })).toBeVisible();
  await expect(inside(tv).locator('.couch-seat')).toHaveCount(2);
  await expect(tv.locator('.late')).toContainText(code);
  await shot(tv, 'frames-menu-tv');
  await tap(max, 'Los geht');
  await tap(max, 'Verstanden');
  await asked(inside(ute) as unknown as Page);
  await shot(tv, 'frames-game-tv');
  await shot(max, 'frames-game-phone');

  // The QR code leads right into the game
  const opa = await joinLate(browser, code, 'Opa');
  await expect(inside(tv).locator('[data-player]')).toHaveCount(3);
  // The game is over the page until its end, nothing of the lobby can be reached below it
  expect(await opa.evaluate(() => document.elementFromPoint(180, 300)?.tagName)).toBe('IFRAME');

  // Going back never leaves the page: it asks, and going back again takes the question away
  await ute.goBack();
  await expect(ute.getByRole('heading', { name: 'Aufhören?' })).toBeVisible();
  await fits(ute, 'question');
  await ute.goBack();
  await expect(ute.locator('.asking')).toHaveCount(0);
  await ute.goBack();
  await ute.getByRole('button', { name: 'Andere Spiele' }).tap();
  await expect(ute.getByText('Die anderen spielen gerade Schätz mal.')).toBeVisible();
  await fits(ute, 'outside');
  await shot(ute, 'frames-outside');
  await expect(inside(tv).locator('[data-player]')).toHaveCount(2);
  await ute.getByRole('button', { name: 'Wieder mitspielen' }).tap();
  await inGame(ute);
  await expect(inside(tv).locator('[data-player]')).toHaveCount(3);

  // The host is asked who else goes
  await max.goBack();
  await expect(max.getByRole('heading', { name: 'Wer hört auf?' })).toBeVisible();
  await fits(max, 'question of the host');
  await shot(max, 'frames-who-stops');
  await max.getByRole('button', { name: 'Alle', exact: true }).tap();
  for (const page of [tv, max, ute, opa]) await expect(page.locator('iframe')).toHaveCount(0);
  await expect(tv.locator('.lb-seat')).toHaveCount(3);
  await expect(tv.locator('[data-game=guess]')).toContainText('Gerade gespielt');
  // Who has chosen their figure already is not asked again
  await expect(ute.getByRole('heading', { name: 'Worauf hast du Lust?' })).toBeVisible();
  await expect(max.getByRole('heading', { name: 'Alle sind wieder da' })).toBeVisible();
  await shot(max, 'frames-back');
  await max.getByRole('button', { name: 'Ein anderes Spiel' }).tap();

  await choose(max, 'Meisterwerk');
  await inGame(tv, max, ute);
  await expect(inside(tv).getByRole('heading', { name: 'Meisterwerk' })).toBeVisible();
  // From the TV for everybody
  await tv.mouse.move(400, 300);
  await inside(tv).getByRole('button', { name: 'Andere Spiele' }).click();
  await expect(tv.getByRole('heading', { name: 'Für alle aufhören?' })).toBeVisible();
  await shot(tv, 'frames-stop-tv');
  await tv.getByRole('button', { name: 'Weiterspielen' }).click();
  await inside(tv).getByRole('button', { name: 'Andere Spiele' }).click();
  await tv.getByRole('button', { name: 'Ja, aufhören' }).click();
  await expect(tv.locator('.lb-join .lb-code')).toHaveText(code);
  await expect(max.getByRole('heading', { name: 'Alle sind wieder da' })).toBeVisible();

  // In the middle of a match the game asks, and then nobody asks again: neither for one nor for all
  const stop = async (page: Page, answer: string) => { await inside(page).locator('.rounds-bar').tap(); await shot(page, 'frames-stop-host'); await tap(page, answer); };
  for (const answer of ['Nur ich höre auf', 'Alle hören auf']) {
    await max.getByRole('button', { name: 'Noch einmal' }).tap();
    await inGame(tv, max, ute);
    for (const page of [max, ute]) await page.setViewportSize({ width: 384, height: 750 });
    await tap(max, 'Los geht');
    await inside(max).locator('.rounds-bar').waitFor();
    await stop(max, answer);
    await expect(max.locator('iframe')).toHaveCount(0);
    await expect(max.locator('.asking')).toHaveCount(0);
    if (answer.startsWith('Nur')) {
      await expect(max.getByText('Die anderen spielen gerade Meisterwerk.')).toBeVisible();
      // Two are too few: they are back in the menu, where Ute decides now. There the lobby asks, and only the lobby.
      await tap(ute, 'Andere Spiele');
      await expect(ute.getByRole('heading', { name: 'Wer hört auf?' })).toBeVisible();
      await ute.getByRole('button', { name: 'Alle', exact: true }).tap();
    }
    for (const page of [tv, max, ute, opa]) await expect(page.locator('iframe')).toHaveCount(0);
    await expect(max.getByRole('heading', { name: 'Alle sind wieder da' })).toBeVisible();
  }
  expect(problems).toEqual([]);
});

test('reload, a lost line, a restart and a new version in the middle of a game: everybody is where they were', async ({ browser }) => {
  const { tv, code } = await newTv(browser), max = await join(browser, code, 'Max'), ute = await join(browser, code, 'Ute');
  await choose(max, 'Wer flunkert');
  await inGame(tv, max, ute);
  await tap(max, 'Los geht');
  await tap(max, 'Verstanden');
  await inside(max).locator('.bluff-write input').fill('ein alter Hut');
  await tap(max, 'Fertig');
  const done = async () => {
    await inGame(tv, max, ute);
    await expect(inside(tv).locator('[data-player=Max]')).toHaveClass(/done/);
    await expect(inside(tv).locator('[data-player]')).toHaveCount(2);
    await expect(inside(max).getByText('Ein alter Hut')).toBeVisible();
    await expect(inside(ute).locator('.bluff-write input')).toBeVisible();
  };
  await done();
  await Promise.all([max.reload(), tv.reload()]);
  await done();
  // Going back still asks after a reload
  await max.goBack();
  await max.getByRole('button', { name: 'Weiterspielen' }).tap();
  await done();
  await ute.context().setOffline(true);
  await ute.waitForTimeout(1500);
  await ute.context().setOffline(false);
  await done();
  const marks = async () => Promise.all([tv, max, ute].map((p) => p.evaluate(() => { (window as unknown as { old: boolean }).old = true; })));
  await marks();
  await restart(max);
  await done();
  // Nobody had to load anything, and the lobby has told the game a newer list
  for (const page of [tv, max, ute]) expect(await page.evaluate(() => (window as unknown as { old?: boolean }).old)).toBe(true);
  await joinLate(browser, code, 'Eva');
  await expect(inside(tv).locator('[data-player]')).toHaveCount(3);
  expect((await max.request.post('/restart?version=e2e-4', { timeout: 120_000 })).ok()).toBe(true);
  for (const page of [tv, max, ute]) await expect.poll(() => page.evaluate(() => !(window as unknown as { old?: boolean }).old).catch(() => false), { timeout: 20_000 }).toBe(true);
  await inGame(tv, max, ute);
  await expect(inside(tv).locator('[data-player=Max]')).toHaveClass(/done/);
  await expect(inside(max).getByText('Ein alter Hut')).toBeVisible();
  // Other rules: the group is still together, in the menu of the game
  await restart(max, 'rules');
  await expect(inside(tv).getByText('Das Spiel ist gerade neu geworden.')).toBeVisible();
  await tap(max, 'Los geht');
  await expect(inside(max).getByRole('button', { name: 'Verstanden' })).toBeVisible();
  expect(problems).toEqual([]);
});

test('somebody far away has the picture for themselves, and turns it off without the others', async ({ browser }) => {
  const { tv, code } = await newTv(browser), max = await join(browser, code, 'Max'), far = listen(await (await browser.newContext()).newPage());
  await far.goto('/');
  await far.getByRole('button', { name: 'Ich bin woanders' }).click();
  await far.locator('#far').fill(code.toLowerCase());
  await shot(far, 'frames-far');
  const [form, next, link, games] = await Promise.all(['.far', '.far .button', '.corner-link', '.start-games'].map(async (s) => (await far.locator(s).boundingBox())!));
  expect(next!.x + next!.width).toBeLessThan(games!.x);
  expect(form!.y + form!.height).toBeLessThan(link!.y);
  await far.getByRole('button', { name: 'Weiter' }).click();
  await expect(far.locator('.lb-seat')).toHaveCount(1);
  await choose(max, 'Schätz mal');
  await inGame(tv, far, max);
  await far.reload();
  await inGame(far);
  await expect(inside(far).locator('.couch-seat')).toHaveCount(1);
  await far.goBack();
  await expect(far.getByRole('heading', { name: 'Dieses Bild ausmachen?' })).toBeVisible();
  await far.getByRole('button', { name: 'Ja, aufhören' }).click();
  await expect(far.getByRole('button', { name: 'Neue Runde' })).toBeVisible();
  await expect(inside(tv).locator('.couch-seat')).toHaveCount(1);
  // One person alone just goes
  await tap(max, 'Andere Spiele');
  await expect(max.getByRole('heading', { name: 'Alle sind wieder da' })).toBeVisible();
  await expect(tv.locator('.lb-shelves')).toBeVisible();
  expect(problems).toEqual([]);
});

test('a game that does not answer: the lobby offers to try again, and the way back', async ({ browser }) => {
  const { tv, code } = await newTv(browser), max = await join(browser, code, 'Max');
  let broken = true;
  await max.context().route('**/games/bluff/', (route) => (broken ? route.fulfill({ contentType: 'text/html', body: '<p>nothing</p>' }) : route.continue()));
  await choose(max, 'Wer flunkert');
  await expect(max.getByText('Gleich geht es los.')).toBeVisible();
  await expect(max.getByText('Das dauert gerade länger als sonst.')).toBeVisible({ timeout: 25_000 });
  await fits(max, 'slow');
  await shot(max, 'frames-slow');
  broken = false;
  await max.getByRole('button', { name: 'Nochmal versuchen' }).tap();
  await inGame(max, tv);
  await expect(inside(max).getByRole('button', { name: 'Los geht' })).toBeVisible();
  expect(problems).toEqual([]);
});

test('sound and full screen belong to the lobby, a touch in the game brings both back', async ({ browser }) => {
  const { tv, code } = await newTv(browser), max = await join(browser, code, 'Max'), full = () => tv.evaluate(() => !!document.fullscreenElement);
  await tv.getByRole('button', { name: 'Einstellungen' }).click();
  await tv.getByRole('button', { name: 'Ganzer Bildschirm' }).click();
  await expect.poll(full).toBe(true);
  await choose(max, 'Schätz mal');
  await inGame(tv, max);
  expect(await full()).toBe(true);
  await tv.waitForTimeout(3500);
  await expect(tv.locator('.sound-offer')).toHaveCount(0);
  // Somebody presses Escape: that is what they want
  await tv.evaluate(() => document.exitFullscreen());
  await tv.waitForTimeout(1800);
  await inside(tv).locator('h1').click();
  await tv.waitForTimeout(1200);
  expect(await full()).toBe(false);
  await tv.evaluate(() => document.documentElement.requestFullscreen());
  await expect.poll(full).toBe(true);
  // The device was locked. As long as nobody touches it nothing happens. For the browser every evaluate() is a touch that counts
  // for five seconds, so the page does this later and by itself.
  await tv.evaluate(() => {
    const seen = (value: string) => { Object.defineProperty(document, 'visibilityState', { value, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); };
    setTimeout(() => { seen('hidden'); void document.exitFullscreen().then(() => seen('visible')); }, 5500);
  });
  await tv.waitForTimeout(7500);
  expect(await full()).toBe(false);
  await inside(tv).locator('h1').click();
  await expect.poll(full).toBe(true);
  expect(problems).toEqual([]);
});

test('a TV that was loaded again without a touch offers the sound', async ({ browser }) => {
  const { tv, code } = await newTv(browser), max = await join(browser, code, 'Max');
  // As a browser does it that keeps a page silent until it is touched
  await tv.context().addInitScript(() => {
    const real = AudioContext.prototype.resume;
    let touched = false;
    addEventListener('pointerdown', () => { touched = true; }, true);
    Object.defineProperty(AudioContext.prototype, 'state', { get() { return touched ? 'running' : 'suspended'; } });
    AudioContext.prototype.resume = function (this: AudioContext) { return touched ? real.call(this) : Promise.resolve(); };
  });
  await choose(max, 'Schätz mal');
  await inGame(tv);
  await tv.reload();
  await inGame(tv);
  const offer = tv.getByRole('button', { name: 'Für den Ton' });
  await expect(offer).toBeVisible();
  await shot(tv, 'frames-sound');
  await offer.click();
  await expect(offer).toHaveCount(0);
  await tv.waitForTimeout(4000);
  await expect(offer).toHaveCount(0);
  expect(problems).toEqual([]);
});

/** The three games as pages of their own, in the frame of a pretended lobby. Nobody is led there yet (#26). */
import { expect, test, type Browser, type Frame, type Page } from '@playwright/test';
import type { Group, Person, Seat } from '../../sdk/contract';
import { COLORS } from '../../frame/colors';
import { asked, listen, problems, shot } from './helpers';

const NAMES = ['Maximiliane1', 'Ute', 'Papa', 'Opa'], LOOKS = ['owl', 'cat', 'frog', 'bear'];
const person = (i: number): Person => ({ id: `p${i + 1}`, name: NAMES[i]!, color: COLORS[i]!, figure: LOOKS[i]!, picture: 'data:image/svg+xml,%3Csvg/%3E', here: true });
const group = (revision: number, ...who: number[]): Group => ({ revision, host: `p${who[0]! + 1}`, people: who.map(person) });
const seat = (i: number): Seat => ({ person: `p${i + 1}`, key: `key-of-${i}-0123456789`, input: 'phone' });

interface Pretended { said: { t: string; match?: string }[]; open(game: string, start: object): void; group(group: Group, seats: Seat[]): void; close(): void }
const lobbyOf = 'lobby' as unknown as never;
interface Device { page: Page; frame(): Frame; said(what: string): Promise<{ t: string; match?: string }[]>; group(g: Group, seats: Seat[]): Promise<void> }

async function device(browser: Browser, game: string, visit: string, g: Group, who: number | null, size = { width: 360, height: 560 }, language = 'de', shared = 'de'): Promise<Device> {
  const page = listen(await (await browser.newContext(who === null ? { viewport: { width: 1280, height: 720 } } : { viewport: size, screen: size, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })).newPage());
  await page.goto('/lobby');
  const start = { t: 'start', visit, enter: 'menu', mode: 'couch', role: who === null ? 'screen' : 'phone', group: g, seats: who === null ? [] : [seat(who)], language, shared };
  await page.evaluate(([key, id, first]) => (window as unknown as Record<string, Pretended>)[key as string]!.open(id as string, first as object), [lobbyOf, game, start] as const);
  const said = (what: string) => page.evaluate(([key, t]) => (window as unknown as Record<string, Pretended>)[key as string]!.said.filter((m) => m.t === t), [lobbyOf, what] as const);
  await expect.poll(async () => (await said('ready')).length).toBe(1);
  return {
    page, said, frame: () => page.frames().find((f) => f.url().includes('/games/'))!,
    group: (next, seats) => page.evaluate(([key, a, b]) => (window as unknown as Record<string, Pretended>)[key as string]!.group(a as Group, b as Seat[]), [lobbyOf, next, seats] as const),
  };
}

/** Nothing cut off, nothing to scroll, everything to tap is large enough, and the way out lies on nothing */
async function fits({ frame }: Device, what: string): Promise<void> {
  expect(await frame().evaluate(() => {
    const out: string[] = [], root = document.scrollingElement!, bar = document.querySelector('.rounds-bar')?.getBoundingClientRect();
    if (root.scrollWidth > innerWidth || root.scrollHeight > innerHeight) out.push('scrolls');
    document.querySelectorAll<HTMLElement>('.phone h1, .phone p, .phone button, .phone input, .ask-map, .mw-sheet, .rounds-bar').forEach((e) => {
      const r = e.getBoundingClientRect(), name = `${e.className || e.tagName} "${(e.textContent ?? '').slice(0, 25)}"`;
      if (!r.width) return;
      if (r.left < -0.5 || r.top < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) out.push(`cut off: ${name} ${Math.round(r.top)}-${Math.round(r.bottom)}`);
      if (e.tagName === 'BUTTON' && r.height < 47.5) out.push(`too low: ${name}`);
      if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth && e.tagName !== 'INPUT') out.push(`too wide: ${name}`);
      if (bar && !e.classList.contains('rounds-bar') && Math.min(r.right, bar.right) - Math.max(r.left, bar.left) > 1 && Math.min(r.bottom, bar.bottom) - Math.max(r.top, bar.top) > 1) out.push(`below the strip: ${name}`);
    });
    return out;
  }), what).toEqual([]);
}
const tap = (d: Device, name: string | RegExp) => d.frame().getByRole('button', { name }).tap();

test.afterEach(async ({ request }, info) => { if (info.title.includes('new version')) await request.post('/restart?version=e2e', { timeout: 120_000 }); });

test('Meisterwerk: menu, two matches, somebody comes, somebody goes, and back', async ({ browser }) => {
  const visit = `visit-painter-${Date.now()}`, three = group(1, 0, 1, 2), sizes = [{ width: 360, height: 560 }, { width: 384, height: 750 }, { width: 780, height: 360 }];
  const tv = await device(browser, 'painter', visit, three, null), all = await Promise.all(sizes.map((s, i) => device(browser, 'painter', visit, three, i, s))), [max, ute, papa] = all as [Device, Device, Device];
  await expect(tv.frame().getByRole('heading', { name: 'Meisterwerk' })).toBeVisible();
  await expect(tv.frame().getByText('Maximiliane1 sucht aus, was ihr spielt.')).toBeVisible();
  await expect(tv.frame().locator('.couch-seat')).toHaveCount(3);
  await tv.page.waitForTimeout(800);
  await shot(tv.page, 'rounds-menu-tv');
  for (const [i, d] of all.entries()) { await fits(d, `menu ${i}`); await shot(d.page, `rounds-menu-${i}`); }
  await tap(max, 'Los geht');
  await tap(max, 'Verstanden');

  const paint = async (d: Device) => {
    const sheet = d.frame().locator('.mw-sheet'), box = (await sheet.boundingBox())!;
    // The paper takes a stroke once the server has answered. A person is never that quick.
    await expect(async () => {
      await d.page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.2);
      await d.page.mouse.down();
      await d.page.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.6, { steps: 5 });
      await d.page.mouse.up();
      // Where the finger was: nothing is moved by the strip
      expect(await sheet.locator('canvas').first().evaluate((c: HTMLCanvasElement) => {
        const { data, width } = c.getContext('2d')!.getImageData(0, 0, c.width, c.height);
        let least = 1, most = 0;
        data.forEach((v, i) => { if (i % 4 === 3 && v > 0) { const x = (((i - 3) / 4) % width) / width; least = Math.min(least, x); most = Math.max(most, x); } });
        return [Math.round(least * 10), Math.round(most * 10)];
      })).toEqual([2, 8]);
    }).toPass({ timeout: 5000 });
    await tap(d, 'Fertig');
  };
  await max.frame().locator('.mw-easel').waitFor();
  for (const [i, d] of all.entries()) { await fits(d, `paint ${i}`); await shot(d.page, `rounds-paint-${i}`); }
  // The smallest phone has no room for the way out while painting, the others do. A wrong tap costs nothing.
  await expect(max.frame().locator('.rounds-bar')).toHaveCount(0);
  await ute.frame().locator('.rounds-bar').tap();
  await fits(ute, 'really');
  await shot(ute.page, 'rounds-stop');
  await expect(ute.frame().getByRole('button', { name: 'Neu anfangen' })).toHaveCount(0);
  await tap(ute, 'Weiterspielen');
  await paint(ute);
  await ute.frame().evaluate(() => location.reload());
  await expect(ute.frame().getByRole('heading', { name: 'Dein Bild ist fertig' })).toBeVisible();
  expect((await ute.said('hello')).length).toBe(2);

  // Opa comes in the middle, and gets the same thing to paint
  const four = group(2, 0, 1, 2, 3), opa = await device(browser, 'painter', visit, four, 3);
  await opa.frame().locator('.mw-easel').waitFor();
  await expect(tv.frame().locator('[data-player]')).toHaveCount(4);
  // Papa goes. The lobby takes his page away and tells the others.
  await papa.frame().locator('.rounds-bar').tap();
  await tap(papa, 'Andere Spiele');
  await expect.poll(async () => (await papa.said('leave')).length).toBe(1);
  await papa.page.close();
  const left = group(3, 0, 1, 3), here = [max, ute, opa];
  await tv.group(left, []);
  await expect(tv.frame().locator('[data-player]')).toHaveCount(3);
  await paint(max);
  await paint(opa);

  for (let round = 1; round <= 3; round++) {
    if (round > 1) for (const d of here) { await d.frame().locator('.mw-easel').waitFor(); await paint(d); }
    for (let nth = 1; nth <= 3; nth++) {
      await expect(tv.frame().locator('.mw-count')).toContainText(`Bild ${nth} von 3`);
      for (const [i, d] of here.entries()) await d.frame().getByRole('button', { name: String(3 + 2 * i + (nth % 2)), exact: true }).tap();
    }
    await expect(tv.frame().locator('.mw-wall figure')).toHaveCount(3);
    await max.frame().getByRole('button', { name: round < 3 ? 'Nächste Runde' : 'Zum Ergebnis' }).tap({ timeout: 4000 }).catch(() => undefined);
  }
  await expect(max.frame().getByRole('button', { name: 'Nochmal' })).toBeVisible();
  for (const [i, d] of here.entries()) { await fits(d, `end ${i}`); await shot(d.page, `rounds-end-${i}`); }
  // Everybody says the same result, a moment after it is drawn
  const said = () => Promise.all([tv, ...here].map((d) => d.said('result')));
  await expect.poll(async () => (await said()).map((r) => r.length)).toEqual([1, 1, 1, 1]);
  const results = await said();
  expect(new Set(results.map((r) => JSON.stringify(r))).size).toBe(1);
  expect(results[0]![0]).toMatchObject({ rounds: 3, together: false });
  await tap(max, 'Nochmal');
  await expect(tv.frame().getByText('Alle malen dasselbe')).toBeVisible();
  // The host stops in the middle: back in the menu, without a result, with the standing
  await tap(max, 'Verstanden');
  await max.page.setViewportSize({ width: 384, height: 750 });
  await max.frame().locator('.rounds-bar').tap();
  await fits(max, 'really, host');
  await tap(max, 'Neu anfangen');
  await expect(tv.frame().getByText('Maximiliane1 sucht aus')).toBeVisible();
  await expect(tv.frame().locator('.couch-seat span').first()).not.toHaveText('0');
  await tv.page.waitForTimeout(800);
  await shot(tv.page, 'rounds-standing-tv');
  expect(await tv.said('result')).toHaveLength(1);
  // Two are too few, and the menu says so
  await tv.group(group(4, 0, 1), []);
  await max.group(group(4, 0, 1), [seat(0)]);
  await expect(max.frame().getByRole('button', { name: 'Los geht' })).toBeDisabled();
  await expect(tv.frame().getByText('mindestens 3')).toBeVisible();
  await fits(max, 'too few');
  await tap(max, 'Andere Spiele');
  await expect.poll(async () => (await max.said('leave')).length).toBe(1);
  // The TV asks first
  await tv.page.mouse.move(400, 300);
  await tv.frame().getByRole('button', { name: 'Andere Spiele' }).click();
  await tv.frame().getByRole('button', { name: 'Nein' }).click();
  expect(await tv.said('leave')).toHaveLength(0);
  await tv.frame().getByRole('button', { name: 'Andere Spiele' }).click();
  await tv.frame().getByRole('button', { name: 'Ja', exact: true }).click();
  await expect.poll(async () => (await tv.said('leave')).length).toBe(1);
  expect(problems).toEqual([]);
});

test('Wer flunkert? and Schätz mal: every device in its language, and the keyboard finds its place', async ({ browser }) => {
  for (const game of ['bluff', 'guess']) {
    const visit = `visit-${game}-${Date.now()}`, two = group(1, 0, 1);
    const tv = await device(browser, game, visit, two, null, undefined, 'de', 'en'), max = await device(browser, game, visit, two, 0, { width: 384, height: 750 }, 'en', 'en'), ute = await device(browser, game, visit, two, 1, { width: 780, height: 360 }, 'de', 'en');
    await expect(tv.frame().getByText('Maximiliane1 is choosing what you play.')).toBeVisible();
    await expect(ute.frame().getByText('Maximiliane1 sucht aus')).toBeVisible();
    await fits(max, `${game} menu`);
    await fits(ute, `${game} menu, waiting`);
    await tap(max, 'Let’s go');
    await tap(max, 'Got it');
    if (game === 'guess') await Promise.all([max, ute].map((d) => asked(d.frame() as unknown as Page)));
    else await Promise.all([max, ute].map((d) => d.frame().locator('.bluff-write input').waitFor()));
    for (const [i, d] of [max, ute].entries()) { await expect(d.frame().locator('.rounds-bar')).toBeVisible(); await fits(d, `${game} asking ${i}`); await shot(d.page, `rounds-${game}-${i}`); }
    if (game === 'bluff') {
      const form = (await max.frame().locator('.bluff-write').boundingBox())!;
      expect([Math.round(form.y), Math.round(form.y + form.height)]).toEqual([48, 750]);
    }
    await shot(tv.page, `rounds-${game}-tv`);
    for (const d of [tv, max, ute]) await d.page.close();
  }
  expect(problems).toEqual([]);
});

test('a new version in the middle: every page of a game loads itself again, and goes on', async ({ browser }) => {
  const visit = `visit-new-${Date.now()}`, two = group(1, 0, 1), tv = await device(browser, 'bluff', visit, two, null), max = await device(browser, 'bluff', visit, two, 0), ute = await device(browser, 'bluff', visit, two, 1);
  await tap(max, 'Los geht');
  await tap(max, 'Verstanden');
  await max.frame().locator('.bluff-write input').fill('ein alter Hut');
  await tap(max, 'Fertig');
  await expect(tv.frame().locator('[data-player=Maximiliane1]')).toHaveClass(/done/);
  const question = await tv.frame().locator('h1').first().textContent();
  expect((await max.page.request.post('/restart?version=e2e-3', { timeout: 120_000 })).ok()).toBe(true);
  for (const d of [tv, max, ute]) await expect.poll(async () => (await d.said('hello')).length, { timeout: 20_000 }).toBe(2);
  await expect(tv.frame().locator('h1').first()).toHaveText(question!);
  await expect(tv.frame().locator('[data-player=Maximiliane1]')).toHaveClass(/done/);
  await expect(max.frame().getByText('Ein alter Hut')).toBeVisible();
  // Other rules: back in the menu, and told so
  expect((await max.page.request.post('/restart?rules', { timeout: 120_000 })).ok()).toBe(true);
  for (const d of [tv, max, ute]) await expect(d.frame().getByText('Das Spiel ist gerade neu geworden.')).toBeVisible();
  await fits(max, 'renewed');
  expect(problems).toEqual([]);
});

test('without a lobby the page says where the game begins', async ({ page }) => {
  await listen(page).goto('/games/guess/');
  await page.getByRole('button', { name: 'Zur Startseite' }).click();
  await expect(page.getByRole('button', { name: 'Neue Runde' })).toBeVisible();
  const { description } = await page.evaluate(async () => ({ description: await (await fetch('/games/guess/couchgame.json')).json() as { id: string } }));
  expect(description.id).toBe('guess');
});

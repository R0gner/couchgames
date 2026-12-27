import { expect, test, type Browser, type Page } from '@playwright/test';
import { listen, phoneContext, problems, shot } from './helpers';

/** The library of games on its trial page (#32): with pretended groups, without a session */
const address = (view: string, group: string, games: number) => `/library.html#view=${view}&group=${group}&games=${games}`;
/** Every scene from the beginning: only another hash would keep the page */
const open = async (page: Page, view: string, group: string, games = 4): Promise<void> => {
  await page.goto('about:blank');
  await page.goto(address(view, group, games));
  await expect(page.locator('.lb, .phone').first()).toBeVisible();
  await page.evaluate(() => Promise.all(Array.from(document.images, (i) => i.decode().catch(() => undefined))));
};

/**
 * What is wrong with what can be seen: cut off, covered, too small. tv: letters from 3 % of the height, otherwise from 20 pixels.
 * Whatever can be tapped is at least 64 pixels in both directions; on the TV only what fingers and the mouse need as well.
 */
const wrong = (page: Page): Promise<string[]> => page.evaluate(() => {
  const out: string[] = [], w = innerWidth, h = innerHeight, tv = document.documentElement.classList.contains('tv'), root = document.scrollingElement!;
  const smallest = tv ? Math.min(h, w * 9 / 16) * 0.03 : 20, target = tv ? Math.min(h, w * 9 / 16) * 64 / 720 : 64;
  const name = (e: Element) => `${e.tagName}.${e.getAttribute('class') ?? ''} "${(e.textContent ?? '').slice(0, 30)}"`;
  if (root.scrollWidth > w || root.scrollHeight > h) out.push(`scrolls: ${root.scrollWidth}x${root.scrollHeight}`);
  const seen = (e: Element) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
  const texts = Array.from(document.querySelectorAll<HTMLElement>('#app *')).filter((e) => !(e instanceof SVGElement) && seen(e) && Array.from(e.childNodes).some((n) => n.nodeType === 3 && n.textContent!.trim()));
  for (const e of texts) {
    if (parseFloat(getComputedStyle(e).fontSize) < smallest - 0.1) out.push(`small text: ${name(e)} ${getComputedStyle(e).fontSize}`);
    const range = document.createRange();
    range.selectNodeContents(e);
    const r = range.getBoundingClientRect(), box = e.getBoundingClientRect(), hidden = getComputedStyle(e).textOverflow === 'ellipsis';
    if (hidden ? false : r.left < box.left - 1 || r.right > box.right + 1) out.push(`too wide: ${name(e)}`);
    // Only names of people may be shortened
    if (hidden && e.scrollWidth > e.clientWidth + 1 && !e.closest('.lb-name')) out.push(`shortened: ${name(e)}`);
    if (!hidden && (r.left < -0.5 || r.top < -0.5 || r.right > w + 0.5 || r.bottom > h + 0.5)) out.push(`cut off: ${name(e)}`);
  }
  const buttons = Array.from(document.querySelectorAll('#app button, #app .qr')).filter(seen);
  for (const e of buttons) {
    const r = e.getBoundingClientRect();
    if (r.left < -0.5 || r.top < -0.5 || r.right > w + 0.5 || r.bottom > h + 0.5) out.push(`cut off: ${name(e)}`);
    if (r.height < target - 0.5 || r.width < target - 0.5) out.push(`small target: ${name(e)} ${Math.round(r.width)}x${Math.round(r.height)}`);
  }
  // Beside each other: buttons, texts of the open game, headings, pages, code
  const parts = Array.from(document.querySelectorAll('#app button, .lb-shelf h2, .lb-panel, .lb-join, .lb-pager, .lb-in > *, .lb-says, .lb-where, .lb-ways, .lb-few, .lb-first > .qr, .phone h1, .phone h2, .phone p, .lb-qr, .phone .lb-facts, .phone .lb-cover')).filter((e) => seen(e) && !e.closest('.lb-dialog') && !e.matches('.lb-dialog *'))
    .map((e) => ({ e, r: e.getBoundingClientRect() }));
  if (!document.querySelector('.lb-dialog')) parts.forEach((a, i) => parts.slice(i + 1).forEach((b) => {
    if (a.e.contains(b.e) || b.e.contains(a.e)) return;
    // The chosen box is a little larger than its place
    if (a.e.matches('.on') || b.e.matches('.on')) return;
    if (Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left) > 2 && Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top) > 2) out.push(`overlap: ${name(a.e)} and ${name(b.e)}`);
  }));
  // The name of a game stands in its box completely
  document.querySelectorAll('.lb-box > b, .lb-tile > b').forEach((e) => { if (e.getBoundingClientRect().bottom > e.parentElement!.getBoundingClientRect().bottom + 6) out.push(`falls out of its box: ${name(e)}`); });
  document.querySelectorAll('.lb-box > b, .lb-tile > b').forEach((e) => {
    let from = 0;
    for (const word of e.textContent!.split(' ')) {
      const range = document.createRange();
      range.setStart(e.firstChild!, from);
      range.setEnd(e.firstChild!, from += word.length);
      from++;
      if (range.getClientRects().length > 1) out.push(`breaks in a word: ${name(e)}`);
    }
  });
  document.querySelectorAll('.lb-window, .lb-pic').forEach((e) => { if (e.getBoundingClientRect().height < (tv ? Math.min(h, w * 9 / 16) * 0.05 : 40)) out.push(`no picture left: ${name(e.parentElement!)} ${e.getBoundingClientRect().height}`); });
  return out;
});
const fine = async (page: Page, what: string): Promise<void> => { await shot(page, `library-${what}`.replace(/\W+/g, '-')); expect.soft(await wrong(page), what).toEqual([]); };

const GROUPS = ['couch', 'phones', 'mixed', 'eight'], COUNTS = [4, 12, 30];
/** A page with controllers that are only pretended: press() holds a button until the page has seen it */
interface Pads { pads: { buttons: { pressed: boolean }[]; id: string; index: number; mapping: string; axes: number[]; connected: boolean }[] }
const BUTTON = { choose: 0, back: 1, wish: 3, up: 12, down: 13, left: 14, right: 15 };
async function withPads(browser: Browser, count: number): Promise<{ page: Page; press(what: keyof typeof BUTTON, pad?: number): Promise<void> }> {
  const page = listen(await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage());
  await page.addInitScript((n) => {
    const w = window as unknown as Pads;
    w.pads = Array.from({ length: n }, (_, index) => ({ index, id: 'Pretended (STANDARD GAMEPAD)', mapping: 'standard', connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false })) }));
    navigator.getGamepads = () => w.pads as unknown as Gamepad[];
  }, count);
  const frames = () => page.evaluate(() => new Promise<void>((done) => { let n = 3; const next = (): void => { if (n--) requestAnimationFrame(next); else done(); }; next(); }));
  const hold = (what: keyof typeof BUTTON, pad: number, pressed: boolean) => page.evaluate(([b, p, on]) => { (window as unknown as Pads).pads[p]!.buttons[b]!.pressed = on; }, [BUTTON[what], pad, pressed] as const);
  return { page, press: async (what, pad = 0) => { await frames(); await hold(what, pad, true); await frames(); await hold(what, pad, false); await frames(); } };
}
/** What the focus is on: a game, a person or a button of the open game */
const focus = (page: Page): Promise<string> => page.evaluate(() => {
  const all = Array.from(document.querySelectorAll<HTMLElement>('.lb .on'));
  return all.map((e) => (e.dataset.game ? `game ${e.dataset.game}` : e.dataset.person ? `person ${e.dataset.person}` : e.matches('.lb-mode') ? 'mode' : 'go')).join(' + ');
});

test.beforeEach(() => { problems.length = 0; });
test.afterEach(() => { expect(problems).toEqual([]); });

for (const [width, height] of [[1280, 720], [1366, 768], [1280, 960], [1920, 1080], [3840, 2160]] as const) {
  test(`every screen fits on a TV with ${width} x ${height}`, async ({ browser }) => {
    const page = listen(await (await browser.newContext({ viewport: { width, height } })).newPage());
    await open(page, 'tv', 'nobody');
    await fine(page, `tv ${width} nobody`);
    for (const group of GROUPS) for (const games of COUNTS) {
      const what = `tv ${width} ${group} ${games}`;
      await open(page, 'tv', group, games);
      await fine(page, what);
      // Every page of the shelves, and one game that does not fit
      const next = page.getByRole('button', { name: 'Weitere Spiele' });
      for (let i = 2; await next.count() && await next.isEnabled(); i++) { await next.click(); await fine(page, `${what} page ${i}`); }
      const not = page.locator('.lb-box.not').first();
      if (await not.count()) { await not.click(); await fine(page, `${what} not`); }
    }
    await open(page, 'tv', 'couch');
    await page.locator('[data-person=ben]').click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await fine(page, `tv ${width} hand over`);
    await open(page, 'laptop', 'mixed');
    await fine(page, `laptop ${width}`);
  });
}

for (const [width, height] of [[360, 560], [740, 360], [384, 780], [780, 384]] as const) {
  test(`every screen fits on a phone with ${width} x ${height}`, async ({ browser }) => {
    const page = listen(await (await phoneContext(browser, width, height)).newPage());
    const size = `phone ${width}`, quiet = page.getByRole('button', { name: 'Zurück zum Regal' });
    for (const group of GROUPS) for (const games of COUNTS) for (const view of ['host', 'guest']) {
      const what = `${size} ${view} ${group} ${games}`, next = page.getByRole('button', { name: /^(Weitere|Noch)( \d+)? Spiele?$/ });
      await open(page, view, group, games);
      await fine(page, what);
      for (let i = 2; await next.count() && await next.isEnabled(); i++) { await next.tap(); await fine(page, `${what} page ${i}`); }
    }
    for (const group of GROUPS) {
      await open(page, 'host', group, 12);
      const next = page.getByRole('button', { name: /^(Weitere|Noch)( \d+)? Spiele?$/ });
      // Every game, whether it fits or not
      for (;;) {
        for (const id of await page.locator('.lb-tile').evaluateAll((all) => all.map((e) => (e as HTMLElement).dataset.game!))) {
          await page.locator(`[data-game=${id}]`).tap();
          await fine(page, `${size} ${group} game ${id}`);
          await quiet.tap();
        }
        if (!await next.count() || !await next.isEnabled()) break;
        await next.tap();
      }
      await page.locator('.lb-crew').tap();
      await fine(page, `${size} ${group} invite`);
      await page.getByRole('button', { name: 'Jemand anders soll aussuchen' }).tap();
      await fine(page, `${size} ${group} who`);
      await page.locator('.lb-people button').last().tap();
      await fine(page, `${size} ${group} hand over`);
    }
    // The guest has wished already, then takes it back
    await open(page, 'guest', 'couch');
    await page.locator('.lb-tile.mine').tap();
    await expect(page.getByRole('heading', { name: 'Worauf hast du Lust?' })).toBeVisible();
    await fine(page, `${size} guest without a wish`);
    // Back from a game
    await open(page, 'host', 'couch');
    await page.locator('[data-game=rotbox]').tap();
    await page.getByRole('button', { name: /^Los geht/ }).tap();
    await page.getByRole('button').tap();
    await expect(page.getByRole('heading', { name: 'Alle sind wieder da' })).toBeVisible();
    await fine(page, `${size} back`);
  });
}

test('it fits in English as well', async ({ browser }) => {
  const big = listen(await (await browser.newContext({ locale: 'en-GB', viewport: { width: 1280, height: 720 } })).newPage());
  await open(big, 'tv', 'nobody');
  await fine(big, 'english nobody');
  for (const group of GROUPS) { await open(big, 'tv', group, 12); await fine(big, `english ${group}`); }
  for (const [width, height] of [[360, 560], [740, 360]] as const) {
    const context = await browser.newContext({ locale: 'en-GB', viewport: { width, height }, isMobile: true, hasTouch: true }), page = listen(await context.newPage());
    for (const group of GROUPS) for (const view of ['host', 'guest']) { await open(page, view, group, 12); await fine(page, `english ${width} ${view} ${group}`); }
  }
});

/** The one place that has the focus, with a ring around it */
async function at(page: Page): Promise<string> {
  const on = await focus(page);
  expect(on, 'exactly one place has the focus').toMatch(/^(game|person) \S+$|^(go|mode)$/);
  expect(await page.evaluate(() => { const e = document.querySelector('.lb .on')!; return getComputedStyle(e.matches('.lb-seat') ? e.querySelector('.lb-name')! : e).boxShadow; }), `ring around ${on}`).not.toBe('none');
  return on;
}

for (const games of COUNTS) {
  test(`with a controller alone all ${games} games, buttons and people can be reached`, async ({ browser }) => {
    test.setTimeout(90_000);
    const { page, press } = await withPads(browser, 2);
    await open(page, 'tv', 'nobody', games);
    // Whoever presses first is there first, and chooses
    await press('choose', 0);
    await expect(page.locator('.lb-seat')).toHaveCount(1);
    await press('choose', 1);
    await expect(page.locator('.lb-seat')).toHaveCount(2);
    const seen = new Set<string>([await at(page)]), go = async (to: 'up' | 'down' | 'left' | 'right'): Promise<string> => { await press(to); const now = await at(page); seen.add(now); return now; };
    // Row by row: to the right end, over to the open game and back, to the left end, down
    for (let row = 0, now = await at(page); row < 20 && now.startsWith('game'); row++) {
      while (now.startsWith('game')) { const next = await go('right'); if (next === now) break; now = next; }
      if (!now.startsWith('game')) { if (now === 'mode') await go('down'); now = await go('left'); }
      for (let next = await go('left'); next !== now; next = await go('left')) now = next;
      now = await go('down');
    }
    await go('right');
    const all = Array.from(seen);
    expect(all.filter((x) => x.startsWith('game')).length).toBe(games);
    expect(all.filter((x) => x.startsWith('person')).length).toBe(2);
    expect(all).toContain('go');
    // Going there from the middle of a row would open another game, so changing the mode has a button as well
    for (const to of ['up', 'left'] as const) for (let was = ''; was !== await at(page);) { was = await at(page); await press(to); }
    expect(await at(page)).toBe('game rotbox');
    await expect(page.locator('.lb-mode')).toContainText('An diesem Bildschirm');
    await press('wish', 0);
    await expect(page.locator('.lb-mode')).toContainText('Jeder am eigenen Gerät');
  });
}

test('with controllers: wish, hand over the choosing, start, and everybody is back', async ({ browser }) => {
  const { page, press } = await withPads(browser, 2);
  await open(page, 'tv', 'nobody', 4);
  await press('choose', 0);
  await press('choose', 1);
  const rotbox = page.locator('[data-game=rotbox]'), figures = page.locator('.lb-box .lb-wishes .figure');
  await expect(rotbox).toHaveClass(/\bon\b/);
  // Who does not choose can wish, and nothing else
  await press('wish', 1);
  await expect(rotbox.locator('.lb-wishes .figure')).toHaveCount(1);
  await press('right', 1);
  await press('choose', 1);
  await expect(rotbox).toHaveClass(/\bon\b/);
  await expect(page.locator('.lb-says')).toHaveClass(/nudge/);
  await press('wish', 1);
  await expect(figures).toHaveCount(0);
  // To the people, to the other one, and yes
  while (!(await at(page)).startsWith('person')) await press('down');
  const seats = page.locator('.lb-seat');
  await press('left');
  await press('right');
  await expect(seats.nth(1)).toHaveClass(/\bon\b/);
  await press('choose');
  await expect(page.getByRole('dialog')).toBeVisible();
  // Back is no
  await press('back');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(seats.nth(0).locator('.lb-says')).toHaveCount(1);
  await press('choose');
  await press('right');
  await expect(page.locator('.lb-answers .no')).toHaveClass(/\bon\b/);
  await press('left');
  await press('choose');
  await expect(seats.nth(1).locator('.lb-says')).toHaveCount(1);
  await fine(page, 'tv handed over');
  // Now the first one can no longer start anything, and the second one can
  await press('choose', 0);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('.lb')).toBeVisible();
  while (await focus(page) !== 'game rotbox') await press('up', 1);
  await press('choose', 1);
  await expect(page.getByRole('heading')).toContainText('Rotbox');
  await press('choose', 1);
  await expect(page.locator('.lb-go')).toHaveText('Noch einmal');
  await expect(rotbox).toHaveClass(/\bon\b/);
  await expect(rotbox.locator('.lb-tag')).toHaveText('Gerade gespielt');
  await shot(page, 'library-tv-back');
});

test('by keyboard and mouse on a laptop far away: only wishes, the choosing stays with the host', async ({ browser }) => {
  const page = listen(await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage());
  await open(page, 'laptop', 'mixed');
  const cem = page.locator('.lb-box .lb-wishes .figure'), before = await cem.count();
  await page.keyboard.press('KeyW');
  await expect(cem).toHaveCount(before + 1);
  await page.locator('[data-game=painter]').click();
  await expect(page.locator('[data-game=painter] .lb-wishes .figure')).toHaveCount(1);
  await expect(page.locator('[data-game=rotbox]')).toHaveClass(/\bon\b/);
  await page.locator('.lb-go').click();
  await expect(page.locator('.lb-where .nudge')).toHaveCount(1);
  await expect(page.locator('.lb')).toBeVisible();
});

test('on phones: the host changes the mode and hands over, a guest wishes', async ({ browser }) => {
  const host = listen(await (await phoneContext(browser)).newPage());
  await open(host, 'host', 'couch');
  await host.locator('[data-game=rotbox]').tap();
  await expect(host.locator('.lb-pmode')).toContainText('Alle am großen Bildschirm');
  await host.locator('.lb-pmode').tap();
  await expect(host.locator('.lb-pmode')).toContainText('Jeder am eigenen Gerät');
  await host.getByRole('button', { name: 'Zurück zum Regal' }).tap();
  await host.locator('.lb-crew').tap();
  await host.getByRole('button', { name: 'Jemand anders soll aussuchen' }).tap();
  await host.locator('[data-person=dora]').tap();
  await host.getByRole('button', { name: 'Ja, Dora' }).tap();
  // From now on this phone wishes as well
  await expect(host.getByRole('heading', { name: 'Worauf hast du Lust?' })).toBeVisible();
  await host.locator('[data-game=bluff]').tap();
  await expect(host.locator('[data-game=bluff]')).toHaveClass(/\bmine\b/);
  await expect(host.getByRole('heading', { name: 'Dora sieht deinen Wunsch' })).toBeVisible();
});

import { expect, type Page } from '@playwright/test';
import { listen, phoneContext, problems, shot, withPads, looksRight, test } from './helpers';

/** The library of games on its trial page (#32): with pretended groups, without a session */
const address = (view: string, group: string, games: number, last = '') => `/library.html#view=${view}&group=${group}&games=${games}${last ? `&last=${last}` : ''}`;
/** Every scene from the beginning: only another hash would keep the page */
const open = async (page: Page, view: string, group: string, games = 4, last = ''): Promise<void> => {
  await page.goto('about:blank');
  await page.goto(address(view, group, games, last));
  await expect(page.locator('.lb, .phone').first()).toBeVisible();
  await page.evaluate(() => Promise.all(Array.from(document.images, (i) => i.decode().catch(() => undefined))));
};

const fine = async (page: Page, what: string): Promise<void> => { await shot(page, `library-${what}`.replace(/\W+/g, '-')); await looksRight(page, what); };

const GROUPS = ['couch', 'phones', 'mixed', 'eight'], COUNTS = [4, 12, 30];
/** What the focus is on: a game, a person or a button of the open game */
const focus = (page: Page): Promise<string> => page.evaluate(() => {
  const all = Array.from(document.querySelectorAll<HTMLElement>('.lb .on'));
  return all.map((e) => (e.dataset.game ? `game ${e.dataset.game}` : e.dataset.person ? `person ${e.dataset.person}` : e.matches('.lb-mode') ? 'mode' : e.matches('.lb-all') ? 'who' : e.matches('.lb-more') ? 'more' : 'go')).join(' + ');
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
      await open(page, 'tv', group, games, games === 12 ? 'stars' : 'rotbox');
      await expect(page.locator('.lb-box')).toHaveCount(games);
      await fine(page, what);
      const not = page.locator('.lb-box.not').first();
      if (await not.count()) { await not.click(); await fine(page, `${what} not`); }
    }
    await open(page, 'tv', 'couch');
    for (const [person, what] of [['dora', 'with a phone'], ['ben', 'other'], ['ada', 'me']] as const) {
      await page.locator(`[data-person=${person}]`).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await fine(page, `tv ${width} ${what}`);
      if (what !== 'me') await page.getByRole('button', { name: 'Zurück' }).click();
    }
    await page.getByRole('button', { name: 'Name ändern' }).click();
    await fine(page, `tv ${width} name`);
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Einstellungen' }).click();
    await fine(page, `tv ${width} settings`);
    await open(page, 'laptop', 'mixed');
    await fine(page, `laptop ${width}`);
    // Everybody at once, three of them sit out
    for (const group of ['couch', 'mixed', 'eight']) {
      await open(page, 'tv', group);
      await page.locator('.lb-all').click();
      await fine(page, `tv ${width} ${group} who plays`);
      for (const person of group === 'eight' ? ['ben', 'maximiliane', 'gustav-adolf'] : ['dora']) {
        await page.locator(`.lb-card[data-person=${person}]`).click();
        await page.getByRole('button', { name: / macht Pause$/ }).click();
        await expect(page.locator(`.lb-card[data-person=${person}]`)).toContainText('macht Pause');
      }
      await fine(page, `tv ${width} ${group} some sit out`);
      await page.getByRole('dialog').getByRole('button', { name: 'Zurück' }).click();
      await fine(page, `tv ${width} ${group} sofa`);
    }
    await page.locator('.lb-seat[data-person=gustav-adolf]').click();
    await fine(page, `tv ${width} sits out`);
    await page.getByRole('button', { name: 'Entfernen' }).click();
    await fine(page, `tv ${width} remove`);
  });
}

for (const [width, height] of [[360, 560], [740, 360], [384, 780], [780, 384]] as const) {
  test(`every screen fits on a phone with ${width} x ${height}`, async ({ browser }) => {
    const page = listen(await (await phoneContext(browser, width, height)).newPage());
    const size = `phone ${width}`, quiet = page.getByRole('button', { name: 'Andere Spiele' });
    for (const group of GROUPS) for (const games of COUNTS) for (const view of ['host', 'guest']) {
      const what = `${size} ${view} ${group} ${games}`;
      await open(page, view, group, games, games === 12 ? 'stars' : 'rotbox');
      await expect(page.locator('.lb-tile')).toHaveCount(games);
      await fine(page, what);
    }
    for (const group of GROUPS) {
      await open(page, 'host', group, 12);
      expect(await page.locator('.lb-there').evaluate((e) => e.getBoundingClientRect().right - Math.max(...Array.from(e.querySelectorAll('.figure'), (f) => f.getBoundingClientRect().right))), 'all figures are inside of their button').toBeGreaterThanOrEqual(8);
      // Every game, whether it fits or not
      for (const id of await page.locator('.lb-tile').evaluateAll((all) => all.map((e) => (e as HTMLElement).dataset.game!))) {
        await page.locator(`[data-game=${id}]`).tap();
        await fine(page, `${size} ${group} game ${id}`);
        await quiet.tap();
      }
      // Whoever comes back from a game, a person or the invitation is where they were in the list
      const shelf = page.locator('.lb-choose'), lastId = await page.locator('.lb-tile').last().getAttribute('data-game'), back = page.getByRole('button', { name: 'Zurück', exact: true });
      const where = () => shelf.evaluate((e) => e.scrollTop);
      await shelf.evaluate((e) => { e.scrollTop = e.scrollHeight; });
      const before = await where();
      expect(before).toBeGreaterThan(0);
      await page.locator(`[data-game=${lastId}]`).tap();
      await quiet.tap();
      expect(await where()).toBe(before);
      // A little down the row with the people is still there. A tap of Playwright would scroll all of it into the picture first
      await shelf.evaluate((e) => { e.scrollTop = 20; });
      await page.locator('.lb-there').evaluate((e: HTMLElement) => e.click());
      await page.locator('.lb-card').last().tap();
      await back.tap();
      await back.tap();
      expect(await where()).toBe(20);
      await page.locator('.lb-ask').evaluate((e: HTMLElement) => e.click());
      await back.tap();
      expect(await where()).toBe(20);
      await shelf.evaluate((e) => { e.scrollTop = 0; });
      await page.locator('.lb-ask').tap();
      await fine(page, `${size} ${group} invite`);
      await back.tap();
      await page.locator('.lb-there').tap();
      await fine(page, `${size} ${group} who`);
      await page.locator('.lb-card').last().tap();
      await fine(page, `${size} ${group} person`);
      await page.getByRole('button', { name: / macht Pause$/ }).tap();
      await fine(page, `${size} ${group} one sits out`);
      await page.locator('.lb-card').last().tap();
      await fine(page, `${size} ${group} person sits out`);
      await page.getByRole('button', { name: 'Entfernen' }).tap();
      await fine(page, `${size} ${group} remove`);
      await page.getByRole('button', { name: 'Nein' }).tap();
      await back.tap();
      await back.tap();
      await fine(page, `${size} ${group} shelf while one sits out`);
      await page.locator('.lb-there').tap();
      await page.locator('.lb-card').first().tap();
      await fine(page, `${size} ${group} the host`);
      await page.getByRole('button', { name: 'Pause machen' }).tap();
      await fine(page, `${size} ${group} the host sits out`);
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
    await expect(page.locator('[data-game=rotbox] .lb-flag')).toHaveText('Zuletzt gewählt');
    await fine(page, `${size} back shelf`);
  });
}

test('it fits in English as well', async ({ browser }) => {
  for (const [width, height] of [[1280, 720], [1920, 1080]] as const) {
    const big = listen(await (await browser.newContext({ locale: 'en-GB', viewport: { width, height } })).newPage());
    await open(big, 'tv', 'nobody');
    await fine(big, `english ${width} nobody`);
    for (const group of GROUPS) for (const [games, last] of [[4, 'rotbox'], [12, 'stars']] as const) {
      await open(big, 'tv', group, games, last);
      await fine(big, `english ${width} ${group} ${games}`);
    }
    await open(big, 'tv', 'eight');
    await big.locator('.lb-all').click();
    for (const person of ['ben', 'gustav-adolf']) { await big.locator(`.lb-card[data-person=${person}]`).click(); await big.getByRole('button', { name: / takes a break$/ }).click(); }
    await fine(big, `english ${width} who plays`);
    await big.getByRole('dialog').getByRole('button', { name: 'Back' }).click();
    await fine(big, `english ${width} sofa`);
    await open(big, 'laptop', 'mixed', 12, 'rotbox');
    await fine(big, `english ${width} laptop`);
  }
  for (const [width, height] of [[360, 560], [740, 360]] as const) {
    const context = await browser.newContext({ locale: 'en-GB', viewport: { width, height }, isMobile: true, hasTouch: true }), page = listen(await context.newPage());
    for (const group of GROUPS) for (const view of ['host', 'guest']) { await open(page, view, group, 12, 'rotbox'); await fine(page, `english ${width} ${view} ${group}`); }
    await open(page, 'host', 'eight');
    await page.locator('.lb-there').tap();
    await page.locator('.lb-card').last().tap();
    await fine(page, `english ${width} person`);
    await page.getByRole('button', { name: / takes a break$/ }).tap();
    await fine(page, `english ${width} who plays`);
  }
});

/** The one place that has the focus, with a ring around it */
async function at(page: Page): Promise<string> {
  const on = await focus(page);
  expect(on, 'exactly one place has the focus').toMatch(/^(game|person) \S+$|^(go|mode|more|who)$/);
  expect(await page.evaluate(() => { const e = document.querySelector('.lb .on')!; return getComputedStyle(e.matches('.lb-seat') ? e.querySelector('.lb-name')! : e).boxShadow; }), `ring around ${on}`).not.toBe('none');
  return on;
}

for (const games of COUNTS) {
  test(`with a controller alone all ${games} games, buttons and people can be reached`, async ({ browser }) => {
    test.setTimeout(90_000);
    const { page, press } = await withPads(browser, 2);
    await open(page, 'tv', 'nobody', games);
    // Whoever presses first is there first, and chooses
    for (const pad of [0, 1]) { await press('choose', pad); await expect(page.locator('.lb-seat')).toHaveCount(pad + 1); }
    // Once more, and they are who they are
    for (const pad of [0, 1]) await press('choose', pad);
    await expect(page.locator('.lb-seat.choosing')).toHaveCount(0);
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
    // The settings are above the buttons
    const until = async (to: 'up' | 'right', there: RegExp) => { for (let i = 0; i < 60 && !there.test(await at(page)); i++) await press(to); expect(await at(page)).toMatch(there); };
    await until('up', /^game/);
    await until('right', /^(go|mode|more)$/);
    await until('up', /^more$/);
    await press('left');
    expect(await at(page)).toBe('who');
    await press('right');
    expect(await at(page)).toBe('more');
    await press('choose');
    await expect(page.getByRole('dialog')).toContainText('Einstellungen');
    await press('back');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    // Past the way to everybody
    await press('left');
    await press('left');
    // Going there from the middle of a row would open another game, so changing the mode has a button as well
    for (const to of ['up', 'left'] as const) for (let was = ''; was !== await at(page);) { was = await at(page); await press(to); }
    expect(await at(page)).toBe('game rotbox');
    await expect(page.locator('.lb-mode')).toContainText('An diesem Bildschirm');
    await press('wish', 0);
    await expect(page.locator('.lb-mode')).toContainText('Jeder am eigenen Gerät');
  });
}

test('with controllers: wish, hand over the choosing, start, and everybody is back', async ({ browser }) => {
  const { page, press, begin } = await withPads(browser, 2);
  await open(page, 'tv', 'nobody', 4);
  for (const pad of [0, 1]) for (let i = 0; i < 2; i++) await press('choose', pad);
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
  await press('up');
  await expect(page.locator('.lb-list .no')).toHaveClass(/\bon\b/);
  await press('down');
  await expect(page.locator('.lb-list .on')).toHaveText(/ soll aussuchen$/);
  await press('choose');
  await expect(seats.nth(1).locator('.lb-says')).toHaveCount(1);
  await fine(page, 'tv handed over');
  // Now the first one can no longer start anything, and the second one can
  await press('choose', 0);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('.lb')).toBeVisible();
  while (await focus(page) !== 'game rotbox') await press('up', 1);
  // Right after a dialog it takes no press
  await page.locator('.lb-go:not([aria-disabled])').waitFor();
  await begin(1, 2000);
  await expect(page.getByRole('heading')).toContainText('Rotbox');
  await press('choose', 1);
  await expect(page.locator('.lb-go')).toContainText('Noch einmal');
  await expect(rotbox).toHaveClass(/\bon\b/);
  await expect(rotbox.locator('.lb-tag')).toHaveText('Zuletzt gewählt');
  await fine(page, 'tv back');
  await shot(page, 'library-tv-back');
});

test('by keyboard and mouse on a laptop far away: only wishes, the choosing stays with the host', async ({ browser }) => {
  const page = listen(await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage());
  await open(page, 'laptop', 'mixed');
  await expect(page.locator('.lb-go')).toHaveCount(0);
  await expect(page.locator('button.lb-mode')).toHaveCount(0);
  await expect(page.locator('.lb-who')).toContainText('Ada sucht aus');
  await expect(page.locator('.lb-wish')).toContainText('Will ich auch');
  await expect(page.locator('[data-game=rotbox] .lb-tag')).toHaveText('Ada schaut');
  await fine(page, 'laptop guest');
  const cem = page.locator('.lb-box .lb-wishes .figure'), before = await cem.count();
  await page.keyboard.press('KeyW');
  await expect(cem).toHaveCount(before + 1);
  await expect(page.locator('.lb-wish')).toHaveClass(/\bmine\b/);
  await expect(page.locator('.lb-wish')).toContainText('Dein Wunsch');
  await expect(page.locator('.lb-who')).toContainText('Ada sieht deinen Wunsch');
  await expect(page.locator('[data-game=rotbox]')).toHaveClass(/\bmine\b/);
  await expect(page.locator('[data-game=rotbox] .lb-tag')).toHaveText('Dein Wunsch');
  await fine(page, 'laptop wished');
  await page.locator('.lb-wish').click();
  await expect(cem).toHaveCount(before);
  await expect(page.locator('.lb-who')).toContainText('Ada sucht aus');
  await page.locator('[data-game=painter]').click();
  await expect(page.locator('[data-game=painter] .lb-wishes .figure')).toHaveCount(1);
  await expect(page.locator('[data-game=painter]')).toHaveClass(/\bmine\b/);
  await expect(page.locator('[data-game=rotbox]')).toHaveClass(/\bon\b/);
  await expect(page.locator('[data-game=rotbox] .lb-tag')).toHaveText('Ada schaut');
  await page.keyboard.press('Enter');
  await expect(page.locator('.lb-where .nudge')).toHaveCount(1);
  await expect(page.locator('.lb-who.nudge')).toHaveCount(1);
  await expect(page.locator('.lb')).toBeVisible();
});

test('on phones: the host changes the mode and hands over, a guest wishes', async ({ browser }) => {
  const host = listen(await (await phoneContext(browser)).newPage());
  await open(host, 'host', 'couch');
  await host.locator('[data-game=rotbox]').tap();
  await expect(host.locator('.lb-pmode')).toContainText('Alle am großen Bildschirm');
  await host.locator('.lb-pmode').tap();
  await expect(host.locator('.lb-pmode')).toContainText('Jeder am eigenen Gerät');
  await host.getByRole('button', { name: 'Andere Spiele' }).tap();
  await host.locator('.lb-there').tap();
  await host.locator('[data-person=dora]').tap();
  await host.getByRole('button', { name: 'Dora soll aussuchen' }).tap();
  // From now on this phone wishes as well
  await expect(host.getByRole('heading', { name: 'Worauf hast du Lust?' })).toBeVisible();
  await host.locator('[data-game=bluff]').tap();
  await expect(host.locator('[data-game=bluff]')).toHaveClass(/\bmine\b/);
  await expect(host.getByRole('heading', { name: 'Dora sieht deinen Wunsch' })).toBeVisible();
});

for (const games of [12, 30] as const) {
  test(`with a controller through all ${games} games: the focused box stays inside the shelf area, down to the sofa and back to the top`, async ({ browser }) => {
    const { page, press } = await withPads(browser, 1);
    await open(page, 'tv', 'nobody', games);
    await press('choose', 0);
    await press('choose', 0);
    await expect(page.locator('.lb-seat.choosing')).toHaveCount(0);
    const insideArea = () => page.evaluate(() => {
      const area = document.querySelector('.lb-shelves')!.getBoundingClientRect();
      const box = document.querySelector('.lb-box.on');
      if (!box) return false;
      const r = box.getBoundingClientRect();
      const row = box.closest('.lb-row')!, shelf = row.closest('.lb-shelf')!;
      const head = shelf.querySelector('.lb-row') === row ? shelf.querySelector('h2')!.getBoundingClientRect() : null;
      return r.top >= area.top - 1 && r.bottom <= area.bottom + 1 && (!head || head.top >= area.top - 1);
    });
    const rows = await page.locator('.lb-row').count();
    await expect.poll(insideArea).toBe(true);
    for (let i = 1; i < rows; i++) {
      await press('down');
      await expect.poll(insideArea).toBe(true);
    }
    // One more down goes to the sofa
    await press('down');
    await expect(page.locator('.lb-seat.on')).toHaveCount(1);
    // And back up to the very top
    await press('up');
    await expect.poll(insideArea).toBe(true);
    for (let i = 1; i < rows; i++) {
      await press('up');
      await expect.poll(insideArea).toBe(true);
    }
    await expect.poll(() => page.locator('.lb-shelves').evaluate((e) => e.scrollTop)).toBe(0);
  });
}

test('scrolling the TV shelf with the mouse wheel keeps the choice, and the next press brings it back', async ({ browser }) => {
  const { page, press } = await withPads(browser, 1);
  await open(page, 'tv', 'nobody', 30);
  await press('choose', 0);
  await press('choose', 0);
  await expect(page.locator('.lb-seat.choosing')).toHaveCount(0);
  const first = await page.locator('.lb-box.on').getAttribute('data-game');
  const box = (await page.locator('.lb-shelves').boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.wheel(0, 700);
  await expect.poll(() => page.locator('.lb-shelves').evaluate((e) => e.scrollTop)).toBeGreaterThan(200);
  // Scrolling alone does not change what is chosen
  await expect(page.locator('.lb-box.on')).toHaveAttribute('data-game', first!);
  await expect(page.locator('.lb-panel')).toHaveAttribute('data-open', first!);
  // The next press moves on from the focused game and brings it back into view
  await press('down');
  await expect(page.locator('.lb-box.on')).not.toHaveAttribute('data-game', first!);
  await expect.poll(() => page.evaluate(() => {
    const area = document.querySelector('.lb-shelves')!.getBoundingClientRect();
    const r = document.querySelector('.lb-box.on')!.getBoundingClientRect();
    return r.top >= area.top - 1 && r.bottom <= area.bottom + 1;
  })).toBe(true);
});

const SWITCH = 'Pro Controller (STANDARD GAMEPAD Vendor: 057e Product: 2009)';
/** Place and letter of every button that a hint shows */
const hints = (page: Page, within = '.lb'): Promise<string[]> => page.locator(`${within} [data-button]`).evaluateAll((all) => all.map((e) => `${(e as SVGElement).dataset.button} ${(e as SVGElement).dataset.letter}`));

test('the hints with their letters fit as well', async ({ browser }) => {
  for (const [width, height] of [[1280, 720], [1280, 960]] as const) {
    const page = listen(await (await browser.newContext({ viewport: { width, height } })).newPage());
    // Those of the pretended groups
    await page.addInitScript((id) => {
      const list = Array.from({ length: 110 }, (_, index) => (index < 100 ? null : { index, id, mapping: 'standard', connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false })) }));
      navigator.getGamepads = () => list as unknown as Gamepad[];
    }, SWITCH);
    for (const view of ['tv', 'laptop']) for (const group of GROUPS) {
      await open(page, view, group, 12);
      await fine(page, `letters ${view} ${width} ${group}`);
    }
    await open(page, 'tv', 'couch');
    expect(await hints(page)).toContain('lower B');
    // The longest word on the large button
    await open(page, 'tv', 'couch', 12, 'rotbox');
    await expect(page.locator('.lb-go')).toContainText('Noch einmal');
    await fine(page, `letters again ${width}`);
    // In one line, and not up to the edge
    expect(await page.locator('.lb-go').evaluate((e) => { const all = e.getBoundingClientRect(), key = e.querySelector('.lb-with')!.getBoundingClientRect(), word = e.querySelector('span')!; return [all.right - key.right > 8, word.getBoundingClientRect().height < 1.8 * parseFloat(getComputedStyle(word).fontSize)]; })).toEqual([true, true]);
  }
});

test('with a Nintendo controller: the lower button begins and the left one goes back, and that is what stands there', async ({ browser }) => {
  const { page, press, begin } = await withPads(browser, 2, SWITCH);
  await open(page, 'tv', 'nobody', 4);
  await press('choose', 0);
  expect(await hints(page, '.lb-seat')).toEqual(['lower B']);
  await fine(page, 'letters choosing');
  // The one on the right is what people of this controller are used to: it chooses too
  await press('rightOne', 0);
  await expect(page.locator('.lb-seat.choosing')).toHaveCount(0);
  await press('choose', 1);
  await press('choose', 1);
  expect(await hints(page, '.lb-go')).toEqual(['lower B']);
  expect(await hints(page, '.lb-hint.me')).toEqual(['left Y']);
  await press('back', 1);
  await expect(page.getByRole('dialog')).toContainText('Figur');
  await press('back', 1);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  // Start: the settings of whoever chooses, and away again
  await press('menu');
  await expect(page.getByRole('dialog')).toContainText('Einstellungen');
  await press('menu');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  // Going back from the shelves asks, with staying selected, and going back again stays
  await press('back');
  await expect(page.locator('.lb-dialog .on')).toHaveText('Hier bleiben');
  await press('back');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('.lb-seat')).toHaveCount(2);
  // Right after a dialog it takes no press
  await page.locator('.lb-go:not([aria-disabled])').waitFor();
  await begin(0, 1500);
  await expect(page.locator('.lb')).toHaveCount(0);
});

test('with any other controller the right button goes back as well, and never leaves with one press', async ({ browser }) => {
  const { page, press } = await withPads(browser, 1, 'Xbox 360 Controller (XInput STANDARD GAMEPAD)');
  await open(page, 'tv', 'nobody', 4);
  for (let i = 0; i < 2; i++) await press('choose');
  expect(await hints(page, '.lb-go')).toEqual(['lower A']);
  await press('rightOne');
  await expect(page.locator('.lb-dialog .on')).toHaveText('Hier bleiben');
  await press('rightOne');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('.lb-seat')).toHaveCount(1);
});

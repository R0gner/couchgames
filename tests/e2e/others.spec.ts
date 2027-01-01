/** A game from another address, the template of the SDK: in the library, in its frame, back again, and from its own page into the lobby (#27, #29) */
import { expect, type Page } from '@playwright/test';
import { inGame, inside, join, listen, phoneContext, problems, readyToPlay, shot, withPads, looksRight, test, theirs } from './helpers';

const publish = async (page: Page, version: string) => expect((await page.request.post(`/restart?version=${version}`, { timeout: 120_000 })).ok()).toBe(true);
test.beforeAll(async ({ browser }) => { const page = await browser.newPage(); await publish(page, 'e2e-others'); await page.close(); });
test.afterAll(async ({ browser }) => { const page = await browser.newPage(); await publish(page, 'e2e'); await page.close(); });
test.beforeEach(() => { problems.length = 0; });
test.afterEach(() => { expect(problems).toEqual([]); });

const open = (page: Page) => expect(page.locator('.lb-panel')).toHaveAttribute('data-open', 'mygame');

test('two with controllers begin it from its link, play, load the page again, and come back', async ({ browser }) => {
  const on = await withPads(browser, 2), { page: tv, press, begin } = on;
  await tv.addInitScript(() => { if (window !== window.top) addEventListener('message', (e) => { const m = e.data as { t?: string; seats?: unknown }; if (m.t === 'start') (window as unknown as { seats: unknown }).seats = m.seats; }); });
  // Right into a new round: nobody has to tap anything on the TV
  await tv.goto('/#play=mygame');
  await expect(tv.locator('.lb-code')).toBeVisible();
  await expect(tv).toHaveURL(/#tv-[A-Z]{4}$/);
  const code = (await tv.locator('.lb-code').textContent())!;
  for (const pad of [0, 1]) { await press('choose', pad); await expect(tv.locator('.lb-seat')).toHaveCount(pad + 1); }
  await open(tv);
  await expect(tv.locator('.lb-panel')).toContainText('Münzen');
  await tv.waitForTimeout(400);
  await looksRight(tv);
  await shot(tv, 'others-library');
  // Loading again is the same round, not another one
  await tv.reload();
  // Two of the same kind
  await theirs({ page: tv, press }, 0);
  await expect(tv.locator('.lb-code')).toHaveText(code);
  await open(tv);

  await begin();
  await inGame(tv);
  const game = inside(tv);
  await expect(tv.locator('iframe.visit')).toHaveAttribute('title', 'Münzen');
  expect(new URL(tv.frames()[1]!.url()).origin).not.toBe(new URL(tv.url()).origin);
  await expect(game.getByRole('heading', { name: 'Münzen' })).toBeVisible();
  // The game knows which buttons to draw before one is pressed in its frame
  expect(await tv.frames()[1]!.evaluate(() => (window as unknown as { seats: { pad: number; padId: string }[] }).seats.map((s) => [s.pad, s.padId]))).toEqual([[0, 'Pretended (STANDARD GAMEPAD)'], [1, 'Pretended (STANDARD GAMEPAD)']]);
  await expect(game.locator('.people img')).toHaveCount(2);
  // It has chosen that itself. It may only do so while its frame has the focus, otherwise the browser complains and `problems` has it.
  await expect(game.locator('button').first()).toBeFocused();
  await expect.poll(() => game.locator('.people img').first().evaluate((e: HTMLImageElement) => e.naturalWidth)).toBeGreaterThan(0);
  await shot(tv, 'others-menu');
  await readyToPlay(on, 0, 1);
  await shot(tv, 'others-game');
  await tv.reload();
  await inGame(tv);
  await theirs({ page: tv, press }, 0);
  await expect(game.getByRole('heading', { name: 'Münzen' })).toBeVisible();
  // The way back: the game says so, the lobby asks, all of it by controller
  await press('back');
  await expect(tv.getByRole('heading', { name: 'Für alle aufhören?' })).toBeVisible();
  await shot(tv, 'others-stop');
  await press('down');
  await press('choose');
  await expect(tv.locator('iframe')).toHaveCount(0);
  await expect(tv.locator('.lb-code')).toHaveText(code);
  await expect(tv.locator('.lb-seat')).toHaveCount(2);
});

for (const locale of ['de-DE', 'en-GB']) test(`the code over a game stays in the corner that is promised to the games, ${locale}`, async ({ browser }) => {
  const tv = listen(await (await browser.newContext({ locale, viewport: { width: 1280, height: 720 } })).newPage());
  await tv.goto('/#play=mygame');
  const code = (await tv.locator('.lb-code').textContent())!, phones: Page[] = [];
  for (const name of ['Ada', 'Ben']) {
    const p = listen(await (await browser.newContext({ locale, viewport: { width: 360, height: 560 }, isMobile: true, hasTouch: true })).newPage());
    await p.goto(`/#${code}`);
    await p.locator('#name').fill(name);
    await p.locator('.form .button').first().tap();
    await p.locator('.figures .mine').tap();
    await expect(p.locator('.figures')).toHaveCount(0);
    phones.push(p);
  }
  await phones[0]!.locator('[data-game=mygame]').tap();
  await phones[0]!.getByRole('button', { name: /^(Los geht|Let’s go)/ }).tap();
  await inGame(tv);
  await expect(tv.locator('html')).toHaveAttribute('lang', locale.slice(0, 2));
  await expect(tv.locator('.late')).toHaveText(code);
  // The widest code there can be
  await tv.evaluate(() => { document.querySelector('.late')!.textContent = 'WWWW'; });
  for (const [width, height] of [[1280, 720], [1366, 768], [1920, 1080]] as const) {
    await tv.setViewportSize({ width, height });
    const { left, right, bottom, size } = await tv.evaluate(() => { const r = document.querySelector('.late')!.getBoundingClientRect(); return { left: r.left / innerWidth, right: r.right / innerWidth, bottom: r.bottom / innerHeight, size: parseFloat(getComputedStyle(document.querySelector('.late')!).fontSize) / innerHeight }; }), what = `${width} x ${height}`;
    console.log(what, JSON.stringify({ left, right, bottom, size }));
    // docs/platform.md: the last 12 % of the width, down to 7 % of the height
    expect(left, what).toBeGreaterThanOrEqual(0.88);
    expect(right, what).toBeLessThanOrEqual(1);
    expect(bottom, what).toBeLessThanOrEqual(0.07);
    // And it can still be read from the couch
    expect(size, what).toBeGreaterThanOrEqual(0.025);
  }
  await shot(tv, `others-code-${locale}`);
});

test('the code over a game can be hidden and brought back: by key, by click and in the menu, and the device remembers it', async ({ browser }) => {
  const { page: tv, press, begin } = await withPads(browser, 2);
  await tv.goto('/#play=mygame');
  const lobbyCode = tv.locator('.lb-code');
  await expect(lobbyCode).toBeVisible();
  const code = (await lobbyCode.textContent())!;
  for (const pad of [0, 1]) {
    await press('choose', pad);
    await expect(tv.locator('.lb-seat')).toHaveCount(pad + 1);
    await press('choose', pad);
    await expect(tv.locator('.lb-seat.choosing')).toHaveCount(0);
  }
  await open(tv);
  await begin();
  await inGame(tv);
  const late = tv.locator('.late'), first = inside(tv).locator('button').first();
  await expect(first).toBeFocused();
  await expect(late).toHaveText(code);
  await looksRight(tv, 'the code over a game');
  // The frame has the focus, so the game gets the key and passes it on
  await tv.keyboard.press('h');
  await expect(late).toHaveCount(0);
  await tv.keyboard.press('h');
  await expect(late).toBeVisible();
  // The keys still belong to the game after a click
  await late.click();
  await expect(late).toHaveCount(0);
  await expect(tv.locator('iframe')).toBeFocused();
  await tv.reload();
  await inGame(tv);
  await theirs({ page: tv, press }, 0);
  await expect(first).toBeFocused();
  await expect(late).toHaveCount(0);
  await press('back');
  await expect(tv.locator('.code-card b')).toHaveText(code);
  await expect(tv.locator('.code-card .qr')).toHaveAttribute('data-address', new RegExp(`#${code}$`));
  await looksRight(tv, 'the menu of the lobby');
  await shot(tv, 'others-menu-code');
  await press('up');
  await expect(tv.getByRole('button', { name: 'Code einblenden', exact: true })).toBeFocused();
  await press('choose');
  await expect(tv.getByRole('button', { name: 'Code ausblenden', exact: true })).toBeFocused();
  await press('back');
  await expect(late).toBeVisible();
});

for (const slow of [false, true]) test(`whoever holds a direction for a second does not jump back to the first answer${slow ? ', with pictures that take 0.35 s' : ''}`, async ({ browser }) => {
  const { page: tv, press, begin } = await withPads(browser, 2);
  await tv.goto('/#play=mygame');
  await expect(tv.locator('.lb-code')).toBeVisible();
  for (const pad of [0, 1]) {
    await press('choose', pad);
    await expect(tv.locator('.lb-seat')).toHaveCount(pad + 1);
    await press('choose', pad);
    await expect(tv.locator('.lb-seat.choosing')).toHaveCount(0);
  }
  await open(tv);
  await begin();
  await inGame(tv);
  await expect(inside(tv).locator('button').first()).toBeFocused();
  await press('back');
  const goOn = tv.getByRole('button', { name: 'Weiterspielen' }), stop = tv.getByRole('button', { name: 'Ja, aufhören' }), last = tv.getByRole('button', { name: 'Code ausblenden', exact: true });
  await expect(goOn).toBeFocused();
  if (slow) await tv.evaluate(() => { window.requestAnimationFrame = (does) => window.setTimeout(() => does(performance.now()), 350); });
  // The cross, the stick and the key: away from the first answer and back again, a second each, and two with slow pictures, so that it certainly comes again. Between them it is let go.
  const hold = async (does: (on: boolean) => Promise<void>): Promise<void> => { await does(true); await tv.waitForTimeout(slow ? 2000 : 1000); await does(false); await tv.waitForTimeout(slow ? 800 : 100); };
  const set = (button: number, y: number) => (on: boolean) => tv.evaluate(([b, to, is]) => { const p = (window as unknown as { pads: { buttons: { pressed: boolean }[]; axes: number[] }[] }).pads[0]!; if (b) p.buttons[b]!.pressed = is; else p.axes[1] = is ? to : 0; }, [button, y, on] as const);
  const key = (name: string) => async (on: boolean) => { if (!on) { await tv.keyboard.up(name); return; } for (let i = 0; i < 4; i++) await tv.keyboard.down(name); };
  for (const [down, up] of [[set(13, 0), set(12, 0)], [set(0, 1), set(0, -1)], [key('ArrowDown'), key('ArrowUp')]] as const) {
    await hold(down);
    await expect(last).toBeFocused();
    await hold(up);
    await expect(goOn).toBeFocused();
  }
  // A new press at the end goes around: past the code, to the last answer. By key: with slow pictures a short press of a controller is a held one.
  await tv.keyboard.press('ArrowUp');
  await expect(last).toBeFocused();
  await tv.keyboard.press('ArrowUp');
  await expect(stop).toBeFocused();
  await press('choose');
  await expect(tv.locator('iframe')).toHaveCount(0);
});

test('on phones: it stands on the shelf with its icon, and its link leads back into the round', async ({ browser }) => {
  const { page: tv } = await withPads(browser, 0);
  await tv.goto('/#play=nothing');
  await tv.getByRole('button', { name: 'Neue Runde' }).click();
  const max = await join(browser, (await tv.locator('.lb-code').textContent())!, 'Max'), icon = max.locator('[data-game=mygame] img');
  await expect.poll(() => icon.evaluate((e: HTMLImageElement) => e.naturalWidth)).toBeGreaterThan(0);
  await looksRight(max);
  await shot(max, 'others-phone');
  // The page of the game was open on the phone of the host
  await max.goto('about:blank');
  await max.goto('/#play=mygame');
  await open(tv);
  await expect(max.getByRole('heading', { name: 'Münzen' })).toBeVisible();
  await looksRight(max);
  await shot(max, 'others-phone-open');
  // Whoever is in no round sees where one begins
  const other = listen(await (await phoneContext(browser)).newPage());
  await other.goto('/#play=mygame');
  await expect(other.getByText('Welchen Code')).toBeVisible();
});

/** Several fingers on one phone. Points are in pixels of the page, as it is held upright or lying. */
async function fingersOn(page: Page) {
  const cdp = await page.context().newCDPSession(page), down = new Map<number, { x: number; y: number }>();
  const say = (type: 'touchStart' | 'touchMove') => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: Array.from(down, ([id, p]) => ({ id, ...p })) });
  return {
    put: async (id: number, x: number, y: number) => { const moves = down.has(id); down.set(id, { x, y }); await say(moves ? 'touchMove' : 'touchStart'); },
    // Whoever is in the list of a touchEnd is lifted, everybody else stays
    lift: async (id: number) => { const p = down.get(id)!; down.delete(id); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [{ id, ...p }] }); },
  };
}
const middleOf = async (page: Page, selector: string): Promise<[number, number]> => { const b = (await page.locator(selector).first().boundingBox())!; return [b.x + b.width / 2, b.y + b.height / 2]; };
interface Heard { person: string; buttons: number[]; axes: number[]; at: number }

for (const direct of [true, false]) test(`two phones are the controllers, ${direct ? 'directly' : 'through the server'}`, async ({ browser }) => {
  const { page: tv } = await withPads(browser, 0);
  // What the game gets, with the time
  await tv.context().addInitScript(() => {
    const w = window as unknown as { heard: Heard[] };
    w.heard = [];
    if (window !== window.top) addEventListener('message', (e) => { const m = e.data as { t?: string } & Heard; if (m.t === 'pad') w.heard.push({ person: m.person, buttons: m.buttons, axes: m.axes, at: performance.timeOrigin + performance.now() }); });
  });
  await tv.goto('/#play=mygame');
  const code = (await tv.locator('.lb-code').textContent())!;
  const phone = async (name: string, width: number, height: number) => join(browser, code, name, width, height, direct ? undefined : async (p) => { await p.evaluate(() => { delete (window as { RTCPeerConnection?: unknown }).RTCPeerConnection; }); });
  // One turns its screen, the other one does not
  const ada = await phone('Ada', 780, 360), ben = await phone('Ben', 360, 560);
  for (const p of [ada, ben]) await p.evaluate(() => { const w = window as unknown as { put: number[] }; w.put = []; addEventListener('pointerdown', (e) => w.put.push(performance.timeOrigin + e.timeStamp), true); });
  await open(tv);
  // Two phones are enough for a game with controllers
  await ada.locator('[data-game=mygame]').tap();
  await ada.getByRole('button', { name: 'Los geht' }).tap();
  await inGame(tv);
  const game = inside(tv), heard = () => game.evaluate(() => (window as unknown as { heard: Heard[] }).heard);
  for (const p of [ada, ben]) { await expect(p.locator('.pad-key').first()).toBeVisible(); await looksRight(p); }
  await shot(ada, 'pad-lying');
  await shot(ben, 'pad-upright');
  await expect(game.locator('.people .away')).toHaveCount(0);
  await expect(game.locator('.people img')).toHaveCount(2);

  // The first button begins, and it is fast
  const a = await fingersOn(ada), b = await fingersOn(ben);
  await ada.waitForTimeout(1500);
  const x = await middleOf(ada, '[data-button="3"]'), took: number[] = [];
  for (let i = 0; i < 20; i++) { await a.put(1, ...x); await ada.waitForTimeout(60 + i * 3); await a.lift(1); await ada.waitForTimeout(70); }
  const at = await ada.evaluate(() => (window as unknown as { put: number[] }).put.slice(-20)), list = (await heard()).filter((h) => h.person === 'p1');
  const presses = list.filter((h, i) => h.buttons[3] && !list[i - 1]?.buttons[3]).slice(-20).map((h) => h.at);
  expect(presses).toHaveLength(20);
  at.forEach((t, i) => took.push(presses[i]! - t));
  took.sort((p, q) => p - q);
  console.log(`from the finger to the game ${direct ? 'directly' : 'through the server'}: ${took[10]!.toFixed(1)} ms, at most ${took[19]!.toFixed(1)} ms`);
  expect(took[10]).toBeLessThan(60);

  // Ready with "OK", and the last one keeps holding
  await b.put(1, ...await middleOf(ben, '[data-button="0"]'));
  await expect(game.locator('.cards .ready')).toHaveCount(1);
  await b.lift(1);
  await a.put(1, ...await middleOf(ada, '[data-button="0"]'));
  await expect(game.locator('button')).toHaveCount(0);
  await a.lift(1);
  // A stick begins where the thumb lands. On the phone that stands upright everything lies on its side: its left is up.
  await a.put(1, 120, 250); await a.put(1, 220, 250);
  await b.put(1, 180, 100); await b.put(1, 180, 200);
  const now = async (person: string) => (await heard()).filter((h) => h.person === person).pop()!;
  await expect.poll(async () => (await now('p1')).axes).toEqual([1, 0, 0, 0]);
  await expect.poll(async () => (await now('p2')).axes).toEqual([1, 0, 0, 0]);
  await shot(ada, 'pad-moves');
  // The other thumb at the same time
  await a.put(2, ...await middleOf(ada, '[data-button="2"]'));
  await expect.poll(async () => { const h = await now('p1'); return [h.axes[0], h.buttons[2]]; }).toEqual([1, 1]);
  await a.lift(2); await a.lift(1); await b.lift(1);
  await expect.poll(async () => (await now('p1')).axes).toEqual([0, 0, 0, 0]);

  // Whoever holds something while their phone is gone lets go
  await b.put(1, 180, 100); await b.put(1, 180, 200);
  await expect.poll(async () => (await now('p2')).axes[0]).toBe(1);
  await ben.context().close();
  await expect.poll(async () => (await now('p2')).axes[0]).toBe(0);

  // The TV is loaded again, and the phone finds it by itself
  await tv.reload();
  await inGame(tv);
  await a.put(1, 120, 250); await a.put(1, 20, 250);
  await expect.poll(async () => (await heard()).filter((h) => h.person === 'p1').pop()?.axes[0]).toBe(-1);
  await a.lift(1);

  // A question of the lobby on the TV is answered with the phone
  await a.put(1, ...await middleOf(ada, '[data-button="1"]')); await a.lift(1);
  await expect(tv.getByRole('heading', { name: 'Für alle aufhören?' })).toBeVisible();
  await tv.waitForTimeout(400);
  await a.put(1, ...await middleOf(ada, '[data-button="0"]')); await ada.waitForTimeout(80); await a.lift(1);
  await expect(tv.getByRole('heading', { name: 'Für alle aufhören?' })).toHaveCount(0);
  // The back gesture asks, and nobody is thrown out by mistake
  await ada.goBack();
  await expect(ada.getByRole('heading', { name: 'Wer hört auf?' })).toBeVisible();
  await looksRight(ada);
  await shot(ada, 'pad-asks');
  await ada.getByRole('button', { name: 'Weiterspielen' }).tap();
  await ada.locator('.pad-me').tap();
  await ada.getByRole('button', { name: 'Alle', exact: true }).tap();
  await expect(tv.locator('iframe')).toHaveCount(0);
});

test('a slow page misses no tap of a phone: twenty are twenty', async ({ browser }) => {
  const { page: tv } = await withPads(browser, 0);
  // Before the game listens itself
  await tv.context().addInitScript(() => {
    const w = window as unknown as { bursts: MessageEvent[]; pictures?: number[] };
    w.bursts = [];
    if (window !== window.top) addEventListener('message', (e) => { if (e.isTrusted && w.pictures && (e.data as { t?: string }).t === 'pad') { e.stopImmediatePropagation(); w.bursts.push(e); } });
  });
  await tv.goto('/#play=mygame');
  const code = (await tv.locator('.lb-code').textContent())!, ada = await join(browser, code, 'Ada', 780, 360);
  await join(browser, code, 'Ben');
  await open(tv);
  await ada.locator('[data-game=mygame]').tap();
  await ada.getByRole('button', { name: 'Los geht' }).tap();
  await inGame(tv);
  const game = inside(tv), a = await fingersOn(ada);
  await expect(ada.locator('.pad-key').first()).toBeVisible();
  const tap = async (button: number): Promise<void> => { await a.put(1, ...await middleOf(ada, `[data-button="${button}"]`)); await a.lift(1); };
  // Ready, and then held: whoever leads need not wait
  await expect(async () => { await tap(0); await expect(game.locator('.cards .ready')).toHaveCount(1, { timeout: 1000 }); }).toPass();
  // Letting go and pressing again within one picture looks as if it had been held all the time. No thumb is that quick.
  await ada.waitForTimeout(200);
  await a.put(1, ...await middleOf(ada, '[data-button="0"]'));
  await expect(game.locator('button')).toHaveCount(0);
  await a.lift(1);

  // As on a weak laptop with bad Wi-Fi: every picture takes a while, and what the phones say comes all at once, every fourth picture
  const cdp = await tv.context().newCDPSession(tv);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await game.evaluate(() => {
    type Said = { t?: string; person?: string; buttons?: number[] };
    const w = window as unknown as { bursts: MessageEvent<Said>[]; pictures: number[]; changes: number; within: number };
    Object.assign(w, { pictures: [], changes: 0, within: 0 });
    // The menu that comes with one tap and goes with the next one
    new MutationObserver(() => { w.changes++; }).observe(document.getElementById('menu')!, { childList: true });
    const busy = (): void => {
      requestAnimationFrame(busy);
      const from = performance.now();
      w.pictures.push(from);
      while (performance.now() - from < 100);
      if (w.pictures.length % 4) return;
      let began = false;
      for (const { data, origin, source } of w.bursts.splice(0)) {
        dispatchEvent(new MessageEvent('message', { data, origin, source }));
        // Pressed and let go again before the game can look
        const on = !!data.buttons?.some((b) => b > 0);
        if (data.person === 'p1') { if (began && !on) w.within++; began = on; }
      }
    };
    busy();
  });
  // The second button asks, the first one goes on: a tap that is lost would be one change less
  for (let i = 0; i < 20; i++) { await tap(i % 2 ? 0 : 1); await ada.waitForTimeout(800 + (i * 73) % 350); }
  await expect.poll(() => game.evaluate(() => (window as unknown as { changes: number }).changes)).toBe(20);
  const { pictures, within } = await game.evaluate(() => { const w = window as unknown as { pictures: number[]; within: number }; return { pictures: w.pictures, within: w.within }; });
  expect((pictures[pictures.length - 1]! - pictures[0]!) / (pictures.length - 1)).toBeGreaterThan(90);
  // Otherwise nothing was tested here
  console.log(`taps that were over before the game looked: ${within} of 20`);
  expect(within).toBeGreaterThan(5);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
});

test('whoever does not want a controller only wishes, and can come in later', async ({ browser }) => {
  const { page: tv } = await withPads(browser, 0);
  await tv.goto('/#play=mygame');
  const code = (await tv.locator('.lb-code').textContent())!;
  const [ada, ben, cem] = [await join(browser, code, 'Ada'), await join(browser, code, 'Ben'), await join(browser, code, 'Cem')];
  await cem!.getByRole('button', { name: 'Über mich' }).tap();
  await cem!.getByRole('button', { name: 'Handy nicht als Controller' }).tap();
  await expect(cem!.getByRole('button', { name: 'Handy als Controller' })).toBeVisible();
  await looksRight(cem!);
  await shot(cem!, 'pad-choice');
  await ada!.locator('[data-game=mygame]').tap();
  await ada!.getByRole('button', { name: 'Los geht' }).tap();
  await inGame(tv);
  await expect(inside(tv).locator('.people img')).toHaveCount(2);
  await expect(ben!.locator('.pad-page')).toBeVisible();
  await expect(cem!.locator('.pad-page')).toHaveCount(0);
  await cem!.getByRole('button', { name: 'Mitspielen' }).tap();
  await expect(cem!.locator('.pad-page')).toBeVisible();
  await expect(inside(tv).locator('.people img')).toHaveCount(3);
});

test('a game knows who is still choosing their figure', async ({ browser }) => {
  const { page: tv } = await withPads(browser, 0);
  await tv.context().addInitScript(() => {
    const w = window as unknown as { groups: string[] };
    w.groups = [];
    if (window !== window.top) addEventListener('message', (e) => { const m = e.data as { group?: { people: { name: string; choosing?: true }[] } }; if (m.group) w.groups.push(m.group.people.map((p) => p.name + (p.choosing ? '?' : '')).join()); });
  });
  await tv.goto('/#play=mygame');
  const code = (await tv.locator('.lb-code').textContent())!, ada = await join(browser, code, 'Ada');
  await join(browser, code, 'Ben');
  await ada.locator('[data-game=mygame]').tap();
  await ada.getByRole('button', { name: 'Los geht' }).tap();
  await inGame(tv);
  const groups = () => inside(tv).evaluate(() => (window as unknown as { groups: string[] }).groups);
  await expect.poll(async () => (await groups()).pop()).toBe('Ada,Ben');
  const cem = await join(browser, code, 'Cem', 360, 560, async (p) => {
    await expect.poll(async () => (await groups()).pop()).toBe('Ada,Ben,Cem?');
    await p.waitForTimeout(300);
    expect((await groups()).pop()).toBe('Ada,Ben,Cem?');
  });
  await expect(cem.locator('.pad-page')).toBeVisible();
  await expect.poll(async () => (await groups()).pop()).toBe('Ada,Ben,Cem');
  // Never there without the sign before they were done
  const all = await groups();
  expect(all.indexOf('Ada,Ben,Cem')).toBeGreaterThan(all.lastIndexOf('Ada,Ben,Cem?'));
  // Loaded again they have the figure they were given, and play with it
  const dora = await (await phoneContext(browser, 360, 560)).newPage();
  await dora.goto(`/#${code}`);
  await dora.locator('#name').fill('Dora');
  await dora.getByRole('button', { name: 'Mitspielen' }).tap();
  await expect.poll(async () => (await groups()).pop()).toBe('Ada,Ben,Cem,Dora?');
  await dora.reload();
  await expect(dora.locator('.pad-page')).toBeVisible();
  await expect.poll(async () => (await groups()).pop()).toBe('Ada,Ben,Cem,Dora');
});

test('nobody looks at a phone that is a controller: everything is let go, the game knows it within two seconds, and at once when they are back', async ({ browser }) => {
  const { page: tv } = await withPads(browser, 0);
  await tv.context().addInitScript(() => {
    const w = window as unknown as { log: { at: number; here?: string; pressed?: boolean }[] };
    w.log = [];
    if (window !== window.top) addEventListener('message', (e) => {
      const m = e.data as { t: string; person: string; buttons: number[]; axes: number[]; group?: { people: { name: string; here: boolean }[] } };
      if (m.group) w.log.push({ at: Date.now(), here: m.group.people.filter((p) => p.here).map((p) => p.name).join() });
      if (m.t === 'pad' && m.person === 'p2') w.log.push({ at: Date.now(), pressed: m.buttons.some(Boolean) || m.axes.some(Boolean) });
    });
  });
  await tv.goto('/#play=mygame');
  const code = (await tv.locator('.lb-code').textContent())!, ada = await join(browser, code, 'Ada'), ben = await join(browser, code, 'Ben');
  await ada.locator('[data-game=mygame]').tap();
  await ada.getByRole('button', { name: 'Los geht' }).tap();
  await inGame(tv);
  await expect(ben.locator('.pad-page')).toBeVisible();
  const log = () => inside(tv).evaluate(() => (window as unknown as { log: { at: number; here?: string; pressed?: boolean }[] }).log);
  const last = async (what: 'here' | 'pressed') => (await log()).filter((l) => l[what] !== undefined).pop();
  /** As the browser says it, only that the page goes on: a real phone does that for a while, too */
  const see = (on: boolean): Promise<number> => ben.evaluate((visible) => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: visible ? 'visible' : 'hidden' });
    Object.defineProperty(document, 'hidden', { configurable: true, value: !visible });
    document.dispatchEvent(new Event('visibilitychange'));
    return Date.now();
  }, on);
  const b = await fingersOn(ben);
  await ben.waitForTimeout(1000);
  await b.put(1, ...await middleOf(ben, '[data-button="3"]'));
  await expect.poll(async () => (await last('pressed'))?.pressed).toBe(true);
  const gone = await see(false);
  await expect.poll(async () => (await last('here'))?.here).toBe('Ada');
  const free = (await last('pressed'))!, away = (await last('here'))!;
  expect(free.pressed).toBe(false);
  expect(free.at - gone).toBeLessThan(400);
  // The clock of the server runs faster in these tests, how long it takes in real life is in frame/server/hidden.test.ts
  expect(away.at - gone).toBeLessThan(2000);
  // It says nothing that could look like a controller that is there
  const count = (await log()).length;
  await ben.waitForTimeout(1500);
  expect((await log()).length).toBe(count);
  const back = await see(true);
  await expect.poll(async () => (await last('here'))?.here).toBe('Ada,Ben');
  expect((await last('here'))!.at - back).toBeLessThan(500);
  await b.lift(1);
  await b.put(2, ...await middleOf(ben, '[data-button="3"]'));
  await expect.poll(async () => (await last('pressed'))?.pressed).toBe(true);
});

test('a game in which one aims all the time: two sticks and the buttons above the second one, all at the same time', async ({ browser }) => {
  const { page: tv } = await withPads(browser, 0);
  await publish(tv, 'e2e-others-look');
  await tv.context().addInitScript(() => {
    const w = window as unknown as { heard: Record<string, Heard> };
    w.heard = {};
    if (window !== window.top) addEventListener('message', (e) => { const m = e.data as { t?: string } & Heard; if (m.t === 'pad') w.heard[m.person] = m; });
  });
  await tv.goto('/#play=mygame');
  const code = (await tv.locator('.lb-code').textContent())!, ada = await join(browser, code, 'Ada', 915, 412), ben = await join(browser, code, 'Ben', 412, 915);
  await open(tv);
  await ada.locator('[data-game=mygame]').tap();
  await ada.getByRole('button', { name: 'Los geht' }).tap();
  await inGame(tv);
  const now = (person: string) => inside(tv).evaluate((id) => { const m = (window as unknown as { heard: Record<string, Heard> }).heard[id as string]; return m && [m.axes, m.buttons.flatMap((b, i) => (b ? [i] : []))]; }, person);
  for (const [phone, person, turned] of [[ada, 'p1', false], [ben, 'p2', true]] as const) {
    await expect(phone.locator('.pad-stick')).toHaveCount(2);
    await expect(phone.locator('.pad-field')).toHaveText(['Bewegen', 'Zielen und schießen']);
    await expect(phone.locator('.pad-key:not(.small)')).toHaveText(['Waffe 2', 'Hilfe', 'Spezial', 'Waffe 1', 'Nachladen', 'Merken']);
    await looksRight(phone, 'two sticks');
    await shot(phone, `pad-look-${turned ? 'upright' : 'lying'}`);
    const f = await fingersOn(phone), [left, right] = [await middleOf(phone, '.pad-field >> nth=0'), await middleOf(phone, '.pad-field >> nth=1')];
    // Seen from the phone on its side: to the right, and down. Upright its right is below, and its lower edge on the left.
    const by = ([x, y]: [number, number], dx: number, dy: number): [number, number] => (turned ? [x - dy, y + dx] : [x + dx, y + dy]);
    await f.put(1, ...left); await f.put(2, ...right);
    await f.put(1, ...by(left, 60, 0)); await f.put(2, ...by(right, 0, 60));
    await expect.poll(() => now(person)).toEqual([[1, 0, 0, 1], []]);
    await f.lift(2); await f.put(2, ...right); await f.put(2, ...by(right, -60, 0));
    await expect.poll(() => now(person)).toEqual([[1, 0, -1, 0], []]);
    // The thumb goes up to a button: it aims no more, and the other one still walks
    await f.lift(2);
    for (const button of [2, 4, 3, 7, 11, 6]) {
      await f.put(2, ...await middleOf(phone, `[data-button="${button}"]`));
      await expect.poll(() => now(person)).toEqual([[1, 0, 0, 0], [button]]);
      await f.lift(2);
    }
    // A finger more
    await f.put(2, ...right); await f.put(2, ...by(right, 0, -60)); await f.put(3, ...await middleOf(phone, '[data-button="7"]'));
    await expect.poll(() => now(person)).toEqual([[1, 0, 0, -1], [7]]);
    for (const id of [1, 2, 3]) await f.lift(id);
    await expect.poll(() => now(person)).toEqual([[0, 0, 0, 0], []]);
  }
  // The name of the second stick also fits on the smallest phones, in one line and inside its field
  for (const [phone, width, height] of [[ada, 640, 320], [ben, 360, 560]] as const) {
    await phone.setViewportSize({ width, height });
    await expect.poll(() => phone.locator('.pad-face').evaluate((e: HTMLElement) => [e.offsetWidth, e.offsetHeight])).toEqual([Math.max(width, height), Math.min(width, height)]);
    expect(await phone.locator('.pad-field >> nth=1').evaluate((field: HTMLElement) => {
      const name = field.firstElementChild as HTMLElement;
      return { inside: name.offsetTop >= 0 && name.offsetLeft + name.scrollWidth <= field.clientWidth, line: name.offsetHeight < 30 };
    })).toEqual({ inside: true, line: true });
    await looksRight(phone, `the smallest phone, ${width > height ? 'lying' : 'upright'}`);
    await shot(phone, `pad-small-${width > height ? 'lying' : 'upright'}`);
  }
});

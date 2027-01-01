import { basename } from 'node:path';
import { expect, test as base, type Browser, type BrowserContext, type Page } from '@playwright/test';
import WebSocket from 'ws';
import { Surfaces, surfaceText } from '../../sdk/lobby/surface';
import { COLORS } from '../../frame/colors';
import type { LobbyView } from '../../frame/protocol';
import { KNOWN } from './known';

/** What is switched on in games/guess/pick.ts. Written down here because the questions there need Vite. */
export const KINDS = ['age', 'amount', 'close', 'country', 'draw', 'number', 'order', 'place', 'seconds', 'sound', 'who', 'word', 'year'].filter((k) => !(process.env.WITHOUT ?? '').split(',').includes(k));

/** With SHOTS=<folder> the tests save what every screen looks like, with movements at their end */
export const shot = async (page: Pick<Page, 'screenshot'>, name: string): Promise<void> => {
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${name}.png`, animations: 'disabled' });
};

/** Errors of the page, the Content Security Policy among them */
export const problems: string[] = [];
const open = new Set<BrowserContext>();
let running = '';
export function listen(page: Page): Page {
  // What was opened by hand stays open after a test, and the server takes only so many connections from one address
  const { testId, retry } = base.info(), now = `${testId} ${retry}`;
  if (now !== running) { open.forEach((c) => { c.close().catch(() => { /* is closed */ }); }); open.clear(); running = now; }
  open.add(page.context());
  page.on('pageerror', (e) => problems.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error' && !/WebSocket/.test(m.text())) problems.push(m.text()); });
  return page;
}

export const phoneContext = (browser: Browser, width = 360, height = 560): Promise<BrowserContext> =>
  browser.newContext({ viewport: { width, height }, screen: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

export async function join(browser: Browser, code: string, name: string, width = 360, height = 560, choosing?: (page: Page) => Promise<void>): Promise<Page> {
  const page = listen(await (await phoneContext(browser, width, height)).newPage());
  await page.goto(`/#${code}`);
  await page.locator('#name').fill(name);
  await page.getByRole('button', { name: 'Mitspielen' }).tap();
  await expect(page.getByRole('heading')).toHaveText('Wer willst du sein?');
  if (choosing) await choosing(page);
  // The first free one is marked already
  await page.locator('.figures .mine').tap();
  await expect(page.locator('.figures')).toHaveCount(0);
  return page;
}

/** A phone that begins a round, without any TV */
export async function without(browser: Browser, name: string, width = 360, height = 560): Promise<{ page: Page; code: string }> {
  const page = listen(await (await phoneContext(browser, width, height)).newPage());
  await page.goto('/');
  await page.getByRole('button', { name: 'Neue Runde starten' }).tap();
  await page.getByRole('button', { name: 'Jeder auf sein Handy' }).tap();
  await page.locator('#name').fill(name);
  await page.getByRole('button', { name: 'Los geht' }).tap();
  await page.locator('.figures .mine').tap();
  await expect(page.getByRole('button', { name: 'Einladen' })).toBeVisible();
  return { page, code: /#([A-Z]{4})$/.exec(page.url())![1]! };
}
/** A laptop somewhere else that types the code, up to the question what it is used with */
export async function fromAfar(page: Page, code: string): Promise<void> {
  await page.goto('/');
  await page.getByRole('button', { name: 'Mitspielen' }).click();
  await page.locator('#code').fill(code);
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: 'Nein, ich bin woanders' }).click();
  await expect(page.getByRole('heading', { name: 'Womit spielst du?' })).toBeVisible();
}
/** A TV with the library, and nobody there yet */
export async function newTv(browser: Browser, size = { width: 1280, height: 720 }): Promise<{ tv: Page; code: string }> {
  const tv = listen(await (await browser.newContext({ viewport: size })).newPage());
  await tv.goto('/');
  await tv.getByRole('button', { name: 'Neue Runde' }).click();
  return { tv, code: (await tv.locator('.lb-code').textContent())! };
}
/** On the phone of the host: the box on the shelf, and the large button */
export async function choose(host: Page, game: string | RegExp): Promise<void> {
  await host.locator('.lb-tile', { hasText: game }).tap();
  await host.getByRole('button', { name: /^(Los geht|Noch einmal|Let’s go)/ }).tap();
}

/** What is looked at and tapped: a page of the lobby, or the game in its frame. The mouse, the size and pictures are always those of the whole page. */
export type View = { page?: Page } & Pick<Page, 'locator' | 'getByRole' | 'getByText' | 'evaluate' | 'addStyleTag' | 'mouse' | 'waitForTimeout' | 'setViewportSize' | 'viewportSize' | 'screenshot' | 'reload'>;
/** The game on this device. It stays the same when the page or the frame is loaded again. */
export function inside(page: Page): View {
  const at = page.frameLocator('iframe.visit');
  const frame = async () => (await (await page.locator('iframe.visit').elementHandle())!.contentFrame())!;
  return {
    page,
    locator: (...a) => at.locator(...a), getByRole: (...a) => at.getByRole(...a), getByText: (...a) => at.getByText(...a),
    evaluate: async (does: never, arg?: never) => (await frame()).evaluate(does, arg), addStyleTag: async (style) => (await frame()).addStyleTag(style),
    mouse: page.mouse, waitForTimeout: (ms) => page.waitForTimeout(ms), setViewportSize: (size) => page.setViewportSize(size), viewportSize: () => page.viewportSize(),
    screenshot: (options) => page.screenshot(options), reload: (options) => page.reload(options),
  };
}
/** In the game, with the curtain gone */
export async function inGame(...pages: Page[]): Promise<void> {
  for (const page of pages) { await page.locator('iframe.visit').waitFor(); await expect(page.locator('.curtain')).toHaveCount(0, { timeout: 15_000 }); }
}
/** Everybody goes into a game together, and is in its menu. Then the same devices again, as they show the game. */
export async function enter<All extends Page[]>(game: string | RegExp, host: Page, ...pages: All): Promise<{ [K in keyof All]: View }> {
  await choose(host, game);
  await inGame(...pages);
  return pages.map(inside) as { [K in keyof All]: View };
}

/** What was chosen before the start is changed from the screen that says what will be played. what: a part of what stands there now. */
export async function change(host: View, what: string | RegExp, to: string | RegExp, before?: () => Promise<void>): Promise<void> {
  await host.locator('.ready-choices button', { hasText: what }).tap();
  if (before) await before();
  await host.getByRole('button', { name: to }).tap();
  await expect(host.locator('.ready')).toBeVisible();
}

/** Most games usually have a time limit. For whatever looks at one screen after the other: everybody has as long as they need. */
export const unhurried = (host: View): Promise<void> => change(host, /60 (Sekunden|seconds)/, /So viel jeder braucht|As long as you need/);

/** In the menu of "Schlaumeier": the host starts a game of this length, without a time limit if none is named */
export async function start(host: View, length = 'Kurz', before?: (page: View, what: string) => Promise<void>, limit = ''): Promise<void> {
  await expect(host.getByRole('heading')).toHaveText('Schlaumeier');
  if (before) await before(host, 'ready');
  await change(host, 'Fragen', length, () => before?.(host, 'length') ?? Promise.resolve());
  await change(host, 'Zeit', limit || 'So viel', () => before?.(host, 'limit') ?? Promise.resolve());
  await host.getByRole('button', { name: 'Los geht' }).tap();
}

/** What people answer with: whichever of these is on the phone */
const INPUTS = '.ask, .seconds, form.word';
export const asked = (page: View): Promise<void> => page.locator(INPUTS).first().waitFor();

/** Answers whatever is asked, and sends it. sent: false leaves it there without sending, where that is possible. */
export async function answer(page: View, number = '450', sent = true): Promise<void> {
  await asked(page);
  const send = page.locator('.send'), there = async (selector: string) => (await page.locator(selector).count()) > 0;
  const input = async (): Promise<void> => {
    if (await there('.seconds')) {
      const button = page.locator('.seconds button');
      await button.tap();
      await page.waitForTimeout(900);
      await button.tap();
      return;
    }
    if (await there('.choices')) { await page.locator('.choices button').nth(Number(number) % 3).tap(); return; }
    if (await there('form.word')) await page.locator('form.word input').fill({ 300: 'Gold im Mund', 888888: 'Donaudampfschifffahrtsgesellschaftskapitänsmütze und noch viel mehr Kuchen dazu' }[number] ?? 'ganz viel Kuchen');
    else if (await there('.draw-paper')) {
      const box = (await page.locator('.draw-paper').boundingBox())!, at = (x: number, y: number) => [box.x + box.width * x, box.y + box.height * y] as const;
      await page.mouse.move(...at(0.2, 0.2));
      await page.mouse.down();
      for (const [x, y] of [[0.8, 0.25], [0.7, 0.8], [0.25, 0.7], [0.2, 0.2]] as const) await page.mouse.move(...at(x, y), { steps: 4 });
      await page.mouse.up();
    } else if (await there('.order-list')) {
      // Two that are tapped change places. It can also be sent the way it lies there.
      for (const place of [Number(number) % 2, 3]) await page.locator(`.order-list button[data-place="${place}"]`).tap();
    } else if (await there('.map-input')) await page.locator('.map-input').tap({ position: { x: 215, y: 150 } });
    else {
      const typed = (await there('text=Tippe ein Jahr')) ? '1975' : (await there('text=Tippe ein Alter')) ? '64' : number;
      for (const d of typed) await page.locator('.keypad').getByRole('button', { name: d, exact: true }).tap();
    }
    await expect(send).toBeEnabled();
    if (sent) await send.tap();
  };
  await input();
  if (!sent) return;
  // After the last answer it is only there for a moment
  await expect(page.getByRole('heading', { name: /Abgeschickt|Schau jetzt|Punkt/ }).first()).toBeVisible();
}

export interface Bot { view: null | { phase: string; options: { id: number }[] }; move(m: unknown): void; close(): void }
/** People without a browser: they sit in the lobby, and go into the game with the others */
export function bots(count: number, code: string, address: string): Bot[] {
  return Array.from({ length: count }, (_, i) => {
    const url = `${address.replace('http', 'ws')}/ws`, lobby = new WebSocket(url);
    let game: WebSocket | null = null, you = '';
    const bot: Bot = { view: null, move: (move) => game!.send(JSON.stringify({ t: 'move', person: you, move })), close: () => { lobby.close(); game?.close(); } };
    const goIn = ({ players, visit }: LobbyView): void => {
      const { id, mode, revision, host, people, seats, shared } = visit!, ws = game = new WebSocket(`${url}?rounds`);
      const group = { revision, host, people: players.filter((p) => people.includes(p.id)).map((p) => ({ id: p.id, name: p.name, color: COLORS[p.color], figure: p.look, picture: 'data:image/none', here: true })) };
      ws.on('open', () => ws.send(JSON.stringify({ t: 'enter', build: 'e2e', game: visit!.game, start: { t: 'start', visit: id, enter: 'menu', mode, role: 'phone', group, seats, language: 'de', shared } })));
      ws.on('message', (data) => { const m = JSON.parse(String(data)) as { t: string; phones: Record<string, Bot['view']> }; if (m.t === 'state') bot.view = m.phones[you] ?? null; });
    };
    lobby.on('open', () => lobby.send(JSON.stringify({ t: 'join', code, name: `Anneliese ${i}W`, build: 'e2e' })));
    lobby.on('message', (data) => {
      const m = JSON.parse(String(data)) as { t: string; session: LobbyView };
      if (m.t !== 'state') return;
      you = m.session.you!;
      if (m.session.visit && !game) goIn(m.session);
    });
    return bot;
  });
}

const TARGET = 64, LETTERS = { phone: 20, screen: 2.5 } as const;
/** In a test that shows it for certain an exception has to be needed, elsewhere it depends on the question that came */
const surfaces = (file: string, title: string): Surfaces => new Surfaces(KNOWN.map(({ needed, ...x }) => ({ ...x, sometimes: !needed.some(([spec, part]) => file === `${spec}.spec.ts` && title.includes(part)) })));
let seen: Surfaces | null = null;
/** At the end of every test: whether an exception was not needed any more */
export const test = base.extend<{ surfaces: void }>({
  surfaces: [async ({}, use, info) => {
    seen = null;
    await use();
    const all = seen as Surfaces | null;
    if (all && info.status === 'passed') expect(surfaceText(all.unused())).toBe('');
  }, { auto: true }],
});
/**
 * Nothing is cut off, covered, too small or too pale, on a phone or on the TV: docs/surfaces.md. Of a game with whatever the lobby lays
 * over it. The test goes on, so that one run says everything. `what` is what this screen is called.
 */
export async function looksRight(at: View | Page, what = ''): Promise<void> {
  const page = 'page' in at ? (at as View).page! : at as Page, tv = await (page.frames()[1] ?? page).evaluate(() => document.documentElement.classList.contains('tv'));
  // What has come by itself is pale for a moment, see LATE in frame/client/go.tsx
  await expect(at.locator('.not-yet')).toHaveCount(0);
  const { file, title } = base.info(), size = page.viewportSize()!, as = tv ? 'screen' : 'phone';
  seen ??= surfaces(basename(file), title);
  const { findings } = await seen.look(page, { as, target: TARGET, text: LETTERS[as], name: `${what ? `${what}, ` : ''}${size.width} x ${size.height}` });
  expect.soft(surfaceText(findings)).toBe('');
}

/** The same with the keyboard of this page */
export async function beginByKey(page: Page): Promise<void> {
  await page.locator('.lb-go:not([aria-disabled])').waitFor();
  await page.keyboard.down('Enter');
  await page.locator('iframe.visit').waitFor({ timeout: 15_000 });
  await page.keyboard.up('Enter');
}

/**
 * From the moment on in which a button with these words has come, somebody hammers on it for 0.6 seconds, with a finger and with Enter.
 * It has to be there still, pale, and then clear in the same place. Inside of the page, because on a busy machine the time would be
 * over before the next command arrives. Call it before the button is there, and wait for it afterwards.
 */
export async function hammer(at: Pick<View, 'evaluate' | 'getByRole'>, name: string): Promise<void> {
  const seen = await at.evaluate(async (words) => {
    const find = () => Array.from(document.querySelectorAll<HTMLButtonElement>('button')).find((b) => b.textContent === words), picture = () => new Promise(requestAnimationFrame);
    while (!find()) await picture();
    const from = performance.now(), pale: number[] = [];
    for (let b = find(); b && performance.now() - from < 600; b = find()) {
      pale.push(Number(getComputedStyle(b).opacity));
      b.focus();
      b.click();
      b.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter', key: 'Enter', bubbles: true }));
      await picture();
    }
    const b = find();
    return { there: !!b, palest: Math.max(...pale), width: b?.offsetWidth, height: b?.offsetHeight };
  }, name);
  expect(seen).toMatchObject({ there: true });
  expect(seen.palest).toBeLessThan(0.7);
  const button = at.getByRole('button', { name });
  await expect(button).toBeEnabled();
  expect(await button.evaluate((b) => { const e = b as HTMLElement; return [getComputedStyle(e).opacity, e.offsetWidth, e.offsetHeight]; })).toEqual(['1', seen.width, seen.height]);
}

/** A page with controllers that are only pretended: press() holds a button until the page has seen it */
interface Pads { pads: { buttons: { pressed: boolean }[]; id: string; index: number; mapping: string; axes: number[]; connected: boolean }[] }
const BUTTON = { choose: 0, back: 2, wish: 3, other: 8, menu: 9, up: 12, down: 13, left: 14, right: 15, /** The button there, not the direction */ rightOne: 1 };
export interface WithPads { page: Page; press(what: keyof typeof BUTTON, pad?: number): Promise<void>; /** Presses the large button as soon as it counts, and lets go once everybody is in the game. ms: at once, and for so long. */ begin(pad?: number, ms?: number): Promise<void>; /** false: pulled out */ plug(pad: number, on: boolean): Promise<void>; /** Down, or let go */ hold(what: keyof typeof BUTTON, pad: number, on: boolean): Promise<void>; /** From the next time this page is loaded the browser counts them in another order: order[i] is the one that has number i then */ mix(...order: number[]): Promise<void> }
export async function withPads(browser: Browser, count: number, id: string | readonly string[] = 'Pretended (STANDARD GAMEPAD)'): Promise<WithPads> {
  const page = listen(await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage());
  await page.addInitScript(([n, id]) => {
    const w = window as unknown as Pads;
    w.pads = Array.from({ length: n }, (_, index) => ({ index, id: typeof id === 'string' ? id : id[index]!, mapping: 'standard', connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false })) }));
    navigator.getGamepads = () => w.pads.map((p) => (p.connected ? p : null)) as unknown as Gamepad[];
  }, [count, id] as const);
  const frames = () => page.evaluate(() => new Promise<void>((done) => { let n = 3; const next = (): void => { if (n--) requestAnimationFrame(next); else done(); }; next(); }));
  /** The lobby and the game in its frame both see the same controllers */
  const hold = (what: keyof typeof BUTTON, pad: number, pressed: boolean): Promise<void> => Promise.all(page.frames().map((f) => f.evaluate(([b, p, on]) => { (window as unknown as Pads).pads[p]!.buttons[b]!.pressed = on; }, [BUTTON[what], pad, pressed] as const))).then(() => undefined);
  const begin = async (pad = 0, ms?: number): Promise<void> => { await frames(); if (!ms) await page.locator('.lb-go:not([aria-disabled])').waitFor(); await hold('choose', pad, true); await (ms ? page.waitForTimeout(ms) : page.locator('iframe.visit').waitFor({ timeout: 15_000 })); await hold('choose', pad, false); await frames(); };
  const mix = (...order: number[]): Promise<void> => page.addInitScript((now) => { const w = window as unknown as Pads, before = w.pads; w.pads = now.map((was, index) => ({ ...before[was]!, index })); }, order).then(() => undefined);
  return { page, begin, mix, hold, plug: (pad, on) => page.evaluate(([p, c]) => { (window as unknown as Pads).pads[p]!.connected = c; }, [pad, on] as const), press: async (what, pad = 0) => { await frames(); await hold(what, pad, true); await frames(); await hold(what, pad, false); await frames(); } };
}

/** In the template of the SDK: everybody says with their controller that they are ready, and the last one keeps holding until the match begins */
export async function readyToPlay({ page, press, hold }: Pick<WithPads, 'page' | 'press' | 'hold'>, ...pads: number[]): Promise<void> {
  const game = page.frameLocator('iframe.visit'), last = pads.pop()!;
  for (const [i, pad] of pads.entries()) { await press('choose', pad); await expect(game.locator('.cards .ready')).toHaveCount(i + 1); }
  await hold('choose', last, true);
  await expect(game.locator('button')).toHaveCount(0);
  await hold('choose', last, false);
}

/** After loading a page with several controllers of the same kind: one after the other presses theirs, in this order. The last one is known by then. */
export async function theirs({ page, press }: Pick<WithPads, 'page' | 'press'>, ...pads: number[]): Promise<void> {
  const heading = page.locator('.sorting h1');
  for (const pad of pads) {
    const before = await heading.textContent();
    // It takes no press before somebody can have read who is meant
    await page.waitForTimeout(1600);
    await press('choose', pad);
    await expect.poll(async () => ((await heading.count()) ? heading.textContent() : null)).not.toBe(before);
  }
  await expect(page.locator('.sorting')).toHaveCount(0);
}

/** Only where everything comes to rest is looked at */
export const atRest = (page: View): Promise<unknown> => page.addStyleTag({ content: '*, *::before, *::after { animation-duration: .01s !important; animation-delay: 0s !important; transition: none !important; }' });

/** From take() on the page only gets what the test shows it, with the people who are really there */
export async function studio(page: Page): Promise<{ /** Who is there, whoever holds the page first */ take(): string[]; /** people: only these are there, everybody if it is left out */ show(picture: object, view?: object, people?: readonly string[], evening?: object): void }> {
  let last: Record<string, unknown> | null = null, taken = false, send = (_: string): void => undefined;
  await page.routeWebSocket(/\/ws\?rounds/, (ws) => {
    const server = ws.connectToServer();
    send = (m) => ws.send(m);
    server.onMessage((data) => {
      const m = JSON.parse(String(data)) as Record<string, unknown>;
      if (m.t === 'state') last = m;
      if (m.t !== 'state' || !taken) ws.send(data);
    });
  });
  return {
    take: () => { taken = true; const you = Object.keys(last!.phones as object)[0]; return [...(you ? [you] : []), ...(last!.session as { players: { id: string }[] }).players.map((p) => p.id).filter((id) => id !== you)]; },
    show: (picture, view, people, evening) => {
      const you = Object.keys(last!.phones as object)[0], session = last!.session as { players: { id: string }[] };
      send(JSON.stringify({ ...last, session: { ...session, ...evening, players: session.players.filter((p) => !people || people.includes(p.id)) }, screen: picture, phones: you && view ? { [you]: view } : {} }));
    },
  };
}

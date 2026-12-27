import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import WebSocket from 'ws';
import { COLORS } from '../../frame/colors';
import type { LobbyView } from '../../frame/protocol';

/** What is switched on in games/guess/pick.ts. Written down here because the questions there need Vite. */
export const KINDS = ['age', 'amount', 'country', 'draw', 'number', 'place', 'seconds', 'sound', 'word', 'year'].filter((k) => !(process.env.WITHOUT ?? '').split(',').includes(k));

/** With SHOTS=<folder> the tests save what every screen looks like */
export const shot = async (page: Pick<Page, 'screenshot'>, name: string): Promise<void> => {
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${name}.png` });
};

/** Errors of the page, the Content Security Policy among them */
export const problems: string[] = [];
const open = new Set<BrowserContext>();
let running = '';
export function listen(page: Page): Page {
  // What was opened by hand stays open after a test, and the server takes only so many connections from one address
  const { testId, retry } = test.info(), now = `${testId} ${retry}`;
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
  await page.getByRole('button', { name: 'Neue Runde ohne Fernseher' }).tap();
  await page.locator('#name').fill(name);
  await page.getByRole('button', { name: 'Los geht' }).tap();
  await page.locator('.figures .mine').tap();
  await expect(page.getByRole('button', { name: 'Einladen' })).toBeVisible();
  return { page, code: /#([A-Z]{4})$/.exec(page.url())![1]! };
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
export type View = Pick<Page, 'locator' | 'getByRole' | 'getByText' | 'evaluate' | 'addStyleTag' | 'mouse' | 'waitForTimeout' | 'setViewportSize' | 'viewportSize' | 'screenshot' | 'reload'>;
/** The game on this device. It stays the same when the page or the frame is loaded again. */
export function inside(page: Page): View {
  const at = page.frameLocator('iframe.visit');
  const frame = async () => (await (await page.locator('iframe.visit').elementHandle())!.contentFrame())!;
  return {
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

/** In the menu of "Schätz mal": the host starts a game of this length, usually without a time limit */
export async function start(host: View, length = 'Kurz', before?: (page: View, what: string) => Promise<void>, limit = ''): Promise<void> {
  await expect(host.getByRole('heading')).toHaveText('Schätz mal');
  if (before) await before(host, 'ready');
  await change(host, 'Fragen', length, () => before?.(host, 'length') ?? Promise.resolve());
  if (limit || before) await change(host, 'Zeit', limit || 'So viel', () => before?.(host, 'limit') ?? Promise.resolve());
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

/** Nothing cut off, nothing to scroll, everything to tap is large enough */
export async function measure(page: View, what: string): Promise<void> {
  const wrong = await page.evaluate(() => {
    const out: string[] = [], w = innerWidth, h = innerHeight;
    const root = document.scrollingElement!;
    if (root.scrollWidth > w || root.scrollHeight > h) out.push(`scrolls: ${root.scrollWidth}x${root.scrollHeight}`);
    document.querySelectorAll<HTMLElement>('.phone h1, .phone .time, .phone button span, .phone p, .phone label, .phone output, .phone button, .phone input, .phone svg.cushion, .ask-map').forEach((e) => {
      const r = e.getBoundingClientRect(), name = `${e.tagName}.${e.className} "${(e.textContent ?? '').slice(0, 30)}"`;
      if (!r.width) return;
      if (r.left < -0.5 || r.top < -0.5 || r.right > w + 0.5 || r.bottom > h + 0.5) out.push(`cut off: ${name} ${Math.round(r.top)}-${Math.round(r.bottom)}`);
      if (/BUTTON|INPUT/.test(e.tagName) && r.height < 63.5) out.push(`too low: ${name} ${r.height}`);
      if (e.tagName !== 'INPUT' && !(e instanceof SVGElement) && e.scrollWidth > e.clientWidth + 1 && e.clientWidth) out.push(`too wide: ${name}`);
      if (e.textContent && !(e instanceof SVGElement) && parseFloat(getComputedStyle(e).fontSize) < 20) out.push(`small text: ${name}`);
    });
    const parts = Array.from(document.querySelectorAll('.phone > .time, .ready > *, .ready-choices > *, .ready-options > *, .several-all > *, .message-words > *, .ask > *, .ask-top > *, .choices > *, .phone > .button, .form > *, .word > *, .seconds > *')).map((e) => ({ e, r: e.getBoundingClientRect() }));
    parts.forEach((a, i) => parts.slice(i + 1).forEach((b) => {
      if (a.e.contains(b.e) || b.e.contains(a.e)) return;
      if (Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left) > 1 && Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top) > 1) out.push(`overlap: ${a.e.className || a.e.tagName} and ${b.e.className || b.e.tagName}`);
    }));
    return out;
  });
  expect(wrong, what).toEqual([]);
}

/**
 * What is wrong with what can be seen: cut off, covered, too small. tv: letters from 3 % of the height, otherwise from 20 pixels.
 * Whatever can be tapped is at least 64 pixels in both directions; on the TV only what fingers and the mouse need as well.
 */
export const wrong = (page: Pick<Page, 'evaluate'>): Promise<string[]> => page.evaluate(() => {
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
    if (hidden && e.scrollWidth > e.clientWidth + 1 && !e.closest('.lb-name, .bluff-answer em, .bluff-place, .own-place, .own-one')) out.push(`shortened: ${name(e)}`);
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
    // A bubble may lie over the empty part of the next seat, not over who sits there
    const [bubble, seat] = a.e.matches('.lb-says') ? [a, b] : [b, a];
    if (bubble.e.matches('.lb-says') && seat.e.matches('.lb-seat') && Array.from(seat.e.querySelectorAll('.figure, .lb-name')).every((e) => { const r = e.getBoundingClientRect(); return Math.min(r.right, bubble.r.right) - Math.max(r.left, bubble.r.left) <= 2 || Math.min(r.bottom, bubble.r.bottom) - Math.max(r.top, bubble.r.top) <= 2; })) return;
    // The chosen box is a little larger than its place
    if (a.e.matches('.on') || b.e.matches('.on')) return;
    if (Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left) > 2 && Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top) > 2) out.push(`overlap: ${name(a.e)} and ${name(b.e)}`);
  }));
  // The name of a game stands in its box completely
  document.querySelectorAll('.lb-box > b, .lb-tile > b').forEach((e) => { if (e.getBoundingClientRect().bottom > e.parentElement!.getBoundingClientRect().bottom + 6) out.push(`falls out of its box: ${name(e)}`); });
  document.querySelectorAll('.lb-box > b, .lb-tile > b, .lb-tag, .lb-flag').forEach((e) => {
    if (!e.firstChild || e.firstChild.nodeType !== 3) return;
    let from = 0;
    for (const word of e.textContent!.split(' ')) {
      if (word) {
        const range = document.createRange();
        range.setStart(e.firstChild, from);
        range.setEnd(e.firstChild, from + word.length);
        if (range.getClientRects().length > 1) out.push(`breaks in a word: ${name(e)}`);
      }
      from += word.length + 1;
    }
  });
  document.querySelectorAll('.lb-tag, .lb-flag').forEach((e) => {
    const r = e.getBoundingClientRect(), p = e.parentElement!.getBoundingClientRect();
    if (r.left < p.left - 0.5 || r.right > p.right + 0.5 || r.top < p.top - 0.5 || r.bottom > p.bottom + 0.5) out.push(`outside its box: ${name(e)}`);
  });
  document.querySelectorAll('.lb-window, .lb-pic').forEach((e) => { if (e.getBoundingClientRect().height < (tv ? Math.min(h, w * 9 / 16) * 0.05 : 40)) out.push(`no picture left: ${name(e.parentElement!)} ${e.getBoundingClientRect().height}`); });
  return out;
});

/** A page with controllers that are only pretended: press() holds a button until the page has seen it */
interface Pads { pads: { buttons: { pressed: boolean }[]; id: string; index: number; mapping: string; axes: number[]; connected: boolean }[] }
const BUTTON = { choose: 0, back: 1, wish: 3, other: 9, up: 12, down: 13, left: 14, right: 15 };
export interface WithPads { page: Page; press(what: keyof typeof BUTTON, pad?: number): Promise<void>; /** false: pulled out */ plug(pad: number, on: boolean): Promise<void> }
export async function withPads(browser: Browser, count: number): Promise<WithPads> {
  const page = listen(await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage());
  await page.addInitScript((n) => {
    const w = window as unknown as Pads;
    w.pads = Array.from({ length: n }, (_, index) => ({ index, id: 'Pretended (STANDARD GAMEPAD)', mapping: 'standard', connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false })) }));
    navigator.getGamepads = () => w.pads.map((p) => (p.connected ? p : null)) as unknown as Gamepad[];
  }, count);
  const frames = () => page.evaluate(() => new Promise<void>((done) => { let n = 3; const next = (): void => { if (n--) requestAnimationFrame(next); else done(); }; next(); }));
  /** The lobby and the game in its frame both see the same controllers */
  const hold = (what: keyof typeof BUTTON, pad: number, pressed: boolean) => Promise.all(page.frames().map((f) => f.evaluate(([b, p, on]) => { (window as unknown as Pads).pads[p]!.buttons[b]!.pressed = on; }, [BUTTON[what], pad, pressed] as const)));
  return { page, plug: (pad, on) => page.evaluate(([p, c]) => { (window as unknown as Pads).pads[p]!.connected = c; }, [pad, on] as const), press: async (what, pad = 0) => { await frames(); await hold(what, pad, true); await frames(); await hold(what, pad, false); await frames(); } };
}

/** Only where everything comes to rest is looked at */
export const atRest = (page: View): Promise<unknown> => page.addStyleTag({ content: '*, *::before, *::after { animation-duration: .01s !important; animation-delay: 0s !important; transition: none !important; }' });

/** From take() on the page only gets what the test shows it, with the people who are really there */
export async function studio(page: Page): Promise<{ /** Who is there, whoever holds the page first */ take(): string[]; /** people: only these are there, everybody if it is left out */ show(picture: object, view: object, people?: readonly string[]): void }> {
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
    take: () => { taken = true; const you = Object.keys(last!.phones as object)[0]!; return [you, ...(last!.session as { players: { id: string }[] }).players.map((p) => p.id).filter((id) => id !== you)]; },
    show: (picture, view, people) => {
      const you = Object.keys(last!.phones as object)[0]!, session = last!.session as { players: { id: string }[] };
      send(JSON.stringify({ ...last, session: { ...session, players: session.players.filter((p) => !people || people.includes(p.id)) }, screen: picture, phones: { [you]: view } }));
    },
  };
}

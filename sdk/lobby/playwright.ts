/** The test lobby without a window, for browser tests of a game with Playwright. Every device is a page in a browser of its own, as in real life. */
import type { Browser, BrowserContext, Frame, FrameLocator, Page } from '@playwright/test';
import type { Result } from '../contract';
import { SCREEN, type Device, type Member, type Someone } from './evening';
import { startLobby, type LobbyOptions, type RunningLobby } from './server';
import { Surfaces, type SurfaceException, type SurfaceFinding, type SurfaceOptions } from './surface';

export type { Someone } from './evening';
export { lookAt, Surfaces, surfaceText, type Looked, type Surface, type SurfaceException, type SurfaceFinding, type SurfaceOptions, type SurfaceRule } from './surface';
/** With the desk, but without pages of its own */
export { startLobby, type LobbyOptions, type RunningLobby } from './server';

/** By where they are on an Xbox controller, in the order of the standard Gamepad */
const BUTTONS = { a: 0, b: 1, x: 2, y: 3, lb: 4, rb: 5, lt: 6, rt: 7, back: 8, start: 9, ls: 10, rs: 11, up: 12, down: 13, left: 14, right: 15, home: 16 } as const;
export type Button = keyof typeof BUTTONS;
export interface Holding {
  /** Buttons that are pressed down, or how far for a trigger */
  buttons?: readonly Button[] | Partial<Record<Button, number>>;
  /** Right and down are 1 */
  left?: readonly [x: number, y: number];
  right?: readonly [x: number, y: number];
}
export interface Size { width: number; height: number }
export interface TestOptions extends Omit<LobbyOptions, 'port' | 'pretendPads'> {
  /** Further servers that the page of the game may ask, besides the one it comes from. Asking any other is a problem. */
  servers?: readonly string[];
  /** Of the pages. phone: with a finger instead of a mouse. */
  sizes?: { screen?: Size; phone?: Size };
  /** false: begin() is called later */
  begin?: boolean;
}

const PHONES: readonly Size[] = [{ width: 360, height: 560 }, { width: 560, height: 360 }], SCREENS: readonly Size[] = [{ width: 1280, height: 720 }, { width: 1920, height: 1080 }, { width: 3840, height: 2160 }];

const sleep = (ms: number): Promise<void> => new Promise((r) => { setTimeout(r, ms); });

/** Runs in every page before anything else: real controllers, as the test wants them */
function pretendPads(): void {
  interface Told { couchgamesTestPads?: Record<string, { buttons: number[]; axes: number[]; id?: string } | null> }
  let list: (object | null)[] = [null, null, null, null];
  addEventListener('message', (e: MessageEvent) => {
    const told = (e.data as Told | null)?.couchgamesTestPads;
    if (!told) return;
    const before = list;
    list = [0, 1, 2, 3].map((index) => {
      const p = told[index];
      return p ? { id: p.id ?? `Pretended controller ${index}`, index, connected: true, mapping: 'standard', timestamp: performance.now(), axes: p.axes, buttons: p.buttons.map((value) => ({ value, pressed: value >= 0.5, touched: value > 0 })), vibrationActuator: null } : null;
    });
    list.forEach((gamepad, i) => { if (!gamepad !== !before[i]) dispatchEvent(Object.assign(new Event(gamepad ? 'gamepadconnected' : 'gamepaddisconnected'), { gamepad: gamepad ?? before[i] })); });
  });
  Object.defineProperty(navigator, 'getGamepads', { value: () => list, configurable: true });
}

export class TestLobby {
  private readonly pages = new Map<string, { context: BrowserContext; page: Page }>();
  constructor(private readonly browser: Browser, private readonly running: RunningLobby, private readonly options: TestOptions) {}

  /** What the game has done against the contract until now, and errors in its pages */
  get problems(): string[] { return this.running.evening.problems.map((p) => (p.device ? `${this.labelOf(p.device)}: ${p.text}` : p.text)); }
  /** Of the matches of this visit, with the ids of the people */
  get results(): readonly (Result & { devices: string[] })[] { return this.running.evening.results; }
  /** They are in the game at the moment */
  get playing(): string[] { return this.running.evening.members.filter((m) => m.inside).map((m) => m.person.name); }
  get host(): string { return this.running.evening.member(this.running.evening.host).person.name; }
  idOf(name: string): string { return this.running.evening.member(name).person.id; }

  private labelOf(id: string): string { return id === SCREEN ? SCREEN : this.running.evening.members.find((m) => m.person.id === id)?.person.name ?? id; }
  private at(who: string): string { return who === SCREEN ? SCREEN : this.running.evening.member(who).device; }

  /** The page of a device: 'screen', or the name of somebody who sits at it. The game is a frame in it, see game(). */
  page(who: string = SCREEN): Page {
    const p = this.pages.get(this.at(who));
    if (!p) throw new Error(`there is no device ${who}, there are ${Array.from(this.pages.keys(), (id) => this.labelOf(id)).join(', ') || 'none'}`);
    return p.page;
  }
  /** Where to look for something in the game, also after it was loaded again */
  game(who: string = SCREEN): FrameLocator { return this.page(who).frameLocator('#game iframe'); }
  /** For evaluate(). Another one after every reload. */
  async frame(who: string = SCREEN): Promise<Frame> {
    const handle = await this.page(who).locator('#game iframe').elementHandle(), frame = await handle?.contentFrame();
    if (!frame) throw new Error(`the game is not open at ${who}`);
    return frame;
  }

  /** All into the main menu of the game. Is there once the game says ready everywhere. */
  async begin(): Promise<void> { this.running.evening.begin(); await this.settled(); }
  /** All back into the lobby */
  end(): void { this.running.evening.end(); }

  /** Somebody comes in, during a visit right into the game. Returns whether there was a place for them. */
  async join(who: Someone): Promise<boolean> { const m = this.running.evening.join(who); await this.settled(); return m.inside; }
  leave(name: string): void { this.running.evening.leave(name); }
  /** Once more into the game, after leave() */
  async enter(name: string): Promise<boolean> { const inside = this.running.evening.enter(name); await this.settled(); return inside; }
  async change(name: string, to: Partial<Someone>): Promise<void> { this.running.evening.change(name, to); await this.settled(); }
  makeHost(name: string): void { this.running.evening.makeHost(name); }

  /** Their own device is without a line, or at a screen their controller is unplugged */
  async sleep(name: string): Promise<void> {
    const at = this.at(name);
    if (at !== SCREEN && this.running.evening.members.every((m) => m.device !== at || m.person.name === name || !m.person.here)) await this.pages.get(at)?.context.setOffline(true);
    this.running.evening.here(name, false);
  }
  async wake(name: string): Promise<void> { await this.pages.get(this.at(name))?.context.setOffline(false); this.running.evening.here(name, true); await this.settled(); }

  /** They choose their figure on the phone that is their controller, or are done with it. join() takes `choosing: true` as well. */
  choosing(name: string, on = true): void { this.running.evening.choosing(name, on); }

  /** The page of the device is loaded again, with everything it has stored */
  async reload(who: string = SCREEN): Promise<void> {
    const page = this.page(who), url = page.url();
    await page.goto('about:blank');
    this.running.evening.opens(this.at(who));
    await page.goto(url);
    await this.settled();
  }
  pause(who: string = SCREEN): void { this.running.evening.pause(this.at(who), true); }
  resume(who: string = SCREEN): void { this.running.evening.pause(this.at(who), false); }

  /** Holds buttons and sticks until the next call. Nothing: lets go of everything. */
  hold(name: string, { buttons = [], left = [0, 0], right = [0, 0] }: Holding = {}): void {
    const pressed = Array<number>(17).fill(0), how = Array.isArray(buttons) ? Object.fromEntries((buttons as Button[]).map((b) => [b, 1])) : buttons as Partial<Record<Button, number>>;
    for (const [b, value] of Object.entries(how)) pressed[BUTTONS[b as Button]] = value!;
    this.running.evening.press(name, { buttons: pressed, axes: [...left, ...right] });
  }
  /** Presses a button and lets go of it */
  async press(name: string, button: Button, ms = 100): Promise<void> { this.hold(name, { buttons: [button] }); await sleep(ms); this.hold(name); await sleep(ms); }

  /** Until all devices that are awake show something of the game. Throws with everything that is wrong if that takes too long. */
  async settled(): Promise<void> {
    const { evening } = this.running;
    for (const d of evening.devices) if (!this.pages.has(d.id)) await this.open(d);
    const waiting = (): Device[] => evening.devices.filter((d) => d.at !== 'ready' && (d.id === SCREEN || evening.members.some((m) => m.device === d.id && m.person.here)));
    while (waiting().length) {
      if (waiting().some((d) => d.stuck)) throw new Error(['the game does not get ready:', ...this.problems].join('\n  '));
      await sleep(20);
    }
  }
  /** Throws if there are problems. For the end of every test. */
  check(): void { if (this.problems.length) throw new Error(['the game does not keep to the contract:', ...this.problems].join('\n  ')); }

  /**
   * What is wrong with the menus, texts and buttons of the game at a device: docs/surfaces.md. The screen is looked at as from 4 metres,
   * everything else as in somebody's hand. sizes: phones upright and lying and the screen up to 3840 x 2160 if nothing else is said.
   * With Surfaces of your own the exceptions count for all looks of a test together.
   */
  async surface(who: string = SCREEN, { sizes, exceptions, ...options }: Partial<SurfaceOptions> & { sizes?: readonly Size[]; exceptions?: readonly SurfaceException[] | Surfaces } = {}): Promise<SurfaceFinding[]> {
    const page = this.page(who), before = page.viewportSize(), out: SurfaceFinding[] = [], screen = this.at(who) === SCREEN, fingers = this.running.evening.members.some((m) => m.device === this.at(who) && m.input === 'touch');
    const all = exceptions instanceof Surfaces ? exceptions : new Surfaces(exceptions), usual = screen ? SCREENS : fingers ? PHONES : [before ?? { width: 1280, height: 720 }];
    try {
      for (const size of sizes ?? usual) {
        await page.setViewportSize(size);
        const name = `${options.name ?? who}, ${size.width} x ${size.height}`;
        out.push(...(await all.look(await this.frame(who), { as: screen ? 'screen' : 'phone', ...options, name })).findings);
      }
    } finally { if (before) await page.setViewportSize(before); }
    return exceptions instanceof Surfaces ? out : [...out, ...all.unused()];
  }

  /** What is cut off, has to be scrolled or is too small to tap at a device, on the sizes that count for phones or on others */
  async tooSmall(who: string, sizes: readonly Size[] = [{ width: 360, height: 560 }, { width: 560, height: 360 }], least = 44): Promise<string[]> {
    const page = this.page(who), before = page.viewportSize(), out: string[] = [];
    for (const size of sizes) {
      await page.setViewportSize(size);
      await sleep(150);
      const found = await (await this.frame(who)).evaluate((px) => {
        const list: string[] = [], root = document.scrollingElement!;
        if (root.scrollWidth > innerWidth || root.scrollHeight > innerHeight) list.push('has to be scrolled');
        document.querySelectorAll<HTMLElement>('button, a[href], input, select, textarea, [role=button]').forEach((e) => {
          const r = e.getBoundingClientRect(), name = `"${(e.textContent || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 30)}"`;
          if (!r.width || !r.height) return;
          if (r.left < -0.5 || r.top < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) list.push(`${name} is cut off`);
          if (r.height < px - 0.5) list.push(`${name} is ${Math.round(r.height)} px high, not ${px}`);
        });
        return list;
      }, least);
      out.push(...found.map((f) => `${size.width} x ${size.height}: ${f}`));
    }
    if (before) await page.setViewportSize(before);
    return out;
  }

  async close(): Promise<void> {
    await Promise.all(Array.from(this.pages.values(), (p) => p.context.close()));
    await this.running.close();
  }

  private async open(d: Device): Promise<void> {
    const { sizes = {}, servers = [], game } = this.options, { evening, url } = this.running;
    const fingers = d.role === 'phone' || evening.members.some((m: Member) => m.device === d.id && m.input === 'touch'), viewport = fingers ? sizes.phone ?? { width: 360, height: 640 } : sizes.screen ?? { width: 1280, height: 720 };
    const context = await this.browser.newContext({ viewport, screen: viewport, hasTouch: fingers, locale: d.language });
    await context.addInitScript(pretendPads);
    const may = new Set([game, url, ...servers].map((s) => new URL(s).host)), seen = (address: string): void => {
      const { protocol, host, origin } = new URL(address);
      if (/^(https?|wss?):$/.test(protocol) && !may.has(host)) evening.problem(d.id, `asks another server: ${origin}`);
    };
    context.on('request', (r) => seen(r.url()));
    context.on('weberror', (e) => evening.problem(d.id, `error in the page: ${e.error().message}`));
    const page = await context.newPage();
    page.on('websocket', (w) => seen(w.url()));
    this.pages.set(d.id, { context, page });
    await page.goto(`${url}device/${encodeURIComponent(d.id)}`);
  }
}

/** Starts a lobby of its own for this test, and lets everybody into the game */
export async function openLobby(browser: Browser, options: TestOptions): Promise<TestLobby> {
  const lobby = new TestLobby(browser, await startLobby({ ...options, pretendPads: true }), options);
  try { if (options.begin !== false) await lobby.begin(); } catch (e) { await lobby.close(); throw e; }
  return lobby;
}

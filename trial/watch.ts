/** What the page measures by itself while somebody tries things: full screen, wake lock, connection, controllers, and what the test game in the frame says. */
import type { Texts } from './texts';

export interface Bench { fps: number; slow: number; missed: number }
interface Sound { auto: boolean; ms: number }
export interface Measured {
  sounds: Sound[];
  /** How often it was entered, and how often it ended without anybody wanting that */
  full: { on: number; lost: number; possible: boolean };
  wake: { on: number; lost: number; error: string };
  pads: string[];
  padsTop: string[];
  fingers: number;
  keys: string;
  vibrate: string;
  here: string;
  line: { opened: number; lost: number };
  bench: { page: Bench[]; frame: Bench[] };
  events: string[];
}
export const nothing = (): Measured => ({
  sounds: [], full: { on: 0, lost: 0, possible: false }, wake: { on: 0, lost: 0, error: '' }, pads: [], padsTop: [], fingers: 0, keys: '', vibrate: '', here: '',
  line: { opened: 0, lost: 0 }, bench: { page: [], frame: [] }, events: [],
});
type FromProbe =
  | { t: 'open'; ms: number } | { t: 'sound'; auto: boolean; ms: number; delay: number } | { t: 'mute' } | { t: 'touch'; most: number }
  | { t: 'vibrate'; ok: boolean } | { t: 'escape' } | { t: 'keys'; clicked: boolean } | { t: 'noPads'; why: string } | { t: 'rest'; s: number }
  | { t: 'pad'; index: number; id: string; mapping: string; buttons: number; axes: number; after: number }
  | { t: 'here'; storage: string; wake: string } | { t: 'bench'; r: Bench };

const MOST_EVENTS = 60;
type Keyboard = { lock?(keys: string[]): Promise<void> };

export class Watch {
  private socket: WebSocket | null = null;
  private lock: WakeLockSentinel | null = null;
  private running = false;
  private onBench: ((b: Bench) => void) | null = null;

  constructor(readonly m: Measured, private readonly started: number, private readonly changed: () => void) {}

  say(what: string): void {
    const s = Math.round((Date.now() - this.started) / 1000);
    this.m.events.push(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} ${what}`);
    if (this.m.events.length > MOST_EVENTS) this.m.events.splice(0, this.m.events.length - MOST_EVENTS);
    this.changed();
  }

  /** With the tap of a person: only then the browser allows full screen */
  start(landscape: boolean): void {
    this.fill(landscape);
    if (this.running) return;
    this.running = true;
    this.m.full.possible = !!document.documentElement.requestFullscreen;
    document.addEventListener('fullscreenchange', () => {
      const on = !!document.fullscreenElement;
      if (on) this.m.full.on++; else this.m.full.lost++;
      this.say(on ? 'full screen on' : 'full screen off');
    });
    document.addEventListener('visibilitychange', () => {
      this.say(document.hidden ? 'page hidden' : 'page visible');
      if (!document.hidden) this.wake();
    });
    window.addEventListener('gamepadconnected', (e) => { this.m.padsTop.push(e.gamepad.id.slice(0, 80)); this.say('controller in the page'); });
    window.addEventListener('gamepaddisconnected', () => this.say('controller gone in the page'));
    window.addEventListener('error', (e) => this.say(`error: ${e.message}`));
    window.visualViewport?.addEventListener('resize', () => { if (Math.abs(window.visualViewport!.scale - 1) > 0.02) this.say(`zoomed ${window.visualViewport!.scale.toFixed(2)}`); });
    this.connect();
    this.wake();
  }

  fill(landscape: boolean): void {
    const root = document.documentElement;
    if (!root.requestFullscreen || document.fullscreenElement) return;
    root.requestFullscreen({ navigationUI: 'hide' }).then(() => {
      // Only the outermost page may keep the Escape key for the game
      void (navigator as { keyboard?: Keyboard }).keyboard?.lock?.(['Escape']).catch(() => this.say('Escape stays with the browser'));
      this.turn(landscape);
    }, (e: Error) => this.say(`no full screen: ${e.name}`));
  }
  /** Rotbox lies on its side. In a frame it cannot turn the phone, because it is not the one that is in full screen. */
  turn(landscape: boolean): void {
    const o = screen.orientation as (ScreenOrientation & { lock?(to: string): Promise<void> }) | undefined;
    if (!o || !document.fullscreenElement) return;
    if (landscape) void o.lock?.('landscape').catch(() => { /* a computer */ }); else o.unlock();
  }

  private wake(): void {
    if (!navigator.wakeLock) { this.m.wake.error = 'unknown'; return; }
    if (this.lock && !this.lock.released) return;
    navigator.wakeLock.request('screen').then((l) => {
      this.lock = l;
      this.m.wake.on++;
      l.addEventListener('release', () => { this.m.wake.lost++; this.say('wake lock gone'); });
    }, (e: Error) => { this.m.wake.error = e.name; this.say(`no wake lock: ${e.name}`); });
  }

  /** As a lobby would have one. It opens no session: nobody counts as playing because of it. */
  private connect(): void {
    const socket = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`);
    this.socket = socket;
    let open = false;
    socket.onopen = () => { open = true; this.m.line.opened++; };
    socket.onclose = () => {
      if (open) { this.m.line.lost++; this.say('connection lost'); }
      if (this.socket === socket) window.setTimeout(() => this.connect(), 3000);
    };
  }

  /** From the test game in the frame */
  heard(data: unknown): void {
    const d = data as FromProbe;
    switch (d.t) {
      case 'open': this.say(`test game loaded after ${d.ms} ms`); return;
      case 'sound': this.m.sounds.push({ auto: d.auto, ms: d.ms }); this.say(`sound ${d.auto ? 'by itself' : 'after a touch'}, ${d.ms} ms, delay of the device ${d.delay} ms`); return;
      case 'mute': this.say('no sound without a touch'); return;
      case 'touch': this.m.fingers = Math.max(this.m.fingers, d.most); this.changed(); return;
      case 'vibrate': this.m.vibrate = d.ok ? 'ok' : 'refused'; this.changed(); return;
      case 'escape': this.say('Escape arrived in the frame'); return;
      case 'keys': this.m.keys = d.clicked ? 'clicked before' : 'ok'; this.say(`keys arrive in the frame${d.clicked ? ', clicked before' : ''}`); return;
      case 'noPads': this.say(`controllers refused in the frame: ${d.why}`); return;
      case 'rest': if (d.s >= 60) this.say(`untouched for ${d.s} s`); return;
      case 'here': this.m.here = `storage ${d.storage}, wake lock ${d.wake}`; this.changed(); return;
      case 'pad': {
        const name = `${d.id} (${d.mapping || 'raw'}, ${d.buttons} buttons, ${d.axes} axes)`;
        if (!this.m.pads.includes(name)) this.m.pads.push(name);
        this.say(`controller ${d.index + 1} in the frame, ${d.after} ms after loading`);
        return;
      }
      case 'bench': this.onBench?.(d.r); return;
    }
  }

  /** Both in turn, so that a device that gets warm is no worse for one of them */
  async compare(frame: () => HTMLIFrameElement | null): Promise<void> {
    const page = (window as { couchBench?: (ms: number) => Promise<Bench> }).couchBench;
    const wait = (ms: number) => new Promise<void>((done) => { window.setTimeout(done, ms); });
    await wait(700);
    if (page) this.m.bench.page = [await page(3000)];
    const answer = new Promise<Bench | null>((done) => { this.onBench = done; window.setTimeout(() => done(null), 9000); });
    frame()?.contentWindow?.postMessage('bench', '*');
    const inside = await answer;
    this.m.bench.frame = inside ? [inside] : [];
    this.changed();
  }
}

const bench = (b: Bench[]): string => b.map((x) => `${x.fps} (95 %: ${x.slow} ms, ${x.missed})`).join(', ') || '-';
/** The lines about what was measured */
export function lines(m: Measured, t: Texts['report']): string[] {
  const group = (auto: boolean) => m.sounds.filter((s) => s.auto === auto).map((s) => s.ms), own = group(true), touched = group(false);
  const sound = [own.length && `${t.auto} ${own.length}x (${own.join(', ')} ${t.ms})`, touched.length && `${t.touched} ${touched.length}x (${touched.join(', ')} ${t.ms})`].filter(Boolean).join('; ');
  const rows: [string, string][] = [
    [t.sound, sound || '-'], [t.full, m.full.possible ? `+${m.full.on} -${m.full.lost}` : t.no], [t.wake, `+${m.wake.on} -${m.wake.lost} ${m.wake.error}`.trim()],
    [t.pads, m.pads.join(' | ') || '-'], [t.padsTop, m.padsTop.join(' | ') || '-'], [t.keys, m.keys || '-'], [t.fingers, String(m.fingers || '-')], [t.vibrate, m.vibrate || '-'],
    [t.here, m.here || '-'], [t.smooth, `${bench(m.bench.page)} / ${bench(m.bench.frame)}`], [t.line, `+${m.line.opened} -${m.line.lost}`],
  ];
  return rows.map(([name, value]) => `${name}: ${value}`);
}

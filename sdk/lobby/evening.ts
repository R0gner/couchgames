/**
 * A pretended evening: people, devices and a visit in the game, as docs/platform.md says. It answers the game like the real lobby,
 * and writes down whatever breaks the contract. No DOM, no network and no clock: somebody calls tick() once a second.
 */
import { CONTRACT, fromGame, INPUTS, problemsOfResult, realPad, type Description, type GameMessage, type Group, type Input, type Leaving, type LobbyMessage, type Mode, type Person, type Result, type Seat } from '../contract';
import { PATIENCE } from '../frame';
import { COLORS, FIGURES, pictureOf } from './figures';

export interface Someone {
  name: string;
  /** Left out: the first one the game names that is still free */
  input?: Input;
  /** For a controller: null is a phone that is one, a number is a real one at the device. Left out: a phone. */
  pad?: number | null;
  /**
   * With `pad: null` a real controller of this name that only the lobby can read, as every one is in Firefox: its buttons come as
   * messages, like those of a phone. With a number what the seat says it is called.
   */
  padId?: string;
  /** Mode own: at whose device they sit. Left out: at one of their own. */
  with?: string;
  /** Of their own device, two letters */
  language?: string;
  /** They are still choosing their figure, see `choosing` in Person. For a phone that is a controller. */
  choosing?: boolean;
}
export interface PadState { buttons: number[]; axes: number[] }

export interface Member {
  person: Person;
  key: string;
  input: Input;
  pad: number | null;
  /** What their real controller is called, '' if nobody says it or it is a phone */
  padId: string;
  /** The device they sit at */
  device: string;
  /** false: in the lobby, and `why` says why they are not in the game, if it is not their own wish */
  inside: boolean;
  why: string;
  held: PadState;
  /** Their phone shows the figures to choose from. The game is only told if it is their controller. */
  choosing: boolean;
}
const seatOf = ({ person, key, input, pad, padId }: Member): Seat => ({ person: person.id, key, input, ...(input === 'controller' ? { pad, ...(padId ? { padId } : {}) } : {}) });
const chooses = (m: Member): boolean => m.choosing && m.input === 'controller' && !realPad(seatOf(m));
/** A real controller that the game hears about by messages */
const passedOn = (m: Member): boolean => m.pad === null && realPad(seatOf(m));

/** What the lobby shows over the game, with the question that has to be answered */
export type Asking = 'everybody' | 'who' | null;
export interface Device {
  id: string;
  label: string;
  role: 'screen' | 'phone' | 'own';
  language: string;
  /** Goes up when the page of the game is loaded anew by the lobby */
  turn: number;
  at: 'loading' | 'started' | 'ready';
  stuck: boolean;
  paused: boolean;
  asking: Asking;
  /** A match is running, or the game has not said whether */
  playing: boolean;
}
export interface Problem { device: string; text: string }
export interface Note { device: string; from: 'game' | 'lobby'; text: string }
export interface Played extends Result { devices: string[] }

export interface Settings {
  mode?: Mode;
  people?: readonly Someone[];
  /** Of the devices, if they say nothing else */
  language?: string;
  shared?: string;
}

const NAMES = ['Ada', 'Ben', 'Cem', 'Dora', 'Emil', 'Fay', 'Gustav', 'Hanna'];
const MOST_NOTES = 300, HOST_GONE = 20, PING_EVERY = 5;
export const SCREEN = 'screen';
const rest = (): PadState => ({ buttons: Array<number>(17).fill(0), axes: [0, 0, 0, 0] });
const secret = (): string => globalThis.crypto.randomUUID().replace(/-/g, '');

export class Evening {
  description: Description;
  mode: Mode;
  shared: string;
  language: string;
  host = '';
  /** null: everybody is in the lobby */
  visit: string | null = null;
  members: Member[] = [];
  devices: Device[] = [];
  problems: Problem[] = [];
  notes: Note[] = [];
  results: Played[] = [];

  private revision = 0;
  private count = 0;
  private last = '';
  private hostGone = 0;
  private readonly seconds = new Map<string, number>();
  private readonly loads = new Map<string, { loads: number; hellos: number }>();

  /** say: to the game on this device. changed: anything is different. */
  constructor(description: Description, settings: Settings, private readonly say: (device: string, message: LobbyMessage) => void, private readonly changed: () => void) {
    this.description = description;
    this.mode = settings.mode ?? (description.modes.couch ? 'couch' : 'own');
    this.language = settings.language ?? 'en';
    this.shared = settings.shared ?? this.language;
    const people = settings.people ?? Array.from({ length: Math.max(2, description.players.min) }, (_, i): Someone => (i ? { name: '' } : { name: '', input: this.inputs.find((x) => x === 'keyboard') }));
    for (const p of people.slice(0, settings.people ? undefined : description.players.max)) this.join(p);
  }

  /** What the game can be played with in this mode */
  get inputs(): readonly Input[] { return this.description.modes[this.mode]?.inputs ?? []; }

  // People

  member(name: string): Member {
    const m = this.members.find((x) => x.person.name === name || x.person.id === name);
    if (!m) throw new Error(`nobody is called ${name}, there are ${this.members.map((x) => x.person.name).join(', ') || 'no people'}`);
    return m;
  }

  /** Somebody comes into the lobby. In the middle of a visit they are in the game at once, if there is a place for them. */
  join(who: Someone): Member {
    const id = `p${++this.count}`, taken = (list: readonly string[], of: (m: Member) => string) => list.find((v) => !this.members.some((m) => of(m) === v)) ?? list[this.count % list.length]!;
    const name = who.name.trim() || taken([...NAMES, `Guest ${this.count}`], (m) => m.person.name);
    if (this.members.some((m) => m.person.name === name)) throw new Error(`there is already somebody called ${name}`);
    const color = taken(COLORS, (m) => m.person.color), figure = taken(FIGURES, (m) => m.person.figure);
    const m: Member = { person: { id, name, color, figure, picture: pictureOf(figure, color), here: true }, key: secret(), input: 'controller', pad: null, padId: '', device: id, inside: false, why: '', held: rest(), choosing: who.choosing === true };
    this.sit(m, who);
    this.members.push(m);
    if (!this.host) this.host = id;
    if (this.visit) this.enter(id); else this.update();
    if (who.language) { const d = this.devices.find((x) => x.id === m.device); if (d && d.role !== 'screen') d.language = who.language; }
    return m;
  }

  private sit(m: Member, { input, pad = null, padId = '', with: at }: Partial<Someone>): void {
    const allowed = this.inputs, keyboards = (device: string) => this.members.some((x) => x !== m && x.input === 'keyboard' && x.device === device);
    const device = (i: Input): string => (this.mode === 'couch' ? (i === 'phone' ? m.person.id : SCREEN) : at ? this.member(at).device : m.person.id);
    if (input && !INPUTS.includes(input)) throw new Error(`${input} is no input, there are ${INPUTS.join(', ')}`);
    // One keyboard for each device
    m.input = input ?? allowed.find((i) => i !== 'keyboard' || !keyboards(device(i))) ?? allowed[0] ?? 'controller';
    m.pad = m.input === 'controller' ? pad : null;
    m.padId = m.input === 'controller' ? padId : '';
    m.device = device(m.input);
    m.held = rest();
  }

  /** What stands in the way of a place in the game, or nothing */
  private against(m: Member): string {
    const { players, modes } = this.description, mode = modes[this.mode], others = this.members.filter((x) => x.inside && x !== m), beside = others.filter((x) => x.device === m.device);
    if (!mode) return `the game has no mode ${this.mode}`;
    if (!mode.inputs.includes(m.input)) return `the game cannot be played with ${m.input} in mode ${this.mode}, only with ${mode.inputs.join(', ')}`;
    if (others.length >= players.max) return `the game is for ${players.max} at most`;
    if (m.input === 'keyboard' && beside.some((x) => x.input === 'keyboard')) return 'somebody else has the keyboard already';
    if (m.pad !== null && beside.some((x) => x.pad === m.pad)) return `somebody else has controller ${m.pad} already`;
    if (this.mode === 'own' && beside.length >= (modes.own?.perDevice ?? 1)) return `only ${modes.own?.perDevice ?? 1} can share a device`;
    return '';
  }

  /** Into the game, or again after they have left. Their key is still the same. */
  enter(name: string): boolean {
    const m = this.member(name);
    if (m.inside) return true;
    m.why = this.against(m);
    if (!m.why && !this.visit) { this.begin(); return m.inside; }
    m.inside = !m.why;
    this.update();
    return m.inside;
  }

  /** Back into the lobby. The last one ends the visit. */
  leave(name: string): void { this.out([this.member(name)]); }
  private out(who: Member[]): void {
    for (const m of who) { m.inside = false; m.why = ''; }
    if (!this.members.some((m) => m.inside)) this.visit = null;
    this.update();
  }
  /** Out of the lobby as well */
  remove(name: string): void {
    const m = this.member(name);
    this.members = this.members.filter((x) => x !== m);
    this.out([m]);
  }

  /** Their device sleeps, their line is gone or their controller unplugged, or it is back */
  here(name: string, here: boolean): void {
    const m = this.member(name);
    m.person.here = here;
    if (!here) m.held = rest();
    this.update();
    if (passedOn(m)) this.hear(m, here ? m.held : { buttons: [], axes: [] });
  }

  /** They choose their figure on their phone, or are done with it */
  choosing(name: string, on: boolean): void {
    const m = this.member(name);
    m.choosing = on;
    if (on) m.held = rest();
    this.update();
  }

  change(name: string, to: Partial<Someone>): void {
    const m = this.member(name);
    // Another controller is not called like the one before
    this.sit(m, { input: m.input, pad: m.pad, ...('pad' in to || 'input' in to ? {} : { padId: m.padId }), ...to });
    if (m.inside) { m.why = this.against(m); m.inside = !m.why; if (!this.members.some((x) => x.inside)) this.visit = null; }
    this.update();
  }

  makeHost(name: string): void { this.host = this.member(name).person.id; this.hostGone = 0; this.update(); }

  /** What somebody presses at the moment. Returns whether the game is told by a message, and not by navigator.getGamepads(). */
  press(name: string, held: Partial<PadState>): boolean {
    const m = this.member(name);
    if (m.input !== 'controller') throw new Error(`${m.person.name} has no controller, but ${m.input}`);
    // There is nothing to press while the figures are shown
    if (chooses(m)) return true;
    m.held = { buttons: rest().buttons.map((_, i) => held.buttons?.[i] ?? 0), axes: rest().axes.map((_, i) => held.axes?.[i] ?? 0) };
    if (m.pad !== null) { this.changed(); return false; }
    if (m.person.here) this.hear(m, m.held);
    return true;
  }
  private hear(m: Member, held: PadState): void {
    const at = this.devices.find((d) => d.id === m.device);
    if (m.inside && at && at.at !== 'loading') this.say(at.id, { t: 'pad', person: m.person.id, ...held });
  }

  // The visit

  /** All who find a place go into the main menu of the game. Throws if the game cannot be started like this. */
  begin(): void {
    if (this.visit) throw new Error('they are in the game already');
    this.members.forEach((m) => { m.inside = false; });
    for (const m of [this.members.find((x) => x.person.id === this.host), ...this.members]) if (m && !m.inside) { m.why = this.against(m); m.inside = !m.why; }
    const inside = this.members.filter((m) => m.inside).length, { min } = this.description.players;
    if (inside < min) {
      const why = this.members.filter((m) => m.why).map((m) => `${m.person.name}: ${m.why}`);
      this.members.forEach((m) => { m.inside = false; });
      throw new Error([`the lobby does not start the game, it needs ${min} people who can play and there are ${inside}`, ...why].join('; '));
    }
    this.visit = secret();
    this.revision = 0;
    this.last = '';
    this.results = [];
    // New keys, nobody is known from the visit before
    for (const m of this.members) { m.key = secret(); m.held = rest(); }
    this.devices = [];
    this.update();
  }
  end(): void { if (this.visit) this.out(this.members); }

  /** For a new evening with other settings. The people stay, with the input that is possible then. */
  setMode(mode: Mode): void {
    this.end();
    this.mode = mode;
    const possible = this.description.modes[mode]?.inputs ?? [];
    for (const m of this.members) this.sit(m, possible.includes(m.input) ? { input: m.input, pad: m.pad, padId: m.padId } : {});
    this.devices = [];
    this.update();
  }
  setLanguages(language: string, shared: string): void {
    this.end();
    this.language = language;
    this.shared = shared;
    this.devices = [];
    this.update();
  }

  // Devices

  device(id: string): Device {
    const d = this.devices.find((x) => x.id === id) ?? this.devices.find((x) => x.id === this.members.find((m) => m.person.name === id)?.device);
    if (!d) throw new Error(`there is no device ${id}, there are ${this.devices.map((x) => x.id).join(', ') || 'none'}`);
    return d;
  }
  /** The page is loaded anew, by the lobby. A game that loads itself again does the same by saying hello. */
  reload(id: string): void { const d = this.device(id); d.turn++; this.fresh(d); this.changed(); }
  private fresh(d: Device): void { d.at = 'loading'; d.stuck = false; this.seconds.set(d.id, 0); this.loads.set(d.id, { loads: 0, hellos: 0 }); }

  /** The frame is made anew without a wish of the lobby: the whole page of the device was loaded again */
  opens(id: string): void { const d = this.devices.find((x) => x.id === id); if (d) { this.fresh(d); this.changed(); } }
  /** The line of a device is back: what it may have missed */
  back(id: string): void {
    const d = this.devices.find((x) => x.id === id);
    if (d && d.at !== 'loading') { this.tell(d, { t: 'group', group: this.group(), seats: this.seats(id) }); this.tell(d, { t: 'pause', on: d.paused }); }
  }

  pause(id: string, on: boolean): void {
    const d = this.device(id);
    if (d.paused === on) return;
    d.paused = on;
    if (d.at !== 'loading') this.tell(d, { t: 'pause', on });
    this.changed();
  }

  private tell(d: Device, message: LobbyMessage): void {
    if (message.t !== 'ping') this.note(d.id, 'lobby', message.t === 'pause' ? `pause ${message.on ? 'on' : 'off'}` : message.t === 'group' ? `group, revision ${message.group.revision}` : message.t);
    this.say(d.id, message);
  }

  group(): Group {
    const people = this.members.filter((m) => m.inside).map((m) => ({ ...m.person, ...(chooses(m) ? { choosing: true as const } : {}) }));
    return { revision: this.revision, host: this.host, people };
  }
  seats(device: string): Seat[] {
    return this.members.filter((m) => m.inside && m.device === device).map(seatOf);
  }

  /** Who is where after something has changed, and everybody is told */
  private update(): void {
    const inside = this.members.filter((m) => m.inside);
    if (inside.length && !inside.some((m) => m.person.id === this.host)) this.host = (inside.find((m) => m.person.here) ?? inside[0]!).person.id;
    if (!this.members.some((m) => m.person.id === this.host)) this.host = this.members[0]?.person.id ?? '';

    const wanted = this.visit ? [...(this.mode === 'couch' ? [SCREEN] : []), ...new Set(inside.map((m) => m.device).filter((d) => d !== SCREEN))] : [];
    this.devices = wanted.map((id) => {
      const role = id === SCREEN ? 'screen' as const : this.mode === 'own' ? 'own' as const : 'phone' as const;
      const label = id === SCREEN ? 'Screen' : inside.filter((m) => m.device === id).map((m) => m.person.name).join(', ');
      const known = this.devices.find((d) => d.id === id);
      if (known) { known.label = label; return known; }
      const d: Device = { id, label, role, language: role === 'screen' ? this.shared : this.language, turn: 1, at: 'loading', stuck: false, paused: false, asking: null, playing: true };
      this.fresh(d);
      return d;
    });

    const now = JSON.stringify([this.visit, this.host, inside.map(({ person, input, pad, padId, device }) => [person, input, pad, padId, device]), inside.map(chooses)]);
    if (this.visit && now !== this.last) {
      this.last = now;
      this.revision++;
      const group = this.group();
      for (const d of this.devices) if (d.at !== 'loading') this.tell(d, { t: 'group', group, seats: this.seats(d.id) });
    }
    this.changed();
  }

  // What the game says

  problem(device: string, text: string): void {
    if (this.problems.some((p) => p.device === device && p.text === text)) return;
    this.problems.push({ device, text });
    this.changed();
  }
  private note(device: string, from: Note['from'], text: string): void {
    this.notes.push({ device, from, text });
    if (this.notes.length > MOST_NOTES) this.notes.shift();
  }

  /** The frame has loaded a page. Every page has one hello. */
  loaded(id: string): void { const l = this.loads.get(id); if (l) l.loads++; }

  heard(id: string, data: unknown): void {
    const d = this.devices.find((x) => x.id === id), t = (data as { t?: unknown } | null)?.t;
    // Other tools talk through postMessage as well
    if (!d || typeof data !== 'object' || data === null || !('couchgames' in data)) return;
    const message = fromGame(data);
    if (t !== 'pong') this.note(id, 'game', message?.t === 'result' ? `result ${message.match}` : message?.t === 'leave' && message.who ? `leave, ${message.who}` : String(t));
    if (!message) {
      const kinds: Record<string, () => string> = {
        result: () => `result: ${problemsOfResult(data).join('; ') || 'not as the contract says'}`,
        hello: () => 'hello: contract has to be a whole number',
      };
      const known = typeof t === 'string' && Object.prototype.hasOwnProperty.call(kinds, t) ? kinds[t]!() : `the message ${JSON.stringify(t)} is not in the contract, the lobby ignores it`;
      this.problem(id, known);
      return;
    }
    if (message.t === 'leave' && message.who === undefined && 'who' in data && data.who !== undefined) this.problem(id, `leave: who is ${JSON.stringify(data.who)}, it has to be me or everybody`);
    // Asked before it was loaded anew
    if (d.at === 'loading' && message.t === 'pong') return;
    if (d.at === 'loading' && message.t !== 'hello') { this.problem(id, `${message.t} came before hello was answered with start`); return; }
    this.seconds.set(id, 0);
    d.stuck = false;
    this.answer(d, message);
    this.changed();
  }

  private answer(d: Device, message: GameMessage): void {
    switch (message.t) {
      case 'hello': {
        const l = this.loads.get(d.id)!;
        // A page can say it before it is loaded completely, but not twice
        if (++l.hellos > l.loads + 1) { this.problem(d.id, 'hello came twice from the same page: call connect() once'); l.hellos--; }
        if (message.contract !== CONTRACT) { this.problem(d.id, `hello: the game speaks contract ${message.contract}, the lobby ${CONTRACT}`); return; }
        d.at = 'started';
        d.playing = true;
        const role = d.role, language = role === 'screen' ? this.shared : d.language;
        this.tell(d, { t: 'start', visit: this.visit!, enter: 'menu', mode: this.mode, role, group: this.group(), seats: this.seats(d.id), language, shared: this.shared });
        if (d.paused) this.tell(d, { t: 'pause', on: true });
        break;
      }
      case 'ready': d.at = 'ready'; break;
      case 'result': this.result(d.id, message); break;
      case 'leave': this.wantsOut(d, message.who); break;
      case 'playing': d.playing = message.on; break;
      // The test lobby only notes it
      case 'code': case 'pong': break;
    }
  }

  private result(device: string, { match, together, rounds, points, winners }: Result): void {
    const result = { match, together, rounds, points, winners: winners.slice().sort() };
    // Whoever has left may be in it
    const strangers = [...Object.keys(points), ...winners].filter((id) => !/^p\d+$/.test(id) || Number(id.slice(1)) > this.count);
    if (strangers.length) this.problem(device, `result ${match}: nobody has the id ${strangers[0]}`);
    const same = (r: Result): string => JSON.stringify([r.together, r.rounds, Object.entries(r.points).sort(([a], [b]) => (a < b ? -1 : 1)), r.winners]);
    const known = this.results.find((r) => r.match === match);
    if (!known) { this.results.push({ ...result, devices: [device] }); return; }
    if (same(known) !== same(result)) this.problem(device, `result ${match}: ${known.devices.includes(device) ? 'came again with something else, every match needs an id of its own' : `is not the same as from ${known.devices[0]}`}`);
    if (!known.devices.includes(device)) known.devices.push(device);
  }

  /** The lobby asks, unless the game has asked already or there is nothing to ask */
  private wantsOut(d: Device, who?: Leaving): void {
    const at = this.members.filter((m) => m.inside && m.device === d.id), others = this.members.some((m) => m.inside && !at.includes(m)), host = at.some((m) => m.person.id === this.host);
    // No match is running, so nothing is lost: whoever decides takes everybody along
    if (!who && !d.playing && (host || d.role === 'screen')) { this.end(); return; }
    if (d.role === 'screen') { if (who) this.end(); else this.ask(d, 'everybody'); return; }
    if (who === 'everybody' && !host) this.note(d.id, 'lobby', 'only the host or a screen can decide for everybody, so only this device leaves');
    if (host && who === 'everybody') { this.end(); return; }
    if (host && others && !who) { this.ask(d, 'who'); return; }
    this.out(at);
  }
  private ask(d: Device, asking: Asking): void { d.asking = asking; this.pause(d.id, asking !== null); }

  /** What was tapped in the question of the lobby */
  choose(id: string, what: 'stay' | Leaving): void {
    const d = this.device(id);
    this.ask(d, null);
    if (what === 'everybody') this.end();
    if (what === 'me') this.out(this.members.filter((m) => m.inside && m.device === d.id));
  }

  /** Once a second. slept: the computer has, so nobody has waited. */
  tick(slept = false): void {
    if (slept) { this.seconds.forEach((_, id) => this.seconds.set(id, 0)); return; }
    for (const d of this.devices) this.wait(d);
    const host = this.members.find((m) => m.person.id === this.host), next = this.members.find((m) => m.inside && m.person.here);
    this.hostGone = this.visit && host && !host.person.here ? this.hostGone + 1 : 0;
    if (this.hostGone >= HOST_GONE && next) this.makeHost(next.person.id);
  }
  private wait(d: Device): void {
    // A device that sleeps says nothing
    if (!this.members.some((m) => m.device === d.id && m.person.here) && d.id !== SCREEN) return;
    const s = this.seconds.get(d.id)! + 1, words = { loading: 'hello', started: 'ready', ready: 'pong' } as const, word = words[d.at];
    this.seconds.set(d.id, s);
    if (d.at === 'ready' && s % PING_EVERY === 0) this.say(d.id, { t: 'ping' });
    if (s < PATIENCE[word] || d.stuck) return;
    d.stuck = true;
    const why = { hello: 'is connect() called right at the start, and may the lobby show the page (frame-ancestors, X-Frame-Options)?', ready: 'call lobby.ready() as soon as there is something to see', pong: 'the page hangs, or a debugger has stopped it' };
    this.problem(d.id, `no ${word} for ${PATIENCE[word]} seconds: ${why[word]}`);
    this.changed();
  }
}

/**
 * One visit of a group to one game: the menu, any number of matches, and the standing over all of them. Who is in it is said by
 * the lobby, through the pages. No network and no real time in here, so that tests can play it.
 */
import { COLORS } from '../../frame/colors';
import type { Language } from '../../frame/content';
import type { Game, PlayerId } from '../../frame/game';
import { hash } from '../../frame/hash';
import { FIGURES, isFigure, type FigureId } from '../../frame/look';
import { cleanName } from '../../frame/protocol';
import { isLanguage } from '../../frame/texts/language';
import type { Kind } from '../../server/keep';
import type { Link } from '../../server/part';
import { ROUND_POINTS, type Group, type Result, type Seat, type Start } from '../contract';
import { Clock } from './clock';
import { Play, dayOf, type SavedPlay, type Situation } from './play';
import type { FromPage, ToPage } from './protocol';

/** A game as the engine needs it */
export interface Rounds {
  game: Game;
  /** How many rounds a match has that was played to its end */
  rounds(state: unknown): number;
  /** Ids that devices remember from evening to evening, by their hash. Everything else is forgotten with the room. */
  known: ReadonlyMap<string, string>;
}
export type AllRounds = Readonly<Record<string, Rounds>>;

interface Member { id: PlayerId; name: string; color: number; look: FigureId; goneAt: number }
/**
 * screen: shows the picture for all. brought: what the lobby has told it last. seats: who of those there sits here, as far as they are
 * in the newest list. Nothing says that a device has only one of screen and seats. told: so much of what has come does it know.
 */
interface Device { screen: boolean; brought: { group: Group; seats: readonly Seat[] }; seats: PlayerId[]; told?: number }

export interface SavedRoom {
  visit: string;
  game: string;
  language: Language;
  now: number;
  acted: number;
  emptyAt: number;
  revision: number;
  host: PlayerId;
  /** key: only in files from before `keys` */
  members: (Member & { here: boolean; key?: string | null })[];
  /** Of everybody who was ever here */
  keys?: Record<PlayerId, string>;
  since?: Record<PlayerId, number>;
  screens: number;
  /** Points over all matches, also of those who have left */
  standing: Record<PlayerId, number>;
  played: number;
  result: Result | null;
  play: SavedPlay;
}

/** A phone that sleeps for a moment is not gone yet, and a new one needs a moment to load */
const HERE_MS = 6000;
/** A room where nobody has played yet has nothing to lose: whoever comes back opens it again */
const UNUSED_MS = 60_000;
/** So many different people in one visit. Their keys count for as long as the room is there. */
const MOST_KNOWN = 64;
const EMPTY_MS = 45 * 60_000, IDLE_MS = 12 * 3600_000, PLAYING_MS = 20 * 60_000;
const check = (right: boolean): void => { if (!right) throw new Error('not a room'); };

export class Room {
  private members: Member[] = [];
  /** Of everybody who ever sat here: an id belongs to the first key that came with it */
  private readonly keys = new Map<PlayerId, string>();
  /** How much had come before they sat down: that they have not seen */
  private readonly since = new Map<PlayerId, number>();
  private readonly devices = new Map<Link, Device>();
  private readonly last = new Map<Link, string>();
  private clock: Clock;
  private play: Play;
  private revision = -1;
  private host: PlayerId = '';
  private standing: Record<PlayerId, number> = {};
  private played = 0;
  private result: Result | null = null;
  private acted: number;
  emptyAt: number;
  /** After a restart: who has to come back before the clock runs again */
  private awaited: { seats: PlayerId[]; screens: number } = { seats: [], screens: 0 };
  changed = true;

  constructor(readonly visit: string, private readonly rounds: Rounds, private readonly language: Language, now: number, private readonly random: () => number) {
    this.clock = new Clock(now);
    this.play = new Play({ [rounds.game.id]: rounds.game }, random);
    this.acted = this.emptyAt = now;
  }
  private get now(): number { return this.clock.now; }
  get connected(): boolean { return this.devices.size > 0; }
  get game(): string { return this.rounds.game.id; }

  // ---- over a restart of the server

  save(): SavedRoom {
    return {
      visit: this.visit, game: this.game, language: this.language, now: this.now, acted: this.acted, emptyAt: this.connected ? this.now : this.emptyAt, revision: this.revision, host: this.host,
      members: this.members.map((m) => ({ ...m, here: this.at(m.id), goneAt: this.at(m.id) ? this.now : m.goneAt })), keys: Object.fromEntries(this.keys), since: Object.fromEntries(this.since),
      screens: this.screens, standing: this.standing, played: this.played, result: this.result, play: this.play.save(),
    };
  }

  /** Throws if it is no room, it was read from a file */
  static restore(saved: SavedRoom, all: AllRounds, now: number, random: () => number, gone: number, sameRules: boolean): Room {
    check(!!saved && typeof saved === 'object' && typeof saved.visit === 'string' && saved.visit.length >= 16 && Object.prototype.hasOwnProperty.call(all, saved.game) && isLanguage(saved.language));
    check([saved.now, saved.acted, saved.emptyAt, saved.revision, saved.played, saved.screens].every(Number.isFinite) && Array.isArray(saved.members) && !!saved.play && typeof saved.play === 'object');
    check(!!saved.standing && typeof saved.standing === 'object' && Object.values(saved.standing).every(Number.isFinite));
    const room = new Room(saved.visit, all[saved.game]!, saved.language, saved.now, random);
    room.clock = Clock.stopped(saved.now, now);
    room.acted = saved.acted - gone;
    room.emptyAt = saved.emptyAt - gone;
    for (const m of saved.members) {
      check(!!m && typeof m.id === 'string' && cleanName(m.name) !== '' && Number.isInteger(m.color) && isFigure(m.look) && (m.key == null || typeof m.key === 'string') && Number.isFinite(m.goneAt));
      room.members.push({ id: m.id, name: m.name, color: m.color, look: m.look, goneAt: m.here ? saved.now : m.goneAt - gone });
    }
    const keys = Object.entries(saved.keys ?? Object.fromEntries(saved.members.flatMap((m) => (m.key ? [[m.id, m.key]] : []))));
    check(keys.every(([, key]) => typeof key === 'string'));
    for (const [id, key] of keys) room.keys.set(id, key as string);
    Object.assign(room, { revision: saved.revision, host: saved.host, standing: { ...saved.standing }, played: saved.played });
    room.awaited = { seats: saved.members.filter((m) => m.here).map((m) => m.id), screens: saved.screens };
    room.play = Play.restore(saved.play, { [saved.game]: all[saved.game]!.game }, random, sameRules, room.situation());
    if (room.play.over) room.result = saved.result;
    for (const [id, n] of Object.entries(saved.since ?? {})) room.since.set(id, n);
    return room;
  }

  private pass(now: number): void {
    const { seats, screens } = this.awaited;
    this.clock.go(now, () => this.screens >= screens && !this.members.some((m) => seats.includes(m.id) && !this.at(m.id)));
  }

  // ---- who is there

  /** A device brings what the lobby has told it. Null if it is in, otherwise why not: somebody claims a seat that belongs to somebody else. */
  enter(link: Link, start: Start, now: number): 'refused' | 'busy' | null {
    this.pass(now);
    const no = this.against(start.seats);
    if (no) return no;
    // `own`: somebody without the common screen in front of them needs both, the picture for all and their own view
    const screen = start.role !== 'phone';
    this.devices.set(link, { screen, brought: { group: start.group, seats: start.seats }, seats: [] });
    this.settle();
    // Only now: they may be the last one that everything is standing still for
    this.pass(now);
    this.touch();
    return null;
  }
  private against(seats: readonly Seat[]): 'refused' | 'busy' | null {
    if (seats.some((s) => (this.keys.get(s.person) ?? s.key) !== s.key)) return 'refused';
    return this.keys.size + seats.filter((s) => !this.keys.has(s.person)).length > MOST_KNOWN ? 'busy' : null;
  }

  /**
   * Which list counts, and who sits where. A newer list only counts from a device of somebody who was here before and is in the one
   * before it, as long as there is one. Everything else waits: whoever is new sits down as soon as such a list has them, and
   * whoever has left does not come back with an old one.
   */
  private settle(): void {
    const before = this.members.filter((m) => this.at(m.id));
    const known = ({ brought }: Device): boolean => brought.seats.some((s) => this.keys.get(s.person) === s.key && this.members.some((m) => m.id === s.person));
    for (;;) {
      const all = Array.from(this.devices.values()), trusted = all.filter(known);
      const next = (trusted.length ? trusted : all).sort((a, b) => b.brought.group.revision - a.brought.group.revision)[0];
      if (!next || next.brought.group.revision <= this.revision) break;
      this.bring(next.brought.group);
      this.sit();
    }
    this.sit();
    for (const { id } of before) { const m = this.members.find((x) => x.id === id); if (m && !this.at(id)) m.goneAt = this.now; }
  }
  /** The first key that comes with a person is theirs for the whole visit */
  private sit(): void {
    for (const device of this.devices.values()) {
      device.seats = device.brought.seats.filter((s) => this.members.some((m) => m.id === s.person) && (this.keys.get(s.person) ?? s.key) === s.key).map((s) => {
        this.keys.set(s.person, s.key);
        // Whoever comes in the middle still sees the question that is there
        if (!this.since.has(s.person)) this.since.set(s.person, Math.max(0, this.play.used.length - (this.play.id && !this.play.over ? 1 : 0)));
        return s.person;
      });
    }
  }

  private bring({ revision, host, people }: Group): void {
    this.revision = revision;
    this.host = host;
    const before = this.members;
    this.members = [];
    // Those who were there keep their colour and figure if the lobby says something that we do not know
    const colors = people.map((p) => COLORS.indexOf(p.color.toLowerCase())), looks = people.map((p) => p.figure);
    people.forEach((p, i) => {
      const was = before.find((m) => m.id === p.id);
      const color = this.free(colors[i]!, colors, COLORS.map((_, n) => n), (m) => m.color), look = this.free(looks[i] as FigureId, looks, FIGURES, (m) => m.look);
      this.members.push({ id: p.id, name: cleanName(p.name) || p.id, color, look, goneAt: was?.goneAt ?? this.now });
    });
    // With too few the match cannot go on
    if (this.play.id && !this.play.over && people.length < this.rounds.game.players.min) this.play.end();
  }

  /** What the lobby says if there is such a thing and nobody has it, otherwise something that nobody has or wants */
  private free<T>(wanted: T, others: readonly unknown[], all: readonly T[], of: (m: Member) => T): T {
    const taken = this.members.map(of);
    if (all.includes(wanted) && !taken.includes(wanted)) return wanted;
    return all.find((x) => !taken.includes(x) && !others.includes(x)) ?? all.find((x) => !taken.includes(x)) ?? all[0]!;
  }

  disconnect(link: Link, now: number): void {
    this.pass(now);
    const device = this.devices.get(link);
    if (!device) return;
    this.devices.delete(link);
    this.last.delete(link);
    for (const m of this.members) if (device.seats.includes(m.id) && !this.at(m.id)) m.goneAt = this.now;
    // Somebody else may be the one whose list counts now
    this.settle();
    if (!this.devices.size) this.emptyAt = this.now;
    this.changed = true;
    this.update();
  }

  // ---- what people do

  message(link: Link, message: Exclude<FromPage, { t: 'enter' }>, now: number): void {
    this.pass(now);
    const device = this.devices.get(link);
    if (!device) return;
    const host = device.seats.includes(this.host);
    switch (message.t) {
      case 'known': this.remember(message.days); return;
      case 'group':
        if (this.against(message.seats)) return;
        device.brought = { group: message.group, seats: message.seats };
        this.settle();
        break;
      case 'start':
        if (!host || !this.play.start(this.game, message.option, this.situation())) return;
        this.result = null;
        break;
      case 'menu':
        if (!host || !this.play.id) return;
        this.play.end();
        this.result = null;
        break;
      case 'move':
        if (!device.seats.includes(message.person) || !this.members.some((m) => m.id === message.person)) return;
        this.play.move(message.person, message.move, this.situation());
        break;
      default: return;
    }
    this.touch();
  }

  /** What a device has seen on other evenings. Whatever the game does not have (any more) is left out. */
  private remember(days: unknown): void {
    if (!days || typeof days !== 'object') return;
    const { known } = this.rounds, today = dayOf(this.now);
    this.play.remember(Object.entries(days).flatMap(([name, day]: [string, unknown]): [string, number][] => {
      const id = known.get(name);
      return id !== undefined && typeof day === 'number' && day >= 0 ? [[id, Math.min(today, Math.floor(day))]] : [];
    }));
    this.changed = true;
  }

  /** At once and not at the end: a TV is switched off whenever somebody likes. After a break a device gets what it has missed. */
  private tell(link: Link, device: Device): void {
    const { used } = this.play, { seats } = device.brought;
    const from = device.told ?? (seats.length ? Math.min(...device.seats.map((id) => this.since.get(id) ?? used.length)) : 0);
    // Nobody sits there yet
    if (from === Infinity) return;
    device.told = used.length;
    const names = used.slice(from).map(hash).filter((name) => this.rounds.known.has(name));
    if (names.length) this.send(link, { t: 'seen', day: dayOf(this.now), names });
  }

  private touch(): void {
    this.acted = this.now;
    this.changed = true;
    this.update();
  }

  tick(now: number): void {
    this.pass(now);
    // Nobody misses anything: the game stands still while everybody is gone
    if (!this.clock.stands && this.members.some((m) => this.here(m))) this.play.tick(this.situation());
    this.update();
  }

  // ---- what everybody sees

  private get screens(): number { return Array.from(this.devices.values()).filter((d) => d.screen).length; }
  /** Sits at a device that is connected */
  private at(id: PlayerId): boolean { return Array.from(this.devices.values()).some((d) => d.seats.includes(id)); }
  private here(m: Member): boolean { return this.at(m.id) || this.now - m.goneAt < HERE_MS; }
  get playing(): boolean { return this.devices.size > 0 && this.members.length > 0 && this.now - this.acted < PLAYING_MS; }
  get dead(): boolean { return this.now - this.acted > IDLE_MS || (!this.connected && this.now - this.emptyAt > (this.play.id || this.played ? EMPTY_MS : UNUSED_MS)); }

  private situation(): Situation {
    return { now: this.now, host: this.host, language: this.language, players: this.members.map((m) => ({ id: m.id, name: m.name, color: m.color, look: m.look, here: this.here(m) })) };
  }

  /** Counts what was played to its end, and says it in the form of the contract */
  private count(raw: Record<PlayerId, number>): void {
    const rounds = Math.max(1, this.rounds.rounds(this.play.save().state));
    const points = Object.fromEntries(Object.entries(raw).map(([id, p]) => [id, Math.max(0, Math.min(ROUND_POINTS * rounds, Math.round(p)))]));
    // Whoever has done nothing at all has nothing, but was there
    for (const m of this.members) points[m.id] ??= 0;
    const most = Math.max(0, ...Object.values(points));
    for (const [id, p] of Object.entries(points)) this.standing[id] = (this.standing[id] ?? 0) + p;
    this.played++;
    this.result = {
      match: `${this.played}-${Math.floor(this.random() * 2 ** 32).toString(36)}`, together: false, rounds, points,
      winners: most > 0 ? Object.keys(points).filter((id) => points[id] === most) : [],
    };
    this.changed = true;
  }

  private send(link: Link, message: ToPage): void { link.send(JSON.stringify(message)); }

  private update(): void {
    const { play } = this, points = play.finish();
    if (points) this.count(points);
    const who = this.situation();
    const session = {
      code: '', host: this.host, game: play.id, over: play.over, played: this.played, renewed: play.renewed, you: null, language: this.language,
      otherwise: this.rounds.game.asksIn(this.language) === this.language ? [] : [this.game],
      players: who.players.map((p) => ({ ...p, points: this.standing[p.id] ?? 0 })),
    };
    const screen = this.screens ? play.screen(who) : null;
    for (const [link, device] of this.devices) {
      this.tell(link, device);
      const seats = device.seats.filter((id) => this.members.some((m) => m.id === id));
      const text = JSON.stringify({
        t: 'state', session, result: this.result, screen: device.screen ? screen : null, phones: Object.fromEntries(seats.map((id) => [id, play.phone(id, who)])),
      } satisfies ToPage);
      if (this.last.get(link) === text) continue;
      this.last.set(link, text);
      this.changed = true;
      link.send(text);
    }
  }
}

/** How the server writes them down */
export const roomsOf = (all: AllRounds): Kind<Room, SavedRoom> => ({
  name: 'rooms', idOf: (r) => r.visit, gameOf: (saved) => saved.play.game,
  restore: (saved, now, random, gone, sameRules) => Room.restore(saved, all, now, random, gone, sameRules),
});

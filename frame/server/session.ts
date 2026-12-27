/** One evening: seats, screens and points. What is played is in Play. No network and no clock in here, so that tests can play it. */
import { Clock } from '../../sdk/rounds/clock';
import { Play, type Games, type SavedPlay, type Situation } from '../../sdk/rounds/play';
import type { Kind } from '../../server/keep';
import type { Link } from '../../server/part';
import type { Language } from '../content';
import { problemsOfResult, type Result } from '../../sdk/contract';
import { ROUND_POINTS, type PlayerId } from '../game';
import { FIGURES, isFigure, type FigureId } from '../look';
import { CODE_LENGTH, MAX_PLAYERS, cleanName, normalizeCode, type ClientMessage, type ServerMessage, type LobbyView } from '../protocol';
import { textsIn } from '../texts/index';
import { isLanguage } from '../texts/language';
import { Visit, type SavedVisit } from './visit';

export type { Link };

export interface Member {
  id: PlayerId;
  readonly token: string;
  name: string;
  color: number;
  look: FigureId;
  link: Link | null;
  /** When the connection was lost */
  goneAt: number;
  points: number;
}

/** What is written down of a session, so that it goes on after a restart of the server. Plain JSON, times are those of the session. */
export interface SavedSession {
  code: string;
  now: number;
  acted: number;
  emptyAt: number;
  nextId: number;
  /** here: was connected */
  members: (Omit<Member, 'link'> & { here: boolean })[];
  screens: number;
  play: SavedPlay;
  played: number;
  /** Left out in files from before there were languages */
  language?: Language;
  /** These are left out in files from before games were played in frames */
  visit?: SavedVisit | null;
  won?: Won[];
  old?: boolean;
  /** And these in files from before the lobby was a library */
  shelf?: Shelf;
}
/** What people have pointed at in the lobby */
export interface Shelf { focus: string | null; last: string | null; back: boolean; wishes: Record<PlayerId, string>; /** Whom somebody has handed the choosing to */ chooser: PlayerId | null }
/** Who has won what. Nobody is shown it yet, evenings and tournaments will be made of it (#31). */
export interface Won { game: string; match: string; winners: PlayerId[] }
const MOST_WON = 200;
/** Until December 2026 what is played was not kept apart. Can go once this version has been online. */
export type OldSession = Omit<SavedSession, 'play'> & SavedPlay;
const renew = (saved: SavedSession | OldSession): SavedSession => {
  if (!saved || typeof saved !== 'object' || 'play' in saved) return saved;
  const { game, state, option, over, renewed, seen, ...rest } = saved;
  return { ...rest, play: { game, state, option, over, renewed, seen } };
};

/** A phone that sleeps for a moment is not gone yet */
const HERE_MS = 6000;
/** After that the next one is the host, until they are back */
const HOST_MS = 20_000;
/** A session that nobody is connected to stays this long, one that nobody ever joined only shortly */
const EMPTY_MS = 45 * 60_000, UNUSED_MS = 60_000;
/** So long after the last tap a session counts as being played */
const PLAYING_MS = 20 * 60_000;
/** A forgotten TV does not keep its session for ever */
const IDLE_MS = 12 * 3600_000;

const whole = (v: unknown, least: number, most = Number.MAX_SAFE_INTEGER): v is number => Number.isSafeInteger(v) && (v as number) >= least && (v as number) <= most;
const check = (right: boolean): void => { if (!right) throw new Error('not a session'); };

export class Session {
  readonly members: Member[] = [];
  /** far: somebody has this one for themselves */
  private readonly screens = new Map<Link, { far: boolean }>();
  private readonly last = new Map<Link, string>();
  private clock: Clock;
  private play: Play;
  private visit: Visit | null = null;
  private won: Won[] = [];
  private old = false;
  private shelf: Shelf = { focus: null, last: null, back: false, wishes: {}, chooser: null };
  /** When the last screen has gone */
  private darkAt = -Infinity;
  private played = 0;
  private language: Language = 'de';
  private nextId = 1;
  /** Last time that somebody did something */
  private acted: number;
  private emptyAt: number;
  /** After a restart: who has to come back before the clock runs again */
  private awaited: { seats: PlayerId[]; screens: number } = { seats: [], screens: 0 };
  /** Something is different from what was written down the last time */
  changed = true;

  /** frames: the games that are played in a frame. all: every game that people can look at and wish for. */
  constructor(readonly code: string, private readonly games: Games, now: number, private readonly random: () => number, private readonly frames: readonly string[] = [], private readonly all: readonly string[] = frames) {
    this.clock = new Clock(now);
    this.play = new Play(games, random);
    this.acted = this.emptyAt = now;
  }
  private get now(): number { return this.clock.now; }
  private get framed(): readonly string[] { return this.old ? [] : this.frames; }
  /** Every game without a frame, for this evening */
  inTheOldWay(): void { this.old = true; }

  // ---- over a restart of the server

  save(): SavedSession {
    return {
      code: this.code, now: this.now, acted: this.acted, emptyAt: this.connected ? this.now : this.emptyAt, nextId: this.nextId,
      members: this.members.map(({ link, ...m }) => ({ ...m, here: !!link, goneAt: link ? this.now : m.goneAt })),
      screens: this.screens.size, play: this.play.save(), played: this.played, language: this.language,
      visit: this.visit?.save() ?? null, won: this.won, old: this.old, shelf: this.shelf,
    };
  }

  /**
   * Goes on with what save() has given. It was read from a file, so it may be anything: throws if it is no session.
   * gone: for how long there was no server. sameRules: whether the game still has the rules that its state was made with.
   */
  static restore(file: SavedSession | OldSession, games: Games, now: number, random: () => number, gone: number, sameRules: boolean, frames: readonly string[] = [], all: readonly string[] = frames): Session {
    const saved = renew(file);
    check(!!saved && typeof saved === 'object' && !!saved.play && typeof saved.play === 'object' && typeof saved.code === 'string' && saved.code.length === CODE_LENGTH && normalizeCode(saved.code) === saved.code);
    check([saved.now, saved.acted, saved.emptyAt].every(Number.isFinite) && whole(saved.nextId, 1) && whole(saved.played, 0) && whole(saved.screens, 0));
    check(Array.isArray(saved.members) && saved.members.length <= MAX_PLAYERS);
    const s = new Session(saved.code, games, saved.now, random, frames, all);
    s.clock = Clock.stopped(saved.now, now);
    s.acted = saved.acted - gone;
    s.emptyAt = saved.emptyAt - gone;
    s.nextId = saved.nextId;
    s.played = saved.played;
    s.speak(saved.language);
    for (const m of saved.members) {
      check(!!m && typeof m === 'object' && /^p\d+$/.test(m.id) && Number(m.id.slice(1)) < saved.nextId && typeof m.token === 'string' && m.token.length > 0);
      check(whole(m.color, 0, MAX_PLAYERS - 1) && whole(m.points, 0) && Number.isFinite(m.goneAt) && cleanName(m.name) !== '');
      check(!s.members.some((o) => o.id === m.id || o.token === m.token || o.color === m.color));
      s.members.push({ id: m.id, token: m.token, name: cleanName(m.name), color: m.color, look: s.freeLook(m.look), link: null, goneAt: m.here ? saved.now : m.goneAt - gone, points: m.points });
    }
    s.awaited = { seats: saved.members.filter((m) => m.here).map((m) => m.id), screens: saved.screens };
    s.play = Play.restore(saved.play, games, random, sameRules, s.situation());
    s.old = saved.old === true;
    s.arrange(saved.shelf);
    // The TV comes back at the same time as the phones
    if (saved.screens) s.darkAt = saved.now;
    if (Array.isArray(saved.won)) s.won = saved.won.slice(-MOST_WON);
    // A game that is not played in a frame any more: they choose again
    if (saved.visit && s.framed.includes(saved.visit.game)) s.visit = Visit.restore(saved.visit, s.framed, random);
    return s;
  }

  /** As far as the games and the people still exist */
  private arrange(saved: unknown): void {
    if (!saved || typeof saved !== 'object') return;
    const { focus, last, back, wishes, chooser } = saved as Partial<Shelf>, game = (id: unknown) => (this.knows(id) ? id : null), known = (id: unknown) => this.members.some((m) => m.id === id);
    this.shelf = {
      focus: game(focus), last: game(last), back: back === true && this.knows(last), chooser: known(chooser) ? chooser! : null,
      wishes: Object.fromEntries(Object.entries(wishes ?? {}).filter(([who, what]) => known(who) && this.knows(what))),
    };
  }
  private knows(game: unknown): game is string { return typeof game === 'string' && this.all.includes(game); }

  private pass(now: number): void {
    const { seats, screens } = this.awaited;
    this.clock.go(now, () => this.screens.size >= screens && !this.members.some((m) => !m.link && seats.includes(m.id)));
  }

  // ---- coming and going

  watch(link: Link, now: number, far = false): void {
    this.screens.set(link, { far });
    this.pass(now);
    this.send(link, { t: 'joined', code: this.code, token: null });
    this.update();
  }

  /** What the household of this TV has already seen on other evenings */
  remember(ids: unknown): void { this.play.remember(ids); }

  /** What everybody reads together. A game that is being played keeps its language, its questions are chosen already. */
  speak(language: unknown): void {
    if (this.play.id || this.visit || !isLanguage(language) || language === this.language) return;
    this.language = language;
    this.changed = true;
  }

  /**
   * From a TV. Whoever is at its keyboard or mouse sits next to the host, so it can do what the host can. A picture that somebody
   * far away has for themselves only decides about the language.
   */
  onScreen(link: Link, msg: ClientMessage): void {
    const screen = this.screens.get(link);
    if (!screen) return;
    if (msg.t === 'language') { this.speak(msg.language); this.update(); return; }
    if (screen.far) return;
    // It takes everybody along
    if (msg.t === 'out') { if (!this.visit || msg.visit !== this.visit.id) return; this.end(); this.touch(); return; }
    if (this.choose(msg)) this.touch();
  }

  /** What the host does in the lobby. False if nothing has happened. */
  private choose(msg: ClientMessage): boolean {
    if (this.visit || this.play.id) return false;
    switch (msg.t) {
      case 'start': return this.framed.includes(msg.game) && this.begin(msg.game);
      case 'focus':
        if (!this.knows(msg.game)) return false;
        this.shelf = { ...this.shelf, focus: msg.game, back: false };
        return true;
      case 'host': {
        const to = this.members.find((m) => m.id === msg.person);
        // Whoever is gone would only choose once they are back
        if (!to || !this.around(to)) return false;
        this.shelf = { ...this.shelf, chooser: to.id };
        return true;
      }
      default: return false;
    }
  }

  join(link: Link, wanted: unknown, token: string, now: number, look?: unknown, language?: unknown): Member | 'full' {
    this.pass(now);
    // The first one is the host, and their language that of the group
    if (!this.members.length) this.speak(language);
    const name = cleanName(wanted) || textsIn[this.language].text.guest;
    // Scanned again with another browser: the same name takes its own seat back
    const own = this.members.find((m) => !m.link && m.name.toLowerCase() === name.toLowerCase());
    if (own) return this.seat(own, link, now);
    if (this.members.length >= MAX_PLAYERS) {
      const gone = this.members.filter((m) => !m.link).sort((a, b) => a.goneAt - b.goneAt)[0];
      if (!gone) return 'full';
      this.members.splice(this.members.indexOf(gone), 1);
      this.forget(gone);
    }
    const colors = new Set(this.members.map((m) => m.color));
    let color = 0;
    while (colors.has(color)) color++;
    const member: Member = { id: `p${this.nextId++}`, token, name: this.unique(name), color, look: this.freeLook(look), link: null, goneAt: 0, points: 0 };
    this.members.push(member);
    this.visit?.enter(member.id);
    return this.seat(member, link, now);
  }

  resume(link: Link, token: string, now: number): Member | null {
    const m = this.members.find((x) => x.token === token);
    return m ? this.seat(m, link, now) : null;
  }

  private seat(m: Member, link: Link, now: number): Member {
    if (m.link && m.link !== link) { this.send(m.link, { t: 'error', code: 'elsewhere' }); this.last.delete(m.link); }
    m.link = link;
    // Only now: they may be the last one that everything is standing still for
    this.pass(now);
    this.acted = this.now;
    this.send(link, { t: 'joined', code: this.code, token: m.token });
    this.update();
    return m;
  }

  /** The wanted figure, or the first one that nobody has */
  private freeLook(wanted: unknown): FigureId {
    const free = FIGURES.filter((f) => !this.members.some((m) => m.look === f));
    return isFigure(wanted) && free.includes(wanted) ? wanted : free[0]!;
  }

  private unique(name: string): string {
    const taken = new Set(this.members.map((m) => m.name.toLowerCase()));
    for (let i = 1; ; i++) {
      const n = i === 1 ? name : `${name.slice(0, 10)} ${i}`;
      if (!taken.has(n.toLowerCase())) return n;
    }
  }

  disconnect(link: Link, now: number): void {
    this.pass(now);
    this.last.delete(link);
    if (this.screens.delete(link) && !this.screens.size) this.darkAt = this.now;
    const m = this.members.find((x) => x.link === link);
    if (m) { m.link = null; m.goneAt = this.now; }
    if (!this.connected) this.emptyAt = this.now;
    this.changed = true;
    this.update();
  }

  // ---- what people do

  message(m: Member, msg: ClientMessage, now: number): void {
    this.pass(now);
    const host = this.host === m.id;
    switch (msg.t) {
      case 'move':
        if (!this.play.id) return;
        this.play.move(m.id, msg.move, this.situation());
        break;
      case 'look':
        if (isFigure(msg.look) && !this.members.some((o) => o.look === msg.look)) m.look = msg.look;
        break;
      case 'language':
        if (!host) return;
        this.speak(msg.language);
        break;
      case 'focus': case 'host':
        if (!host || !this.choose(msg)) return;
        break;
      case 'wish': {
        if (msg.game !== null && !this.knows(msg.game)) return;
        const { [m.id]: _, ...wishes } = this.shelf.wishes;
        this.shelf = { ...this.shelf, wishes: msg.game === null ? wishes : { ...wishes, [m.id]: msg.game } };
        break;
      }
      case 'start':
        if (host && this.framed.includes(msg.game)) { if (!this.begin(msg.game)) return; break; }
        if (!host || this.visit || !this.play.start(msg.game, msg.option, this.situation())) return;
        for (const s of this.screens.keys()) this.send(s, { t: 'seen', ids: this.play.ids });
        break;
      case 'lobby':
        if (!host || !this.play.over) return;
        this.play.end();
        break;
      case 'out':
        if (!this.visit?.has(m.id) || msg.visit !== this.visit.id) return;
        if (msg.everybody && this.hostOf(this.members.filter((x) => this.visit!.has(x.id))) === m.id) this.end(); else this.visit.leave(m.id);
        break;
      case 'in':
        if (!this.visit || msg.visit !== this.visit.id) return;
        this.visit.enter(m.id);
        break;
      case 'leave': {
        const link = m.link;
        this.members.splice(this.members.indexOf(m), 1);
        this.forget(m);
        if (link) this.last.delete(link);
        m.link = null;
        if (!this.connected) this.emptyAt = this.now;
        break;
      }
      default: return;
    }
    this.touch();
  }

  private touch(): void {
    this.acted = this.now;
    this.changed = true;
    this.update();
  }

  /** Everybody goes into the game together. False if they are in one already. */
  private begin(game: string): boolean {
    if (this.visit || (this.play.id && !this.play.over)) return false;
    this.play.end();
    this.play.renewed = false;
    this.visit = Visit.begin(game, this.language, this.random);
    for (const m of this.members) this.visit.enter(m.id);
    // Whoever has wished for this one has got it, all other wishes stay
    this.shelf = { ...this.shelf, focus: game, last: game, back: false, wishes: Object.fromEntries(Object.entries(this.shelf.wishes).filter(([, what]) => what !== game)) };
    return true;
  }

  private end(): void {
    this.visit = null;
    this.shelf = { ...this.shelf, back: true };
  }

  private forget(m: Member): void {
    const { [m.id]: _, ...wishes } = this.shelf.wishes, { chooser } = this.shelf;
    this.shelf = { ...this.shelf, wishes, chooser: chooser === m.id ? null : chooser };
  }

  /** From any device of the group */
  result(link: Link, visit: unknown, result: unknown): void {
    if (!this.visit || visit !== this.visit.id || !(this.screens.has(link) || this.members.some((m) => m.link === link))) return;
    if (problemsOfResult(result).length) return;
    const { match, winners } = result as Result, { game } = this.visit;
    if (this.won.some((w) => w.match === match && w.game === game)) return;
    this.won = [...this.won, { game, match, winners }].slice(-MOST_WON);
    this.touch();
  }

  /** About four times per second */
  tick(now: number): void {
    this.pass(now);
    // Nobody misses anything: the game stands still while all phones are gone
    if (!this.clock.stands && this.members.some((m) => this.here(m))) this.play.tick(this.situation());
    this.update();
  }

  // ---- what everybody sees

  private get connected(): boolean { return this.screens.size > 0 || this.members.some((m) => m.link); }
  private here(m: Member): boolean { return !!m.link || this.now - m.goneAt < HERE_MS; }
  get host(): PlayerId | null {
    return this.hostOf(this.members);
  }
  private hostOf(members: readonly Member[]): PlayerId | null {
    const around = members.filter((m) => this.around(m));
    return (around.find((m) => m.id === this.shelf.chooser) ?? around[0] ?? members[0])?.id ?? null;
  }
  private around(m: Member): boolean { return !!m.link || this.now - m.goneAt < HOST_MS; }
  get playing(): boolean { return this.connected && this.members.length > 0 && this.now - this.acted < PLAYING_MS; }
  get dead(): boolean {
    if (this.now - this.acted > IDLE_MS) return true;
    return !this.connected && this.now - this.emptyAt > (this.members.length ? EMPTY_MS : UNUSED_MS);
  }

  private situation(): Situation {
    return {
      now: this.now, host: this.host, language: this.language,
      players: this.members.map((m) => ({ id: m.id, name: m.name, color: m.color, look: m.look, here: this.here(m) })),
    };
  }

  private send(link: Link, message: ServerMessage): void { link.send(JSON.stringify(message)); }

  private update(): void {
    const { play } = this, points = play.finish(), who = this.situation();
    if (points) {
      this.played++;
      for (const m of this.members) m.points += Math.max(0, Math.min(ROUND_POINTS * 100, Math.round(points[m.id] ?? 0)));
    }
    const told = who.players.map(({ id, name, color, look, here }) => ({ id, name, color, look, here }));
    const visit = this.visit?.view(told, (inside) => this.hostOf(this.members.filter((m) => inside.some((p) => p.id === m.id)))!) ?? null;
    if (!visit && this.visit) this.end();
    const { focus, last, back, wishes } = this.shelf;
    const session: LobbyView = {
      code: this.code, host: who.host, game: play.id, over: play.over, played: this.played, renewed: play.renewed, you: null, framed: this.framed.slice(), visit: visit && { ...visit, key: null },
      watched: this.screens.size > 0 || this.now - this.darkAt < HOST_MS, focus, last, back, wishes,
      language: this.language, otherwise: Object.values(this.games).filter((g) => g.asksIn(this.language) !== this.language).map((g) => g.id),
      players: this.members.map((m) => ({ id: m.id, name: m.name, color: m.color, look: m.look, here: this.here(m), points: m.points })),
    };
    const tell = (link: Link, you: PlayerId | null, view: unknown) => {
      const text = JSON.stringify({ t: 'state', session: { ...session, you, visit: visit && { ...visit, key: you && this.visit!.keyOf(you) } }, view } satisfies ServerMessage);
      if (this.last.get(link) === text) return;
      this.last.set(link, text);
      this.changed = true;
      link.send(text);
    };
    if (this.screens.size) {
      const view = play.screen(who);
      for (const s of this.screens.keys()) tell(s, null, view);
    }
    for (const m of this.members) if (m.link) tell(m.link, m.id, play.phone(m.id, who));
  }
}

/** How the server writes them down */
export const sessionsOf = (games: Games, frames: readonly string[] = [], all: readonly string[] = frames): Kind<Session, SavedSession | OldSession> => ({
  name: 'sessions', idOf: (s) => s.code, gameOf: (saved) => renew(saved).play.game,
  restore: (saved, now, random, gone, sameRules) => Session.restore(saved, games, now, random, gone, sameRules, frames, all),
});

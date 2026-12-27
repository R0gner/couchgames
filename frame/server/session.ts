/** One evening: seats, screens and the game that is being played. No network and no clock in here, so that tests can play it. */
import type { Language } from '../content';
import { ROUND_POINTS, type Context, type Game, type PlayerId } from '../game';
import { FIGURES, isFigure, type FigureId } from '../look';
import { CODE_LENGTH, MAX_PLAYERS, cleanName, normalizeCode, type ClientMessage, type ServerMessage, type SessionView } from '../protocol';

import { isLanguage } from '../texts/language';
import { textsIn } from '../texts/index';

export interface Link { send(message: string): void }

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
  seen: string[];
  game: string | null;
  state: unknown;
  option?: unknown;
  over: boolean;
  played: number;
  renewed: boolean;
  /** Left out in files from before there were languages */
  language?: Language;
}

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
const SEEN_MOST = 1500;
/** After a restart everything stands still until all are back that were there, but no longer than this */
const RETURN_MS = 20_000;

const whole = (v: unknown, least: number, most = Number.MAX_SAFE_INTEGER): v is number => Number.isSafeInteger(v) && (v as number) >= least && (v as number) <= most;
const check = (right: boolean): void => { if (!right) throw new Error('not a session'); };

export class Session {
  readonly members: Member[] = [];
  private readonly screens = new Set<Link>();
  private readonly seen = new Set<string>();
  private readonly last = new Map<Link, string>();
  private game: Game | null = null;
  private state: unknown = null;
  private option: unknown = undefined;
  private over = false;
  private played = 0;
  private renewed = false;
  private language: Language = 'de';
  private nextId = 1;
  /** Last time that somebody did something */
  private acted: number;
  private emptyAt: number;
  /** The clock of a session does not run while the server is gone. It is behind by this. */
  private behind = 0;
  /** After a restart: who has to come back before the clock runs again, and when it does anyway */
  private held: { until: number; seats: PlayerId[]; screens: number } | null = null;
  /** Something is different from what was written down the last time */
  changed = true;

  constructor(readonly code: string, private readonly games: Readonly<Record<string, Game>>, private now: number, private readonly random: () => number) {
    this.acted = this.emptyAt = now;
  }

  // ---- over a restart of the server

  save(): SavedSession {
    return {
      code: this.code, now: this.now, acted: this.acted, emptyAt: this.connected ? this.now : this.emptyAt, nextId: this.nextId,
      members: this.members.map(({ link, ...m }) => ({ ...m, here: !!link, goneAt: link ? this.now : m.goneAt })),
      screens: this.screens.size, seen: Array.from(this.seen).slice(-SEEN_MOST),
      game: this.game?.id ?? null, state: this.state, option: this.option, over: this.over, played: this.played, renewed: this.renewed, language: this.language,
    };
  }

  /**
   * Goes on with what save() has given. It was read from a file, so it may be anything: throws if it is no session.
   * gone: for how long there was no server. sameRules: whether the game still has the rules that its state was made with.
   */
  static restore(saved: SavedSession, games: Readonly<Record<string, Game>>, now: number, random: () => number, gone: number, sameRules: boolean): Session {
    check(!!saved && typeof saved === 'object' && typeof saved.code === 'string' && saved.code.length === CODE_LENGTH && normalizeCode(saved.code) === saved.code);
    check([saved.now, saved.acted, saved.emptyAt].every(Number.isFinite) && whole(saved.nextId, 1) && whole(saved.played, 0) && whole(saved.screens, 0));
    check(Array.isArray(saved.members) && saved.members.length <= MAX_PLAYERS);
    const s = new Session(saved.code, games, saved.now, random);
    s.behind = now - saved.now;
    s.acted = saved.acted - gone;
    s.emptyAt = saved.emptyAt - gone;
    s.nextId = saved.nextId;
    s.played = saved.played;
    s.renewed = saved.renewed === true;
    s.option = saved.option;
    s.speak(saved.language);
    s.remember(saved.seen);
    for (const m of saved.members) {
      check(!!m && typeof m === 'object' && /^p\d+$/.test(m.id) && Number(m.id.slice(1)) < saved.nextId && typeof m.token === 'string' && m.token.length > 0);
      check(whole(m.color, 0, MAX_PLAYERS - 1) && whole(m.points, 0) && Number.isFinite(m.goneAt) && cleanName(m.name) !== '');
      check(!s.members.some((o) => o.id === m.id || o.token === m.token || o.color === m.color));
      s.members.push({ id: m.id, token: m.token, name: cleanName(m.name), color: m.color, look: s.freeLook(m.look), link: null, goneAt: m.here ? saved.now : m.goneAt - gone, points: m.points });
    }
    s.held = { until: now + RETURN_MS, seats: saved.members.filter((m) => m.here).map((m) => m.id), screens: saved.screens };
    if (saved.game !== null) s.goOn(saved, sameRules);
    return s;
  }

  private goOn(saved: SavedSession, sameRules: boolean): void {
    const game = Object.prototype.hasOwnProperty.call(this.games, saved.game!) ? this.games[saved.game!]! : null;
    const works = (): boolean => {
      const ctx = this.context();
      try {
        game!.result(saved.state);
        game!.screen(saved.state, ctx);
        for (const m of this.members) game!.phone(saved.state, m.id, ctx);
        return true;
      } catch { return false; }
    };
    if (game && sameRules && works()) { this.game = game; this.state = saved.state; this.over = saved.over === true; return; }
    // One that was over is not missed, its points are counted already
    this.renewed = saved.over !== true;
  }

  private clock(now: number): void {
    if (this.held) {
      const { until, seats, screens } = this.held;
      if (now < until && (this.screens.size < screens || this.members.some((m) => !m.link && seats.includes(m.id)))) return;
      this.held = null;
      this.behind = now - this.now;
    }
    this.now = now - this.behind;
  }

  // ---- coming and going

  watch(link: Link, now: number): void {
    this.screens.add(link);
    this.clock(now);
    this.send(link, { t: 'joined', code: this.code, token: null });
    this.update();
  }

  /** What the household of this TV has already seen on other evenings */
  remember(ids: unknown): void {
    if (!Array.isArray(ids)) return;
    for (const id of ids.slice(-SEEN_MOST)) if (typeof id === 'string' && id.length <= 60) this.seen.add(id);
  }

  /** What everybody reads together. A game that is being played keeps its language, its questions are chosen already. */
  speak(language: unknown): void {
    if (this.game || !isLanguage(language) || language === this.language) return;
    this.language = language;
    this.changed = true;
  }

  /** From a TV */
  speakOn(link: Link, language: unknown): void {
    if (!this.screens.has(link)) return;
    this.speak(language);
    this.update();
  }

  join(link: Link, wanted: unknown, token: string, now: number, look?: unknown, language?: unknown): Member | 'full' {
    this.clock(now);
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
    }
    const colors = new Set(this.members.map((m) => m.color));
    let color = 0;
    while (colors.has(color)) color++;
    const member: Member = { id: `p${this.nextId++}`, token, name: this.unique(name), color, look: this.freeLook(look), link: null, goneAt: 0, points: 0 };
    this.members.push(member);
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
    this.clock(now);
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
    this.clock(now);
    this.last.delete(link);
    this.screens.delete(link);
    const m = this.members.find((x) => x.link === link);
    if (m) { m.link = null; m.goneAt = this.now; }
    if (!this.connected) this.emptyAt = this.now;
    this.changed = true;
    this.update();
  }

  // ---- what people do

  message(m: Member, msg: ClientMessage, now: number): void {
    this.clock(now);
    const host = this.host === m.id;
    switch (msg.t) {
      case 'move':
        if (!this.game) return;
        this.game.move(this.state, m.id, msg.move, this.context());
        break;
      case 'look':
        if (isFigure(msg.look) && !this.members.some((o) => o.look === msg.look)) m.look = msg.look;
        break;
      case 'language':
        if (!host) return;
        this.speak(msg.language);
        break;
      case 'start': {
        const game = Object.prototype.hasOwnProperty.call(this.games, msg.game) ? this.games[msg.game]! : null;
        const here = this.members.length;
        if (!host || !game || (this.game && !this.over) || here < game.players.min || here > game.players.max) return;
        if (msg.option !== undefined) this.option = msg.option;
        this.game = game;
        this.over = this.renewed = false;
        this.state = game.start(this.context(), this.option);
        this.tellSeen();
        break;
      }
      case 'lobby':
        if (!host || !this.over) return;
        this.game = this.state = null;
        this.over = false;
        break;
      case 'leave': {
        const link = m.link;
        this.members.splice(this.members.indexOf(m), 1);
        if (link) this.last.delete(link);
        m.link = null;
        if (!this.connected) this.emptyAt = this.now;
        break;
      }
      default: return;
    }
    this.acted = this.now;
    this.changed = true;
    this.update();
  }

  /** About four times per second */
  tick(now: number): void {
    this.clock(now);
    // Nobody misses anything: the game stands still while all phones are gone
    if (this.game && !this.over && !this.held && this.members.some((m) => this.here(m))) this.game.tick(this.state, this.context());
    this.update();
  }

  // ---- what everybody sees

  private get connected(): boolean { return this.screens.size > 0 || this.members.some((m) => m.link); }
  private here(m: Member): boolean { return !!m.link || this.now - m.goneAt < HERE_MS; }
  get host(): PlayerId | null {
    return (this.members.find((m) => m.link || this.now - m.goneAt < HOST_MS) ?? this.members[0])?.id ?? null;
  }
  get playing(): boolean { return this.connected && this.members.length > 0 && this.now - this.acted < PLAYING_MS; }
  get dead(): boolean {
    if (this.now - this.acted > IDLE_MS) return true;
    return !this.connected && this.now - this.emptyAt > (this.members.length ? EMPTY_MS : UNUSED_MS);
  }

  private context(): Context {
    return {
      now: this.now, random: this.random, host: this.host ?? '', language: this.language, seen: this.seen,
      players: this.members.map((m) => ({ id: m.id, name: m.name, color: m.color, look: m.look, here: this.here(m) })),
      use: (id) => { this.seen.delete(id); this.seen.add(id); },
    };
  }

  private tellSeen(): void {
    const ids = Array.from(this.seen).slice(-SEEN_MOST);
    for (const s of this.screens) this.send(s, { t: 'seen', ids });
  }

  private send(link: Link, message: ServerMessage): void { link.send(JSON.stringify(message)); }

  private update(): void {
    const ctx = this.context(), { game, state } = this;
    if (game && !this.over) {
      const result = game.result(state);
      if (result) {
        this.over = true;
        this.played++;
        for (const m of this.members) m.points += Math.max(0, Math.min(ROUND_POINTS * 100, Math.round(result[m.id] ?? 0)));
      }
    }
    const session: SessionView = {
      code: this.code, host: this.host, game: game?.id ?? null, over: this.over, played: this.played, renewed: this.renewed, you: null,
      language: this.language, otherwise: Object.values(this.games).filter((g) => g.asksIn(this.language) !== this.language).map((g) => g.id),
      players: this.members.map((m) => ({ id: m.id, name: m.name, color: m.color, look: m.look, here: this.here(m), points: m.points })),
    };
    const tell = (link: Link, you: PlayerId | null, view: unknown) => {
      const text = JSON.stringify({ t: 'state', session: { ...session, you }, view } satisfies ServerMessage);
      if (this.last.get(link) === text) return;
      this.last.set(link, text);
      this.changed = true;
      link.send(text);
    };
    if (this.screens.size) {
      const view = game ? game.screen(state, ctx) : null;
      for (const s of this.screens) tell(s, null, view);
    }
    for (const m of this.members) if (m.link) tell(m.link, m.id, game ? game.phone(state, m.id, ctx) : null);
  }
}

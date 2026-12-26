/** One evening: seats, screens and the game that is being played. No network and no clock in here, so that tests can play it. */
import { ROUND_POINTS, type Context, type Game, type PlayerId } from '../game';
import { FIGURES, isFigure, type FigureId } from '../look';
import { MAX_PLAYERS, cleanBorn, cleanName, type ClientMessage, type ServerMessage, type SessionView } from '../protocol';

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
  /** Year of birth if they have told it. Only the rules get it, for choosing: it belongs in no message and in no log. */
  born?: number;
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
  private nextId = 1;
  /** Last time that somebody did something */
  private acted: number;
  private emptyAt: number;

  constructor(readonly code: string, private readonly games: Readonly<Record<string, Game>>, private now: number, private readonly random: () => number) {
    this.acted = this.emptyAt = now;
  }

  // ---- coming and going

  watch(link: Link, now: number): void {
    this.now = now;
    this.screens.add(link);
    this.send(link, { t: 'joined', code: this.code, token: null });
    this.update();
  }

  /** What the household of this TV has already seen on other evenings */
  remember(ids: unknown): void {
    if (!Array.isArray(ids)) return;
    for (const id of ids.slice(-SEEN_MOST)) if (typeof id === 'string' && id.length <= 60) this.seen.add(id);
  }

  join(link: Link, wanted: unknown, token: string, now: number, look?: unknown, year?: unknown): Member | 'full' {
    this.now = now;
    const name = cleanName(wanted) || 'Gast', born = cleanBorn(year, now);
    // Scanned again with another browser: the same name takes its own seat back
    const own = this.members.find((m) => !m.link && m.name.toLowerCase() === name.toLowerCase());
    if (own) { own.born = born ?? own.born; return this.seat(own, link); }
    if (this.members.length >= MAX_PLAYERS) {
      const gone = this.members.filter((m) => !m.link).sort((a, b) => a.goneAt - b.goneAt)[0];
      if (!gone) return 'full';
      this.members.splice(this.members.indexOf(gone), 1);
    }
    const colors = new Set(this.members.map((m) => m.color));
    let color = 0;
    while (colors.has(color)) color++;
    const member: Member = { id: `p${this.nextId++}`, token, name: this.unique(name), color, look: this.freeLook(look), link: null, goneAt: 0, points: 0, born };
    this.members.push(member);
    return this.seat(member, link);
  }

  resume(link: Link, token: string, now: number): Member | null {
    this.now = now;
    const m = this.members.find((x) => x.token === token);
    return m ? this.seat(m, link) : null;
  }

  private seat(m: Member, link: Link): Member {
    if (m.link && m.link !== link) { this.send(m.link, { t: 'error', code: 'elsewhere' }); this.last.delete(m.link); }
    m.link = link;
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
    this.now = now;
    this.last.delete(link);
    this.screens.delete(link);
    const m = this.members.find((x) => x.link === link);
    if (m) { m.link = null; m.goneAt = now; }
    if (!this.connected) this.emptyAt = now;
    this.update();
  }

  // ---- what people do

  message(m: Member, msg: ClientMessage, now: number): void {
    this.now = now;
    const host = this.host === m.id;
    switch (msg.t) {
      case 'move':
        if (!this.game) return;
        this.game.move(this.state, m.id, msg.move, this.context());
        break;
      case 'look':
        if (isFigure(msg.look) && !this.members.some((o) => o.look === msg.look)) m.look = msg.look;
        break;
      case 'start': {
        const game = Object.prototype.hasOwnProperty.call(this.games, msg.game) ? this.games[msg.game]! : null;
        const here = this.members.length;
        if (!host || !game || (this.game && !this.over) || here < game.players.min || here > game.players.max) return;
        if (msg.option !== undefined) this.option = msg.option;
        this.game = game;
        this.over = false;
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
        if (!this.connected) this.emptyAt = now;
        break;
      }
      default: return;
    }
    this.acted = now;
    this.update();
  }

  /** About four times per second */
  tick(now: number): void {
    this.now = now;
    // Nobody misses anything: the game stands still while all phones are gone
    if (this.game && !this.over && this.members.some((m) => this.here(m))) this.game.tick(this.state, this.context());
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
      now: this.now, random: this.random, host: this.host ?? '', seen: this.seen,
      players: this.members.map((m) => ({ id: m.id, name: m.name, color: m.color, look: m.look, here: this.here(m) })),
      born: new Map(this.members.flatMap((m) => (m.born === undefined ? [] : [[m.id, m.born] as const]))),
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
      code: this.code, host: this.host, game: game?.id ?? null, over: this.over, played: this.played, you: null,
      players: this.members.map((m) => ({ id: m.id, name: m.name, color: m.color, look: m.look, here: this.here(m), points: m.points })),
    };
    const tell = (link: Link, you: PlayerId | null, view: unknown) => {
      const text = JSON.stringify({ t: 'state', session: { ...session, you }, view } satisfies ServerMessage);
      if (this.last.get(link) === text) return;
      this.last.set(link, text);
      link.send(text);
    };
    if (this.screens.size) {
      const view = game ? game.screen(state, ctx) : null;
      for (const s of this.screens) tell(s, null, view);
    }
    for (const m of this.members) if (m.link) tell(m.link, m.id, game ? game.phone(state, m.id, ctx) : null);
  }
}

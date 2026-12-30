/**
 * The game that a group is playing: its state, what they have chosen, and what they have seen. Who they are comes in from
 * outside with every call, so it knows neither seats nor connections.
 */
import type { Language } from '../../frame/content';
import type { Context, Game, PlayerId, PlayerInfo } from '../../frame/game';

export type Games = Readonly<Record<string, Game>>;

/** Who plays, at this moment */
export interface Situation {
  now: number;
  host: PlayerId | null;
  language: Language;
  players: readonly PlayerInfo[];
}

/** Plain JSON */
export interface SavedPlay {
  game: string | null;
  state: unknown;
  option?: unknown;
  over: boolean;
  renewed: boolean;
  /** With the day of each. Only the id: a file from before the days were kept. */
  seen: (string | [id: string, day: number])[];
  used?: string[];
}

/** Counted from 1970 */
export const dayOf = (now: number): number => Math.floor(now / 86_400_000);

export class Play {
  private game: Game | null = null;
  private state: unknown = null;
  /** Kept for playing the same again */
  private option: unknown = undefined;
  /** What somebody of this group has seen and on which day that was last, the longest ago first */
  private days = new Map<string, number>();
  /** The same without the days, for the games */
  private readonly seen = new Set<string>();
  /** What has come since they are here, in this order */
  readonly used: string[] = [];
  /** It has ended, and its result is still shown */
  over = false;
  /** What was being played could not go on after a new version of it */
  renewed = false;

  constructor(private readonly games: Games, private readonly random: () => number) {}

  get id(): string | null { return this.game?.id ?? null; }

  /** What one of them has seen on other evenings. For the group the last time counts, whoever that was. */
  remember(list: Iterable<readonly [id: string, day: number]>): void {
    for (const [id, day] of list) if (day > (this.days.get(id) ?? -1)) this.days.set(id, day);
    this.days = new Map(Array.from(this.days).sort(([, a], [, b]) => a - b));
    this.seen.clear();
    for (const id of this.days.keys()) this.seen.add(id);
  }
  private use(id: string, now: number): void {
    this.days.delete(id);
    this.days.set(id, dayOf(now));
    this.seen.delete(id);
    this.seen.add(id);
    this.used.push(id);
  }

  save(): SavedPlay { return { game: this.id, state: this.state, option: this.option, over: this.over, renewed: this.renewed, seen: Array.from(this.days), used: this.used }; }

  /** It was read from a file, so it may be anything. sameRules: whether the game still has the rules that its state was made with. */
  static restore(saved: SavedPlay, games: Games, random: () => number, sameRules: boolean, who: Situation): Play {
    const play = new Play(games, random);
    play.option = saved.option;
    play.renewed = saved.renewed === true;
    play.remember(saved.seen.map((one) => (typeof one === 'string' ? [one, 0] : one)));
    play.used.push(...(saved.used ?? []));
    if (saved.game === null) return play;
    const game = play.find(saved.game);
    if (game && sameRules && play.shows(game, saved.state, who)) {
      play.game = game;
      play.state = saved.state;
      play.over = saved.over === true;
    } else play.renewed = saved.over !== true; // one that was over is not missed
    return play;
  }

  private find(id: unknown): Game | null { return typeof id === 'string' && Object.prototype.hasOwnProperty.call(this.games, id) ? this.games[id]! : null; }

  private shows(game: Game, state: unknown, who: Situation): boolean {
    const ctx = this.context(who);
    try {
      game.result(state);
      game.screen(state, ctx);
      for (const p of who.players) game.phone(state, p.id, ctx);
      return true;
    } catch { return false; }
  }

  private context({ now, host, language, players }: Situation): Context {
    return { now, random: this.random, host: host ?? '', language, players, seen: this.seen, use: (id) => this.use(id, now) };
  }

  /** False if it cannot be: there is no such game, one is still running, or they are too few or too many. No option: like the last time. */
  start(id: unknown, option: unknown, who: Situation): boolean {
    const game = this.find(id), here = who.players.length;
    if (!game || (this.game && !this.over) || here < game.players.min || here > game.players.max) return false;
    if (option !== undefined) this.option = option;
    this.game = game;
    this.over = this.renewed = false;
    this.state = game.start(this.context(who), this.option);
    return true;
  }

  move(player: PlayerId, move: unknown, who: Situation): void { this.game?.move(this.state, player, move, this.context(who)); }
  tick(who: Situation): void { if (this.game && !this.over) this.game.tick(this.state, this.context(who)); }

  /** The points of everybody, once, as soon as it is over */
  finish(): Record<PlayerId, number> | null {
    const result = this.game && !this.over ? this.game.result(this.state) : null;
    if (result) this.over = true;
    return result;
  }

  /** Nothing is played any more */
  end(): void {
    this.game = this.state = null;
    this.over = false;
  }

  /** null: nothing is played */
  screen(who: Situation): unknown { return this.game ? this.game.screen(this.state, this.context(who)) : null; }
  phone(player: PlayerId, who: Situation): unknown { return this.game ? this.game.phone(this.state, player, this.context(who)) : null; }
}

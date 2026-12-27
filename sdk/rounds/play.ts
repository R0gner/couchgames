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
  seen: string[];
}

const SEEN_MOST = 1500;

export class Play {
  private game: Game | null = null;
  private state: unknown = null;
  /** Kept for playing the same again */
  private option: unknown = undefined;
  private readonly seen = new Set<string>();
  /** It has ended, and its result is still shown */
  over = false;
  /** What was being played could not go on after a new version of it */
  renewed = false;

  constructor(private readonly games: Games, private readonly random: () => number) {}

  get id(): string | null { return this.game?.id ?? null; }
  /** What this group has seen, the newest last */
  get ids(): string[] { return Array.from(this.seen).slice(-SEEN_MOST); }

  /** What they have seen on other evenings. Comes from a browser. */
  remember(ids: unknown): void {
    if (!Array.isArray(ids)) return;
    for (const id of ids.slice(-SEEN_MOST)) if (typeof id === 'string' && id.length <= 60) this.seen.add(id);
  }

  save(): SavedPlay { return { game: this.id, state: this.state, option: this.option, over: this.over, renewed: this.renewed, seen: this.ids }; }

  /** It was read from a file, so it may be anything. sameRules: whether the game still has the rules that its state was made with. */
  static restore(saved: SavedPlay, games: Games, random: () => number, sameRules: boolean, who: Situation): Play {
    const play = new Play(games, random);
    play.option = saved.option;
    play.renewed = saved.renewed === true;
    play.remember(saved.seen);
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
    return { now, random: this.random, host: host ?? '', language, players, seen: this.seen, use: (id) => { this.seen.delete(id); this.seen.add(id); } };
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

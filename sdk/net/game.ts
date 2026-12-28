/** What a game gives to the connection, and what it gets. The same code runs on the server and in a page: whoever computes. */
import type { Bytes } from './frames';

/** Text or bytes, at most 16 KB at once. What it says only the game knows. */
export type Data = string | Bytes;

/** To the devices, by their place. Everything arrives in order, only what is quick may be lost or late. */
export interface Out {
  send(place: number, data: Data, quick?: boolean): void;
  /** Bytes that still wait to be sent there. Too many: leave something out, instead of falling behind. */
  backlog(place: number): number;
}

/**
 * The game itself, as far as it is computed once for all. A place is a device, however many people play there. It is a number from 1
 * on that nobody else gets later.
 */
export interface Game {
  /** A new device. hello: what its page says about itself, nobody has checked it. false: there is no room for it. */
  join(place: number, hello: unknown): boolean;
  /**
   * It can hear from now on: it has just come, is back, or somebody else computes since a moment ago. Send it everything it needs,
   * what was sent before may be lost.
   */
  here(place: number): void;
  /** Its line has ended. It keeps its place for a while. */
  away(place: number): void;
  /** Gone for good */
  leave(place: number): void;
  /** What a device has sent, in order. Reliable things come exactly once, whoever computes, and `quick` ones may be missing. Nobody has checked it. */
  message(place: number, data: Data, quick: boolean): void;
  /** One step of time, see Rules */
  tick(): void;
  /** Everything, so that it can go on somewhere else. Also what is needed to know the places again. */
  save(): Uint8Array;
  /** Into a game that was just made. It comes from a page: whatever is wrong with it has to throw. */
  load(state: Uint8Array): void;
  /** Nobody would notice if it stood still for half a second: a menu, a shop, between two rounds */
  readonly quiet: boolean;
  /** Somebody would lose something if the server began anew now. A page that was only forgotten does not count. */
  readonly playing: boolean;
}

export interface Rules {
  make(out: Out): Game;
  /** Milliseconds between two ticks */
  step: number;
  /** So many devices */
  places: number;
  /** Bytes a state may have at most. Default: 1 MB */
  state?: number;
}

/** What goes over the lines. Bytes: something of the game, or a part of a state. Text: everything the connection itself has to say. */
import type { About } from './hosting';

export type Bytes = Uint8Array<ArrayBuffer>;
/** So long is one message at most, without its head */
export const LONGEST = 16_384;
/** So long is whatever a device sends to the server at once. For the option `maxPayload`. */
export const MOST_AT_ONCE = 32_768;
/** Bytes of a state, if the game says nothing else */
export const MOST_STATE = 1_048_576;

const TEXT = 1, QUICK = 2, STATE = 4, LAST = 8, RELAY = 16, HEAD = 9, HEAD_STATE = 13, HEAD_RELAY = 13;
const encoder = new TextEncoder(), decoder = new TextDecoder();

/** An ICE server (for example a self-hosted STUN server) for direct lines across subnets or routers. */
export interface IceServer { urls: string | string[]; username?: string; credential?: string }

/** n: the number of what is sent reliably by a device, otherwise 0. change: who computes when it was sent, see Hosting. */
export interface Frame { t: 'data'; change: number; n: number; data: string | Bytes; quick: boolean }
/** A part of a state. last: whoever has sent it does not compute any more. */
export interface Piece { t: 'state'; change: number; at: number; total: number; last: boolean; bytes: Bytes }
/** Relayed via the server between the page that computes and a device without a direct line to it. */
export interface Relay { t: 'relay'; change: number; n: number; peer: number; data: string | Bytes; quick: boolean }

function framed(flags: number, change: number, n: number, body: Uint8Array, head = HEAD): Bytes {
  const out = new Uint8Array(head + body.length), view = new DataView(out.buffer);
  out[0] = flags;
  view.setUint32(1, change);
  view.setUint32(5, n);
  out.set(body, head);
  return out;
}
export function frame(change: number, n: number, data: string | Uint8Array, quick = false): Bytes {
  const text = typeof data === 'string', body = text ? encoder.encode(data) : data;
  if (body.length > LONGEST) throw new Error(`Couchgames: a message has ${body.length} bytes, at most ${LONGEST} are possible`);
  return framed((text ? TEXT : 0) | (quick ? QUICK : 0), change, n, body);
}
export function relay(change: number, n: number, peer: number, data: string | Uint8Array, quick = false): Bytes {
  const text = typeof data === 'string', body = text ? encoder.encode(data) : data;
  if (body.length > LONGEST) throw new Error(`Couchgames: a message has ${body.length} bytes, at most ${LONGEST} are possible`);
  const out = framed(RELAY | (text ? TEXT : 0) | (quick ? QUICK : 0), change, n, body, HEAD_RELAY);
  new DataView(out.buffer).setUint32(9, peer);
  return out;
}
/** Copy a relay frame with a new peer field (used by the server when forwarding). */
export function retarget(bytes: Uint8Array, peer: number): Bytes {
  const out = bytes.slice();
  new DataView(out.buffer).setUint32(9, peer);
  return out;
}
export function pieces(change: number, state: Uint8Array, last: boolean): Bytes[] {
  const all: Bytes[] = [];
  for (let at = 0; at === 0 || at < state.length; at += LONGEST) {
    const one = framed(STATE | (last ? LAST : 0), change, at, state.subarray(at, at + LONGEST), HEAD_STATE);
    new DataView(one.buffer).setUint32(9, state.length);
    all.push(one);
  }
  return all;
}
/** The same part, but nothing comes after this state */
export function asLast(piece: Bytes): Bytes { piece[0]! |= LAST; return piece; }
/** null: nothing that we have sent */
export function read(bytes: Uint8Array): Frame | Piece | Relay | null {
  if (bytes.length < HEAD || bytes.length > LONGEST + HEAD_STATE) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), flags = bytes[0]!, change = view.getUint32(1), n = view.getUint32(5);
  if (flags & STATE) {
    if (bytes.length < HEAD_STATE) return null;
    return { t: 'state', change, at: n, total: view.getUint32(9), last: !!(flags & LAST), bytes: bytes.slice(HEAD_STATE) };
  }
  if (flags & RELAY) {
    if (bytes.length < HEAD_RELAY) return null;
    const body = bytes.slice(HEAD_RELAY);
    return { t: 'relay', change, n, peer: view.getUint32(9), data: flags & TEXT ? decoder.decode(body) : body, quick: !!(flags & QUICK) };
  }
  const body = bytes.slice(HEAD);
  return { t: 'data', change, n, data: flags & TEXT ? decoder.decode(body) : body, quick: !!(flags & QUICK) };
}

/** Puts a state together again. The parts come in order, so whatever does not fit begins anew. */
export class Puzzle {
  /** Only what has arrived takes room, whatever the first part promises */
  private parts: Bytes[] | null = null;
  private filled = 0;
  private total = 0;
  private change = 0;
  constructor(private readonly most: number) {}

  add({ change, at, total, bytes }: Piece): Bytes | null {
    if (at === 0) {
      this.parts = total <= this.most ? [] : null;
      this.filled = 0;
      this.total = total;
      this.change = change;
    }
    const { parts } = this, fits = change === this.change && at === this.filled && total === this.total && at + bytes.length <= total && (bytes.length > 0 || total === 0);
    if (!parts || !fits) { this.clear(); return null; }
    parts.push(bytes);
    this.filled += bytes.length;
    if (this.filled < total) return null;
    const whole = new Uint8Array(total);
    let to = 0;
    for (const part of parts) { whole.set(part, to); to += part.length; }
    this.clear();
    return whole;
  }
  clear(): void { this.parts = null; }
}

/** Around the state of a game: its time, and what was dealt with. So both are always from the same moment. */
export interface Wrapped {
  /** In ticks */
  time: number;
  playing: boolean;
  /** Ticks without anybody doing anything, see Game.idle */
  idle: number;
  /** By place: the number of the last reliable message that is in the state */
  done: Map<number, number>;
  game: Bytes;
}
const MOST_HEAD = 4096;
export function wrap({ time, playing, idle, done }: Omit<Wrapped, 'game'>, game: Uint8Array): Bytes {
  const head = encoder.encode(JSON.stringify([time, playing, Array.from(done), idle])), out = new Uint8Array(4 + head.length + game.length);
  new DataView(out.buffer).setUint32(0, head.length);
  out.set(head, 4);
  out.set(game, 4 + head.length);
  return out;
}
const isCount = (v: unknown): v is number => Number.isSafeInteger(v) && (v as number) >= 0;
/** null: that is no state of ours. The game itself is not looked at. */
export function unwrap(bytes: Bytes): Wrapped | null {
  if (bytes.length < 4) return null;
  const length = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(0);
  if (length > MOST_HEAD || 4 + length > bytes.length) return null;
  try {
    const [time, playing, done, idle = 0] = JSON.parse(decoder.decode(bytes.subarray(4, 4 + length))) as unknown[];
    if (!isCount(time) || !isCount(idle) || typeof playing !== 'boolean' || !Array.isArray(done)) return null;
    if (!done.every((d) => Array.isArray(d) && d.length === 2 && d.every(isCount))) return null;
    return { time, playing, idle, done: new Map(done as [number, number][]), game: bytes.slice(4 + length) };
  } catch { return null; }
}

/**
 * Which room: a new one, one with a code, or one that everybody knows by the same secret name, like a visit of the lobby. again: this
 * page has been in the room with this code, so if it is gone (the server has begun anew) it is opened again under the same code.
 */
export type Into = { create: true } | { code: string; again?: boolean } | { name: string };

/** Which page it is, and its how many-th line. What comes over an old one may arrive after what comes over a new one. */
export interface By { page: string; line: number }

export type ToServer =
  | { t: 'enter'; build: string; into: Into; hello: unknown; about: About; by: By }
  /** After a lost line, or a page that was loaded again. change: in which one it takes part, 0 for a new page. */
  | { t: 'back'; build: string; token: string; about: About; change: number; by: By }
  /**
   * The room is not there any more, but this page has gone on without the server: it brings the game along, as a state behind this
   * message. room and places are as the server has said them, change is the one of the state.
   */
  | { t: 'bring'; build: string; token: string; about: About; room: string; places: [number, string][]; change: number; by: By }
  | { t: 'ping'; at: number; way: number | null }
  | { t: 'hidden' | 'switch'; on: boolean }
  | { t: 'slow' }
  | { t: 'line'; of: number; to: number; ms: number | null }
  | { t: 'signal'; to: number; data: unknown }
  | { t: 'confirm' | 'refuse'; change: number }
  /** bye: the page closes, but the place is kept */
  | { t: 'leave' | 'bye' };

/**
 * version: the page is from another build than the server, load it again. lost: the room or the place is not there any more. moved: another
 * page has taken this place. broken: the game has failed. away: whoever computes is not heard right now, so nobody can come in for a moment.
 * refused: the game did not want this device, and says why. idle: nobody has done anything for a long time, so the room was closed.
 */
export type NetError = 'version' | 'notFound' | 'full' | 'busy' | 'lost' | 'moved' | 'broken' | 'away' | 'refused' | 'idle';

export type ToDevice =
  | { t: 'welcome'; code: string; token: string; place: number; iceServers?: readonly IceServer[] }
  /** Who computes from now on, 0 is the server. done: the last of the own reliable messages that is dealt with. */
  | { t: 'change'; change: number; host: number; done: number }
  | { t: 'pong'; at: number; host?: number | null }
  /** The server has it safely up to this one. time: of the state it is in. */
  | { t: 'saved'; n: number; time: number }
  | { t: 'try'; host: number }
  | { t: 'signal'; from: number; data: unknown }
  | { t: 'ask'; change: number }
  /** For the page that computes: somebody has left */
  | { t: 'left'; place: number }
  /** For the page that computes: what it needs to bring the game along if the room is gone one day. By place a digest of its token. */
  | { t: 'places'; room: string; places: [number, string][] }
  /** why: in words of the game, if it is refused */
  | { t: 'error'; code: NetError; why?: string };

/** Between two pages */
export type Direct = { t: 'ping'; at: number; server: boolean } | { t: 'pong'; at: number };

/** null: nothing that can be read. Whether the rest is right has to be asked where it is used. */
export function parsed<T extends { t: string }>(text: string): T | null {
  try { const m: unknown = JSON.parse(text); return m && typeof m === 'object' && typeof (m as { t?: unknown }).t === 'string' ? m as T : null; } catch { return null; }
}

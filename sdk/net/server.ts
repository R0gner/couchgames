/** couchgames-sdk/net/server: all rooms of a game behind the `ws` package. The game brings `ws` and its own http server. */
import { createHash, randomInt } from 'node:crypto';
import type { IncomingMessage } from 'node:http';
import { MOST_AT_ONCE, type IceServer } from './frames';
import type { Rules } from './game';
import { household, limited } from './limits';
import type { Line, RoomNumbers } from './room';
import { Rooms, type Connection } from './rooms';
import { watchdog } from './watchdog';

export { LONGEST, MOST_AT_ONCE, type IceServer, type NetError } from './frames';
export type { Data, Game, Out, Rules } from './game';
export { Owners, WrongCodes, household, limited, type Owned } from './limits';
export type { Line, RoomNumbers } from './room';
export { CODE_ALPHABET, CODE_LENGTH, Rooms, normalizeCode, type Connection, type RoomsOptions } from './rooms';
export { startStun, stunResponse, type StunOptions, type StunServer } from './stun';

/** What is needed of a WebSocket of `ws` */
export interface Ws {
  readonly readyState: number;
  readonly bufferedAmount: number;
  send(data: string | Uint8Array): void;
  close(code?: number, reason?: string): void;
  terminate(): void;
  ping(): void;
  on(event: 'message', listener: (data: Buffer, binary: boolean) => void): unknown;
  on(event: 'close' | 'pong', listener: () => void): unknown;
  on(event: 'error', listener: (error: Error) => void): unknown;
}
export interface ServeOptions {
  /** The same as in the pages, see OpenOptions. A page of another build has to load itself again. */
  build: string;
  /** Rooms at the same time. Default: 20 */
  rooms?: number;
  /** Connections at the same time, and of these from one address, which a whole household shares */
  connections?: number;
  perAddress?: number;
  /** Pages of these origins may connect. Empty or left out: all, for development. */
  origins?: readonly string[];
  /**
   * If the main loop of the process has not turned for 5 seconds the process is ended hard, so that whatever keeps it running starts
   * it again. false: not, for tests.
   */
  watchdog?: boolean;
  /** Optional ICE servers (e.g. a self-hosted STUN server) sent to joining clients. Empty by default: LAN-only mDNS. */
  iceServers?: readonly IceServer[];
  /** Mostly for tests */
  numbers?: Partial<RoomNumbers>;
}
export interface Serving {
  readonly rooms: Rooms;
  /** Give every new WebSocket to this one */
  connect(ws: Ws, req: IncomingMessage): void;
  /** For /healthz: a new version waits until playing is 0 */
  health(): { playing: number; rooms: number; /** Of these a page computes so many */ hosted: number; connections: number; tickMs: number };
  stop(): void;
}

const HANGS = 5000;
const OPEN = 1, ALIVE = 10_000, BEAT = 4;
/** Bytes that a device does not take: it is let go, and gets everything anew when it is back */
const MOST_WAITING = 8_000_000;

/** For the options of the WebSocketServer: nothing longer ever comes from our pages */
export const maxPayload = MOST_AT_ONCE;

export function serve(rules: Rules, { build, rooms: most, connections = 200, perAddress = 20, origins = [], watchdog: watched = true, iceServers, numbers }: ServeOptions): Serving {
  const rooms = new Rooms(rules, { build, most, iceServers, numbers, random: () => randomInt(2 ** 32) / 2 ** 32, digest: (token) => createHash('sha256').update(token).digest('hex').slice(0, 32) });
  const all = new Map<Ws, { alive: boolean; outside: number; connection: Connection }>(), from = new Map<string, number>(), now = (): number => performance.now();
  let load = 0;
  const dog = watched ? watchdog(HANGS) : null;

  const beat = setInterval(() => {
    const t = now();
    dog?.alive();
    rooms.turn(t);
    load += (now() - t - load) * 0.02;
  }, BEAT);
  // Whoever does not answer any more is let go, for example after a change of the network
  const heart = setInterval(() => {
    for (const [ws, state] of all) {
      // One in no room has nothing to wait for
      state.outside = state.connection.inside ? 0 : state.outside + 1;
      if (!state.alive || state.outside > 1 || ws.bufferedAmount > MOST_WAITING) { ws.terminate(); continue; }
      state.alive = false;
      ws.ping();
    }
  }, ALIVE);

  return {
    rooms,
    connect(ws, req) {
      ws.on('error', () => ws.terminate());
      // The proxy in front replaces this header with the real address
      const address = household(String(req.headers['x-forwarded-for'] ?? req.socket.remoteAddress).split(',')[0]!.trim()), many = from.get(address) ?? 0;
      if (origins.length && !origins.includes(req.headers.origin ?? '')) { ws.close(1008); return; }
      if (all.size >= connections || many >= perAddress) { ws.send(JSON.stringify({ t: 'error', code: 'busy' })); ws.close(1013); return; }
      const line: Line = {
        send: (data) => { if (ws.readyState === OPEN) ws.send(data); },
        close: () => ws.close(),
        get backlog() { return ws.bufferedAmount; },
      };
      const connection = rooms.connect(line, limited(address), now()), state = { alive: true, outside: 0, connection };
      all.set(ws, state);
      from.set(address, many + 1);
      ws.on('pong', () => { state.alive = true; });
      ws.on('message', (data, binary) => {
        if (ws.readyState !== OPEN) return;
        try {
          if (!connection.message(binary ? new Uint8Array(data.buffer, data.byteOffset, data.byteLength) : data.toString(), now())) ws.close(1008);
        } catch (e) { console.error('a message has failed', e); ws.close(1011); }
      });
      ws.on('close', () => {
        all.delete(ws);
        const left = from.get(address)! - 1;
        if (left) from.set(address, left); else from.delete(address);
        connection.closed(now());
      });
    },
    health: () => ({ playing: rooms.playing(now()), rooms: rooms.size, hosted: rooms.hosted, connections: all.size, tickMs: Number(load.toFixed(2)) }),
    stop() {
      clearInterval(beat);
      clearInterval(heart);
      dog?.stop();
      for (const ws of all.keys()) ws.close(1001);
    },
  };
}

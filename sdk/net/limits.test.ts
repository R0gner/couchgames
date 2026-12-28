import type { IncomingMessage } from 'node:http';
import { afterEach, expect, test, vi } from 'vitest';
import { Puzzle, frame, pieces, read, type Bytes, type Piece } from './frames';
import type { Line } from './room';
import { Rooms, type Connection } from './rooms';
import { serve, type Ws } from './server';
import { rulesOf } from './testing/world';

const about = { score: 50, hidden: false, direct: true };
let count = 1;
const rooms = (most = 100) => new Rooms(rulesOf(), { build: 'x', most, random: () => (count = (count * 48_271) % 2_147_483_647) / 2_147_483_647 });
interface Page { say(message: object, now: number): boolean; bytes(b: Bytes, now: number): boolean; got: { t: string; [k: string]: unknown }[]; frames: Bytes[]; over: boolean; connection: Connection }
function page(all: Rooms, address = ''): Page {
  const p = { got: [], frames: [], over: false } as unknown as Page, line: Line = { backlog: 0, close: () => { p.over = true; }, send: (d) => { if (typeof d === 'string') p.got.push(JSON.parse(d) as Page['got'][0]); else p.frames.push(d); } };
  p.connection = all.connect(line, address, 0);
  p.say = (m, now) => p.connection.message(JSON.stringify(m), now);
  p.bytes = (b, now) => p.connection.message(b, now);
  return p;
}
const enter = (all: Rooms, into: object, now: number, address = ''): Page => { const p = page(all, address); p.say({ t: 'enter', build: 'x', into, hello: null, about }, now); return p; };
const last = (p: Page, t: string) => p.got.filter((m) => m.t === t).pop();

afterEach(() => vi.useRealTimers());

test('one address opens so many rooms in a while, whatever becomes of them', () => {
  const all = rooms(), tries = (address: string) => Array.from({ length: 100 }, (_, i) => {
    const p = enter(all, { name: `a-secret-name-${address}-${i}` }, 1000 + i, address);
    p.say({ t: 'leave' }, 1000 + i);
    all.turn(1000 + i);
    return last(p, 'error')?.code;
  });
  expect(tries('84.1.2.3').filter((c) => c === undefined)).toHaveLength(20);
  expect(tries('84.1.2.4')[0]).toBe(undefined);
  expect(last(enter(all, { create: true }, 20_000, '84.1.2.3'), 'welcome')).toBeDefined();
  expect(all.size).toBe(1);
});
test('a room takes so many new devices in a while', () => {
  const all = rooms(), { code } = last(enter(all, { create: true }, 0), 'welcome')!;
  const come = (now: number) => { const p = enter(all, { code }, now); p.say({ t: 'leave' }, now); return last(p, 'error')?.code; };
  expect(Array.from({ length: 30 }, () => come(100)).filter((c) => c === 'busy')).toHaveLength(15);
  expect(come(6000)).toBe(undefined);
});
test('a state takes only the room of what has arrived, and nobody but the page that computes sends any', () => {
  const puzzle = new Puzzle(1_000_000), first = read(pieces(1, new Uint8Array(900_000), false)[0]!) as Piece;
  for (let i = 0; i < 50; i++) expect(puzzle.add({ ...first, bytes: first.bytes.slice(0, 1) })).toBe(null);
  expect((puzzle as unknown as { parts: Bytes[] }).parts.map((p) => p.length)).toEqual([1]);
  const nothing: Piece = { ...first, at: 1, bytes: new Uint8Array(0) };
  puzzle.add(nothing);
  expect((puzzle as unknown as { parts: unknown }).parts).toBe(null);
  const all = rooms(), p = enter(all, { create: true }, 0), room = all.find(last(p, 'welcome')!.code as string)!;
  for (const piece of pieces(1, new Uint8Array(500_000), false).slice(0, -1)) p.bytes(piece, 10);
  expect((room as unknown as { puzzle: { parts: unknown } }).puzzle.parts).toBe(null);
});
test('whoever does not compute has much less to say', () => {
  const all = rooms(), p = enter(all, { create: true }, 0), long = frame(1, 0, new Uint8Array(16_000), true);
  let sent = 0;
  for (let now = 0; now < 60_000 && p.bytes(long, now); now += 5) sent += long.length;
  expect(sent).toBeLessThan(1_800_000);
});
test('signals only go to a page that is tried, and not without end', () => {
  const all = rooms(), a = enter(all, { create: true }, 0), { code } = last(a, 'welcome')!, b = enter(all, { code }, 10), c = enter(all, { code }, 10);
  for (const to of [0, 3, 77, -1, 'x', null, 2]) b.say({ t: 'signal', to, data: 1 }, 20);
  expect([a, b, c].map((p) => p.got.filter((m) => m.t === 'signal').length)).toEqual([0, 0, 0]);
  for (let i = 0; i < 1000; i++) expect(b.say({ t: 'signal', to: 1, data: i }, 30)).toBe(true);
  expect(a.got.filter((m) => m.t === 'signal').length).toBeLessThanOrEqual(300);
});
test('what has to wait between two who compute is limited, and nothing is left out in silence', () => {
  const all = new Rooms(rulesOf(), { build: 'x', random: Math.random, numbers: { good: 0 } }), a = enter(all, { create: true }, 0), room = all.find(last(a, 'welcome')!.code as string)!;
  all.turn(100);
  expect(room.handover).toBe(true);
  for (let n = 1; n <= 80 && !a.over; n++) a.bytes(frame(1, n, new Uint8Array(16_000)), 110);
  expect([a.over, room.handover, room.host]).toEqual([true, false, 0]);
});
test('reliable messages that leave one out do nothing', () => {
  const all = rooms(), p = enter(all, { create: true }, 0), room = all.find(last(p, 'welcome')!.code as string)!;
  for (let n = 2; n < 500; n++) p.bytes(frame(1, n, `x:${n}`), 10);
  expect((room as unknown as { runner: { game: { counts: object } } }).runner.game.counts).toEqual({});
});

test('a connection that comes into no room is let go, and one that takes nothing as well', () => {
  vi.useFakeTimers();
  vi.spyOn(performance, 'now').mockImplementation(() => Date.now());
  const serving = serve(rulesOf(), { build: 'x' });
  const socket = () => {
    const on: Record<string, (...all: unknown[]) => void> = {}, ws = { readyState: 1, bufferedAmount: 0, gone: false, send: () => undefined, close: () => undefined, terminate() { this.gone = true; on.close!(); }, ping: () => on.pong!(), on: (e: string, l: () => void) => { on[e] = l; } };
    serving.connect(ws as unknown as Ws, { headers: {}, socket: { remoteAddress: '127.0.0.1' } } as unknown as IncomingMessage);
    return { ws, say: (m: object) => on.message!(Buffer.from(JSON.stringify(m)), false) };
  };
  const quiet = socket(), full = socket(), good = socket();
  for (const s of [full, good]) s.say({ t: 'enter', build: 'x', into: { create: true }, about });
  full.ws.bufferedAmount = 9_000_000;
  vi.advanceTimersByTime(25_000);
  expect([quiet, full, good].map((s) => s.ws.gone)).toEqual([true, true, false]);
  expect(serving.health().connections).toBe(1);
  serving.stop();
  vi.restoreAllMocks();
});

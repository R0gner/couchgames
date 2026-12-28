/** What a session leaves behind in the page, with a browser that only counts */
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { open, type Net } from './browser';
import { Session } from './session';

let frames: Map<number, () => void>, listeners: string[], ws: { onopen(): void; onmessage(e: { data: string }): void }, count = 0;
beforeEach(() => {
  frames = new Map();
  listeners = [];
  const add = (name: string): void => { listeners.push(name); }, remove = (name: string): void => { const i = listeners.indexOf(name); if (i >= 0) listeners.splice(i, 1); };
  vi.stubGlobal('requestAnimationFrame', (f: () => void) => { frames.set(++count, f); return count; });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id));
  vi.stubGlobal('document', { hidden: false, addEventListener: add, removeEventListener: remove });
  vi.stubGlobal('addEventListener', add);
  vi.stubGlobal('removeEventListener', remove);
  vi.stubGlobal('WebSocket', class { OPEN = 1; readyState = 1; bufferedAmount = 0; constructor() { ws = this as never; } send(): void { /* nobody listens */ } close(): void { /* it is */ } });
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });
const start = (): Net => open({ url: 'x', build: 'x', into: { create: true }, score: 0 }, { message: () => undefined });
const draw = (): void => { const now = Array.from(frames.values()); frames.clear(); now.forEach((f) => f()); };

test('nothing is left of a session that ends by itself, or that is left', () => {
  start();
  expect([listeners.length, frames.size]).toEqual([4, 1]);
  ws.onopen();
  ws.onmessage({ data: JSON.stringify({ t: 'error', code: 'lost' }) });
  expect([listeners, frames.size]).toEqual([[], 0]);
  start().leave();
  expect([listeners, frames.size]).toEqual([[], 0]);
});
test('the game leaves while it is called for a picture: no other one is asked for', () => {
  const net = start(), turn = Session.prototype.turn;
  vi.spyOn(Session.prototype, 'turn').mockImplementationOnce(function (this: Session) { turn.call(this); net.leave(); });
  draw();
  draw();
  expect([listeners, frames.size]).toEqual([[], 0]);
});
test('iceServers from client options and server welcome are passed to RTCPeerConnection, and empty by default', () => {
  const seen: RTCConfiguration[] = [];
  vi.stubGlobal('RTCPeerConnection', class {
    constructor(config: RTCConfiguration) { seen.push(config); }
    createDataChannel() { return { label: 'sure', readyState: 'connecting', bufferedAmount: 0 }; }
    setLocalDescription() { return Promise.resolve(); }
    close() { /* closed */ }
    localDescription = { type: 'offer', sdp: 'v=0' };
  });
  const a = open({ url: 'x', build: 'x', into: { create: true }, score: 0 }, { message: () => undefined });
  ws.onopen();
  ws.onmessage({ data: JSON.stringify({ t: 'welcome', code: 'ABCD', token: 't', place: 2 }) });
  ws.onmessage({ data: JSON.stringify({ t: 'try', host: 1 }) });
  a.leave();
  const b = open({ url: 'x', build: 'x', into: { create: true }, score: 0, iceServers: [{ urls: 'stun:local.example:3478' }] }, { message: () => undefined });
  ws.onopen();
  ws.onmessage({ data: JSON.stringify({ t: 'welcome', code: 'ABCD', token: 't', place: 2, iceServers: [{ urls: 'stun:server.example:3478' }] }) });
  ws.onmessage({ data: JSON.stringify({ t: 'try', host: 1 }) });
  b.leave();
  expect(seen).toEqual([
    { iceServers: [] },
    { iceServers: [{ urls: 'stun:local.example:3478' }, { urls: 'stun:server.example:3478' }] },
  ]);
});

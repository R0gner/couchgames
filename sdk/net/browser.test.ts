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

test('already-open incoming channels open the peer, empty candidates are skipped, and bad candidates do not close the connection', async () => {
  const sent: string[] = [];
  vi.stubGlobal('WebSocket', class {
    OPEN = 1; readyState = 1; bufferedAmount = 0;
    constructor() { ws = this as never; }
    send(data: string | Uint8Array): void { if (typeof data === 'string') sent.push(data); }
    close(): void { /* it is */ }
  });
  let pc!: {
    remoteDescription: RTCSessionDescriptionInit | null;
    localDescription: RTCSessionDescriptionInit;
    onicecandidate?: (e: { candidate: { candidate: string; toJSON(): RTCIceCandidateInit } | null }) => void;
    ondatachannel?: (e: { channel: { label: string; readyState: string; binaryType?: string; bufferedAmount: number; onopen?: () => void; onmessage?: (e: { data: string }) => void; onclose?: () => void; send(d: string | Uint8Array): void } }) => void;
    closed: boolean;
    added: RTCIceCandidateInit[];
  };
  let finishRemote!: () => void;
  vi.stubGlobal('RTCPeerConnection', class {
    remoteDescription: RTCSessionDescriptionInit | null = null;
    localDescription: RTCSessionDescriptionInit = { type: 'answer', sdp: 'v=0-ans' };
    closed = false;
    added: RTCIceCandidateInit[] = [];
    constructor() { pc = this as never; }
    setRemoteDescription(desc: RTCSessionDescriptionInit): Promise<void> {
      return new Promise((done) => {
        finishRemote = () => { this.remoteDescription = desc; done(); };
      });
    }
    setLocalDescription(): Promise<void> { return Promise.resolve(); }
    addIceCandidate(c: RTCIceCandidateInit): Promise<void> {
      this.added.push(c);
      return c.candidate === 'bad' ? Promise.reject(new Error('unsupported candidate')) : Promise.resolve();
    }
    close(): void { this.closed = true; }
  });

  let now = 0;
  vi.spyOn(performance, 'now').mockImplementation(() => now);
  const net = open({ url: 'x', build: 'x', into: { create: true }, score: 100 }, { message: () => undefined });
  ws.onopen();
  ws.onmessage({ data: JSON.stringify({ t: 'welcome', code: 'ABCD', token: 't', place: 1 }) });
  ws.onmessage({ data: JSON.stringify({ t: 'try', host: 1 }) });
  // Incoming offer + queued bad/good/empty candidates before setRemoteDescription resolves
  ws.onmessage({ data: JSON.stringify({ t: 'signal', from: 2, data: { type: 'offer', sdp: 'v=0-off' } }) });
  ws.onmessage({ data: JSON.stringify({ t: 'signal', from: 2, data: { candidate: { candidate: '' } } }) });
  ws.onmessage({ data: JSON.stringify({ t: 'signal', from: 2, data: { candidate: { candidate: 'bad' } } }) });
  ws.onmessage({ data: JSON.stringify({ t: 'signal', from: 2, data: { candidate: { candidate: 'good' } } }) });
  await Promise.resolve();
  finishRemote();
  await new Promise((r) => setTimeout(r, 0));

  expect(pc.closed).toBe(false);
  expect(pc.added).toEqual([{ candidate: 'bad' }, { candidate: 'good' }]);

  // Firefox end-of-candidates (empty candidate string) must not be forwarded
  sent.length = 0;
  pc.onicecandidate?.({ candidate: { candidate: '', toJSON: () => ({ candidate: '', sdpMid: '0', sdpMLineIndex: 0 }) } });
  pc.onicecandidate?.({ candidate: { candidate: 'candidate:1', toJSON: () => ({ candidate: 'candidate:1', sdpMid: '0', sdpMLineIndex: 0 }) } });
  expect(sent.map((s) => JSON.parse(s))).toEqual([{ t: 'signal', to: 2, data: { candidate: { candidate: 'candidate:1', sdpMid: '0', sdpMLineIndex: 0 } } }]);

  // Incoming channels already in 'open' state (as Firefox can deliver to ondatachannel) must still mark the peer open
  sent.length = 0;
  const channel = (label: string) => ({ label, readyState: 'open', bufferedAmount: 0, send: () => undefined });
  pc.ondatachannel?.({ channel: channel('sure') });
  pc.ondatachannel?.({ channel: channel('quick') });
  expect(pc.closed).toBe(false);
  // Proof that peer.open became true: DEAF timeout (3000 ms) only runs on open peers
  now = 4000;
  draw();
  expect(pc.closed).toBe(true);
  expect(sent.map((s) => JSON.parse(s))).toContainEqual({ t: 'line', of: 2, to: 1, ms: null });
  net.leave();
});

/** The browser under a Session: WebSocket, WebRTC, the clock, and whether anybody looks at the page. */
import type { IceServer } from './frames';
import type { Data } from './game';
import { Session, type DirectEvents, type DirectWire, type SessionEvents, type SessionOptions, type Wire, type WireEvents } from './session';

export interface OpenOptions extends Omit<SessionOptions, 'score'> {
  /** Of the server of the game, wss://… */
  url: string;
  /** How well this device could compute for others. Without it scoreOf() says it. 0: never. */
  score?: number;
}
export interface Net extends Pick<Session, 'status' | 'computes' | 'relayed' | 'way' | 'code' | 'token' | 'place' | 'reachable' | 'directAllowed'> {
  /** Reliable: arrives exactly once and in order, whoever computes. quick: at once or not at all. At most 16 KB. */
  send(data: Data, how?: 'reliable' | 'quick'): void;
  /** The switch in the menu. Off: everybody in the room plays over the server. */
  allowDirect(on: boolean): void;
  /** For good, the place is free */
  leave(): void;
}

/** How well this device could compute for others. Phones and tablets never do, and nobody who has no direct lines. */
export function scoreOf(page: Window = window): number {
  const { navigator } = page as Window & { navigator: Navigator & { deviceMemory?: number } };
  if (typeof RTCPeerConnection === 'undefined') return 0;
  // An iPad says that it is a Mac, but no Mac has a screen for several fingers
  const small = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  if (small || page.matchMedia('(pointer: coarse)').matches) return 0;
  return 100 + 2 * Math.min(32, navigator.hardwareConcurrency || 2) + Math.min(16, navigator.deviceMemory ?? 4);
}

/** So often the time goes on at least */
const BEAT = 4;

/** Into a room. It stays there until leave(), over lost lines and other hosts. */
export function open(options: OpenOptions, events: SessionEvents): Net {
  const { url, ...rest } = options;
  const session = new Session({
    now: () => performance.now(),
    server: (e) => socket(url, e),
    direct: typeof RTCPeerConnection === 'undefined' ? null : direct,
  }, { ...rest, score: options.score ?? scoreOf() }, { ...events, ended: (why, words) => { over(); events.ended?.(why, words); } });

  let frame = 0, done = false;
  // The game may leave while it is called
  const draw = (): void => { session.turn(); if (!done) frame = requestAnimationFrame(draw); };
  const beat = setInterval(() => session.turn(), BEAT);
  const look = (): void => { session.setHidden(document.hidden); if (!document.hidden) session.wake(); };
  const online = (): void => session.wake(), hide = (): void => session.bye();
  // A page that the browser has kept comes back as it was, but its session has said goodbye
  const show = (e: PageTransitionEvent): void => { if (e.persisted) location.reload(); };
  function over(): void {
    done = true;
    clearInterval(beat);
    cancelAnimationFrame(frame);
    document.removeEventListener('visibilitychange', look);
    removeEventListener('online', online);
    removeEventListener('pagehide', hide);
    removeEventListener('pageshow', show);
  }
  draw();
  look();
  document.addEventListener('visibilitychange', look);
  addEventListener('online', online);
  addEventListener('pagehide', hide);
  addEventListener('pageshow', show);

  return {
    get status() { return session.status; },
    get computes() { return session.computes; },
    get relayed() { return session.relayed; },
    get way() { return session.way; },
    get code() { return session.code; },
    get token() { return session.token; },
    get place() { return session.place; },
    get reachable() { return session.reachable; },
    get directAllowed() { return session.directAllowed; },
    send: (data, how) => session.send(data, how === 'quick'),
    allowDirect: (on) => session.allowDirect(on),
    leave: () => { session.leave(); over(); },
  };
}

const bytesOf = (data: unknown): string | Uint8Array => (typeof data === 'string' ? data : new Uint8Array(data as ArrayBuffer));

function socket(url: string, events: WireEvents): Wire {
  const ws = new WebSocket(url);
  ws.binaryType = 'arraybuffer';
  ws.onopen = () => events.open();
  ws.onmessage = (e) => events.message(bytesOf(e.data));
  ws.onclose = () => events.closed();
  return {
    send: (data) => { if (ws.readyState === ws.OPEN) ws.send(data); },
    close: () => ws.close(),
    get backlog() { return ws.bufferedAmount; },
  };
}

/** Two channels: one where everything arrives in order, one where nothing is sent twice. Without iceServers no foreign server is asked, so it only works in the same network. */
function direct(events: DirectEvents, calls: boolean, iceServers: readonly IceServer[] = []): DirectWire {
  const pc = new RTCPeerConnection({ iceServers: iceServers.length ? [...iceServers] : [] }), early: RTCIceCandidateInit[] = [];
  let sure: RTCDataChannel | null = null, quick: RTCDataChannel | null = null, opened = false, over = false;
  let chain = Promise.resolve();
  const closed = (): void => { if (!over) { over = true; pc.close(); events.closed(); } };
  const ready = (): void => {
    if (opened || over || sure?.readyState !== 'open' || quick?.readyState !== 'open') return;
    opened = true;
    events.open();
  };
  const take = (channel: RTCDataChannel): void => {
    channel.binaryType = 'arraybuffer';
    if (channel.label === 'quick') quick = channel; else sure = channel;
    channel.onopen = ready;
    channel.onmessage = (e) => events.message(bytesOf(e.data));
    channel.onclose = closed;
    ready();
  };
  const addCandidate = async (candidate: RTCIceCandidateInit): Promise<void> => {
    if (over || !candidate.candidate) return;
    try { await pc.addIceCandidate(candidate); } catch { /* ignore unsupported or stale candidate */ }
  };
  const describe = async (): Promise<void> => {
    await pc.setLocalDescription();
    if (!over && pc.localDescription) events.signal({ type: pc.localDescription.type, sdp: pc.localDescription.sdp });
  };
  const heard = async (data: unknown): Promise<void> => {
    if (over) return;
    const { type, sdp, candidate } = (data ?? {}) as RTCSessionDescriptionInit & { candidate?: RTCIceCandidateInit };
    if (candidate) {
      if (!candidate.candidate) return;
      if (pc.remoteDescription) await addCandidate(candidate); else early.push(candidate);
      return;
    }
    if (type !== (calls ? 'answer' : 'offer')) return;
    await pc.setRemoteDescription({ type, sdp });
    for (const c of early.splice(0)) await addCandidate(c);
    if (!calls && !over) await describe();
  };
  pc.onicecandidate = (e) => { if (!over && e.candidate?.candidate) events.signal({ candidate: e.candidate.toJSON() }); };
  pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') closed(); };
  pc.oniceconnectionstatechange = () => { if (pc.iceConnectionState === 'failed') closed(); };
  pc.ondatachannel = (e) => take(e.channel);
  if (calls) {
    take(pc.createDataChannel('sure', { ordered: true }));
    take(pc.createDataChannel('quick', { ordered: false, maxRetransmits: 0 }));
    describe().catch(closed);
  }
  return {
    send(data, isQuick) {
      const channel = isQuick ? quick : sure;
      if (channel?.readyState !== 'open') return;
      if (typeof data === 'string') channel.send(data); else channel.send(data);
    },
    signal: (data) => { chain = chain.then(() => heard(data)).catch(closed); },
    close: () => { if (over) return; over = true; pc.close(); },
    get backlog() { return (sure?.bufferedAmount ?? 0) + (quick?.bufferedAmount ?? 0); },
  };
}

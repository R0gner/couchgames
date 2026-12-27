/**
 * A line from a phone to the screen without a server in between (WebRTC). Only addresses in the own network: no other server is
 * asked for anything, so in different networks there is none, and everything goes through our own. What gets lost stays lost, and
 * nothing waits for it.
 */
export interface Direct { readonly open: boolean; send(text: string): void; answer(wire: string): void; close(): void }

/** Usually a few milliseconds. Some devices look for addresses for a long time. */
const LOOK_MS = 1000;

const there = (): boolean => typeof RTCPeerConnection === 'function';
/** With all addresses in it, so that one message each way is enough */
async function complete(pc: RTCPeerConnection): Promise<string> {
  await new Promise<void>((done) => {
    if (pc.iceGatheringState === 'complete') { done(); return; }
    pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') done(); });
    window.setTimeout(done, LOOK_MS);
  });
  return pc.localDescription?.sdp ?? '';
}
interface Wire { id: number; sdp: string }
const parse = (wire: string): Wire | null => {
  try { const v = JSON.parse(wire) as Wire; return Number.isFinite(v.id) && typeof v.sdp === 'string' ? v : null; } catch { return null; }
};

/** Nobody has to know why it does not work: then the server is there */
const quiet = (what: Promise<void>): void => { what.catch(() => undefined); };
function lineOf(pc: RTCPeerConnection, onText: (text: string) => void): Direct & { use(channel: RTCDataChannel): void } {
  let channel: RTCDataChannel | null = null;
  return {
    use(c) { channel = c; c.onmessage = (e) => onText(String(e.data)); },
    get open() { return channel?.readyState === 'open'; },
    // What waits here is old already
    send(text) { if (channel?.readyState === 'open' && channel.bufferedAmount < 2000) try { channel.send(text); } catch { /* closed just now */ } },
    answer() { /* only for the one that has asked */ },
    close() { pc.close(); },
  };
}

export function offer(send: (wire: string) => void, onText: (text: string) => void): Direct | null {
  if (!there()) return null;
  const pc = new RTCPeerConnection({ iceServers: [] }), line = lineOf(pc, onText), id = Math.floor(Math.random() * 1e9);
  line.use(pc.createDataChannel('pad', { ordered: false, maxRetransmits: 0 }));
  quiet((async () => {
    await pc.setLocalDescription(await pc.createOffer());
    const sdp = await complete(pc);
    if (pc.signalingState !== 'closed') send(JSON.stringify({ id, sdp } satisfies Wire));
  })());
  line.answer = (wire) => {
    const w = parse(wire);
    if (w?.id === id && pc.signalingState === 'have-local-offer') quiet(pc.setRemoteDescription({ type: 'answer', sdp: w.sdp }));
  };
  return line;
}

export function accept(wire: string, send: (wire: string) => void, onText: (text: string) => void): Direct | null {
  const w = parse(wire);
  if (!there() || !w) return null;
  const pc = new RTCPeerConnection({ iceServers: [] }), line = lineOf(pc, onText);
  pc.ondatachannel = (e) => line.use(e.channel);
  quiet((async () => {
    await pc.setRemoteDescription({ type: 'offer', sdp: w.sdp });
    await pc.setLocalDescription(await pc.createAnswer());
    const sdp = await complete(pc);
    if (pc.signalingState !== 'closed') send(JSON.stringify({ id: w.id, sdp } satisfies Wire));
  })());
  return line;
}

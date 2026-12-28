/**
 * Minimal self-hosted RFC 5389 STUN Binding responder (IPv4 and IPv6), with zero dependencies.
 * Answers Binding Requests with XOR-MAPPED-ADDRESS so WebRTC peers across subnets or routers can discover
 * their public address without contacting any third-party STUN server. Does not relay media or data (not TURN).
 */
import { createSocket, type Socket } from 'node:dgram';

const BINDING_REQUEST = 0x0001, BINDING_SUCCESS = 0x0101;
const MAGIC = 0x2112a442, XOR_MAPPED_ADDRESS = 0x0020;
const FAMILY_V4 = 0x01, FAMILY_V6 = 0x02;
const MAGIC_HIGH = 0x2112;

function parseV4(address: string): Uint8Array | null {
  const parts = address.split('.');
  if (parts.length !== 4) return null;
  const out = new Uint8Array(4);
  for (let i = 0; i < 4; i++) {
    const n = Number(parts[i]);
    if (!/^\d{1,3}$/.test(parts[i]!) || n < 0 || n > 255) return null;
    out[i] = n;
  }
  return out;
}

function parseV6(address: string): Uint8Array | null {
  const halves = address.split('::');
  if (halves.length > 2) return null;
  const left = halves[0] ? halves[0].split(':') : [];
  const right = halves[1] ? halves[1].split(':') : [];
  const missing = halves.length === 2 ? 8 - (left.length + right.length) : 0;
  if (missing < 0 || (halves.length === 1 && left.length !== 8)) return null;
  const groups = [...left, ...Array<string>(missing).fill('0'), ...right];
  if (groups.length !== 8) return null;
  const out = new Uint8Array(16), view = new DataView(out.buffer);
  for (let i = 0; i < 8; i++) {
    const g = groups[i]!;
    if (!/^[\da-fA-F]{1,4}$/.test(g)) return null;
    view.setUint16(i * 2, parseInt(g, 16));
  }
  return out;
}

/** Build an RFC 5389 Binding Success Response for a valid Binding Request, or null for any other packet. */
export function stunResponse(packet: Uint8Array, address: string, port: number): Uint8Array | null {
  if (packet.length < 20 || port < 0 || port > 65_535) return null;
  const req = new DataView(packet.buffer, packet.byteOffset, packet.byteLength);
  const type = req.getUint16(0), declared = req.getUint16(2), magic = req.getUint32(4);
  if (type !== BINDING_REQUEST || magic !== MAGIC || declared % 4 !== 0 || 20 + declared !== packet.length) return null;

  const clean = address.startsWith('::ffff:') ? address.slice(7) : address;
  const v4 = parseV4(clean), ip = v4 ?? parseV6(clean);
  if (!ip) return null;

  const valueLen = 4 + ip.length, attrLen = 4 + valueLen;
  const out = new Uint8Array(20 + attrLen), view = new DataView(out.buffer);
  view.setUint16(0, BINDING_SUCCESS);
  view.setUint16(2, attrLen);
  view.setUint32(4, MAGIC);
  out.set(packet.subarray(8, 20), 8);

  view.setUint16(20, XOR_MAPPED_ADDRESS);
  view.setUint16(22, valueLen);
  out[24] = 0;
  out[25] = v4 ? FAMILY_V4 : FAMILY_V6;
  view.setUint16(26, port ^ MAGIC_HIGH);
  for (let i = 0; i < ip.length; i++) out[28 + i] = ip[i]! ^ packet[4 + i]!;
  return out;
}

export interface StunOptions {
  /** UDP port to bind (default 3478, 0 for an ephemeral port in tests) */
  port?: number;
  /** Optional bind address (e.g. '127.0.0.1' or '::'). Omit for dual-stack IPv4/IPv6 when supported. */
  host?: string;
}
export interface StunServer {
  readonly port: number;
  stop(): Promise<void>;
}

/** Starts a standalone UDP STUN Binding server. */
export function startStun({ port = 3478, host }: StunOptions = {}): Promise<StunServer> {
  const family = host && parseV4(host) ? 'udp4' : 'udp6';
  const socket: Socket = createSocket({ type: family, ipv6Only: false });
  socket.on('message', (msg, rinfo) => {
    const reply = stunResponse(msg, rinfo.address, rinfo.port);
    if (reply) socket.send(reply, rinfo.port, rinfo.address);
  });
  return new Promise((resolve, reject) => {
    socket.once('error', reject);
    socket.bind(port, host, () => {
      socket.off('error', reject);
      socket.on('error', (err) => console.error('STUN socket error', err));
      const bound = socket.address().port;
      resolve({
        port: bound,
        stop: () => new Promise((done) => { socket.close(() => done()); }),
      });
    });
  });
}

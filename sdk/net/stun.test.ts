import { createSocket } from 'node:dgram';
import { describe, expect, test } from 'vitest';
import { startStun, stunResponse } from './stun';

const MAGIC = 0x2112a442;
function request(tx: number[]): Uint8Array {
  const out = new Uint8Array(20), view = new DataView(out.buffer);
  view.setUint16(0, 0x0001);
  view.setUint16(2, 0);
  view.setUint32(4, MAGIC);
  out.set(tx, 8);
  return out;
}

function decodeXorMapped(reply: Uint8Array, tx: Uint8Array): { family: number; port: number; address: string } {
  const view = new DataView(reply.buffer, reply.byteOffset, reply.byteLength);
  expect(view.getUint16(0)).toBe(0x0101);
  expect(view.getUint32(4)).toBe(MAGIC);
  expect(Array.from(reply.subarray(8, 20))).toEqual(Array.from(tx));
  expect(view.getUint16(20)).toBe(0x0020);
  const family = reply[25]!, port = view.getUint16(26) ^ 0x2112;
  const mask = new Uint8Array(16);
  new DataView(mask.buffer).setUint32(0, MAGIC);
  mask.set(tx, 4);
  if (family === 1) {
    const ip = Array.from({ length: 4 }, (_, i) => reply[28 + i]! ^ mask[i]!).join('.');
    return { family, port, address: ip };
  }
  const bytes = Uint8Array.from({ length: 16 }, (_, i) => reply[28 + i]! ^ mask[i]!);
  const dv = new DataView(bytes.buffer);
  const ip = Array.from({ length: 8 }, (_, i) => dv.getUint16(i * 2).toString(16)).join(':');
  return { family, port, address: ip };
}

describe('RFC 5389 STUN Binding responder', () => {
  const tx = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  test('encodes XOR-MAPPED-ADDRESS for IPv4, IPv4-mapped IPv6, and IPv6', () => {
    const req = request(tx);
    const r4 = stunResponse(req, '203.0.113.42', 51234)!;
    expect(decodeXorMapped(r4, Uint8Array.from(tx))).toEqual({ family: 1, port: 51234, address: '203.0.113.42' });

    const rMapped = stunResponse(req, '::ffff:198.51.100.7', 40000)!;
    expect(decodeXorMapped(rMapped, Uint8Array.from(tx))).toEqual({ family: 1, port: 40000, address: '198.51.100.7' });

    const r6 = stunResponse(req, '2001:db8::1', 61234)!;
    expect(decodeXorMapped(r6, Uint8Array.from(tx))).toEqual({ family: 2, port: 61234, address: '2001:db8:0:0:0:0:0:1' });
  });

  test('ignores malformed or non-binding packets', () => {
    expect(stunResponse(new Uint8Array(10), '127.0.0.1', 1234)).toBeNull();
    const badType = request(tx);
    badType[1] = 0x02;
    expect(stunResponse(badType, '127.0.0.1', 1234)).toBeNull();
    const badMagic = request(tx);
    badMagic[4] = 0;
    expect(stunResponse(badMagic, '127.0.0.1', 1234)).toBeNull();
  });

  test('answers live UDP binding requests', async () => {
    const stun = await startStun({ port: 0, host: '127.0.0.1' });
    const client = createSocket('udp4');
    try {
      const reply = await new Promise<Uint8Array>((resolve, reject) => {
        client.once('error', reject);
        client.once('message', (msg) => resolve(new Uint8Array(msg)));
        client.send(request(tx), stun.port, '127.0.0.1');
      });
      const decoded = decodeXorMapped(reply, Uint8Array.from(tx));
      expect(decoded.family).toBe(1);
      expect(decoded.address).toBe('127.0.0.1');
      expect(decoded.port).toBe(client.address().port);
    } finally {
      client.close();
      await stun.stop();
    }
  });
});

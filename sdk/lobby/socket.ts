/** As much of a WebSocket as the test lobby needs between its own pages and itself, so that the SDK brings no other package (RFC 6455) */
import { createHash } from 'node:crypto';
import type { IncomingMessage } from 'node:http';
import type { Duplex } from 'node:stream';

export interface Line { send(message: object): void; close(): void }
const MOST = 4_000_000, TEXT = 1, CLOSE = 8, PING = 9, PONG = 10;

function frame(kind: number, body: Buffer): Buffer {
  const n = body.length, head = n < 126 ? Buffer.from([0x80 | kind, n]) : Buffer.alloc(n < 65536 ? 4 : 10);
  if (n >= 126) {
    head[0] = 0x80 | kind;
    head[1] = n < 65536 ? 126 : 127;
    if (n < 65536) head.writeUInt16BE(n, 2); else head.writeBigUInt64BE(BigInt(n), 2);
  }
  return Buffer.concat([head, body]);
}

/** Answers an upgrade. onMessage gets what was sent as JSON, onClose is called once. */
export function accept(req: IncomingMessage, socket: Duplex, onMessage: (message: unknown) => void, onClose: () => void): Line {
  const key = createHash('sha1').update(`${req.headers['sec-websocket-key']}258EAFA5-E914-47DA-95CA-C5AB0DC85B11`).digest('base64');
  socket.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${key}\r\n\r\n`);
  let waiting = Buffer.alloc(0), parts: Buffer[] = [], open = true;
  const end = (): void => { if (!open) return; open = false; socket.destroy(); onClose(); };
  const write = (kind: number, body: Buffer): void => { if (open) socket.write(frame(kind, body)); };

  const whole = (kind: number, last: boolean, body: Buffer): void => {
    switch (kind) {
      case CLOSE: write(CLOSE, body); end(); return;
      case PING: write(PONG, body); return;
      case PONG: return;
    }
    parts.push(body);
    if (!last) return;
    const text = Buffer.concat(parts).toString();
    parts = [];
    let message: unknown;
    try { message = JSON.parse(text); } catch { return; }
    onMessage(message);
  };
  /** The next frame, or false if it is not there completely */
  const next = (): boolean => {
    if (waiting.length < 2) return false;
    const [first, second] = [waiting[0]!, waiting[1]!], short = second & 127, more = { 126: 2, 127: 8 }[short] ?? 0, masked = second & 128 ? 4 : 0, head = 2 + more + masked;
    if (waiting.length < head) return false;
    const length = { 0: () => short, 2: () => waiting.readUInt16BE(2), 8: () => Number(waiting.readBigUInt64BE(2)) }[more]!();
    if (length > MOST || !masked) { end(); return false; }
    if (waiting.length < head + length) return false;
    const mask = waiting.subarray(head - 4, head), body = Buffer.from(waiting.subarray(head, head + length));
    for (let i = 0; i < length; i++) body[i]! ^= mask[i % 4]!;
    waiting = waiting.subarray(head + length);
    whole(first & 15, (first & 128) !== 0, body);
    return open;
  };
  socket.on('data', (data: Buffer) => { waiting = Buffer.concat([waiting, data]); while (next()); });
  socket.on('error', end);
  socket.on('close', end);
  return { send: (message) => write(TEXT, Buffer.from(JSON.stringify(message))), close: () => { write(CLOSE, Buffer.alloc(0)); end(); } };
}

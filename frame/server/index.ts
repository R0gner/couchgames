/** The server of all games: sessions with a code of four letters over WebSocket, plus a health page. No database, no accounts. */
import { randomBytes, randomInt } from 'node:crypto';
import { rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { WebSocketServer, type WebSocket } from 'ws';
import { games } from '../../games/index';
import { CODE_ALPHABET, CODE_LENGTH, normalizeCode, type ClientMessage, type ErrorCode } from '../protocol';
import { Keeper } from '../../server/keep';
import { Session, sessionsOf, type Link, type Member } from './session';

declare const __BUILD__: string;
/** The rules of every game as a fingerprint, see tools/rules.ts */
declare const __RULES__: Record<string, string>;

const PORT = Number(process.env.PORT) || 8090;
const HOST = process.env.HOST || '127.0.0.1';
/** Path of a Unix socket to use instead of a port. The server then needs no network at all. */
const SOCKET = process.env.SOCKET ?? '';
/** Comma separated list of allowed page origins. Empty allows all, meant for development. */
const ORIGINS = (process.env.ORIGINS ?? '').split(',').map((s) => s.trim()).filter(Boolean);
/** Folder of its own for the sessions, so that they survive a restart. Names and secret tokens are in there: nobody else may see it. */
const SESSIONS = process.env.SESSIONS ?? '';
const SAVE_MS = 5000;
const MAX_SESSIONS = Number(process.env.MAX_SESSIONS) || 50;
/** A whole party sits behind one address */
const MAX_PER_ADDRESS = 40;
const MAX_CONNECTIONS = 300;

const perAddress = new Map<string, number>();
const started = Date.now();
/** The browser tests let the time of the games pass faster */
const SPEED = Number(process.env.SPEED) || 1;
const time = () => started + (Date.now() - started) * SPEED;
const random = () => randomInt(2 ** 32) / 2 ** 32;
const keeper = new Keeper(sessionsOf(games), SESSIONS, __RULES__);
const sessions = keeper.load(time(), random);
let stopping = false;

const http = createServer((req, res) => {
  if (req.url !== '/healthz') { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
  // The home server only starts a new version while playing is 0
  const playing = [...sessions.values()].filter((s) => s.playing).length;
  res.end(JSON.stringify({ ok: true, build: __BUILD__, playing, sessions: sessions.size, connections: wss.clients.size, uptime: Math.round((Date.now() - started) / 1000) }));
});

const wss = new WebSocketServer({
  server: http, path: '/ws', maxPayload: 65_536, perMessageDeflate: false,
  verifyClient: ({ origin }: { origin: string }) => !ORIGINS.length || ORIGINS.includes(origin),
});

function newCode(): string {
  for (;;) {
    const code = Array.from({ length: CODE_LENGTH }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join('');
    // /#test is the page to try things out
    if (!sessions.has(code) && code !== 'TEST') return code;
  }
}

const alive = new WeakSet<WebSocket>();

wss.on('connection', (ws, req) => {
  // Caddy replaces this header with the real address, clients cannot fake it there
  const address = String(req.headers['x-forwarded-for'] ?? req.socket.remoteAddress).split(',')[0]!.trim();
  const open = (perAddress.get(address) ?? 0) + 1;
  perAddress.set(address, open);

  const link: Link = { send: (d) => { if (ws.readyState === ws.OPEN) ws.send(d); } };
  let session: Session | null = null, member: Member | null = null;
  let budget = 60, refilled = Date.now(), misses = 0;
  const fail = (code: ErrorCode) => link.send(JSON.stringify({ t: 'error', code, build: __BUILD__ }));

  ws.on('close', () => {
    const n = (perAddress.get(address) ?? 1) - 1;
    if (n > 0) perAddress.set(address, n); else perAddress.delete(address);
    session?.disconnect(link, time());
  });
  ws.on('error', () => ws.terminate());
  if (open > MAX_PER_ADDRESS || wss.clients.size > MAX_CONNECTIONS) { fail('busy'); ws.close(); return; }
  alive.add(ws);
  ws.on('pong', () => alive.add(ws));

  const enter = (msg: ClientMessage, now: number): void => {
    if (!('build' in msg)) return;
    if (msg.build !== __BUILD__) { fail('version'); return; }
    switch (msg.t) {
      case 'create': {
        if (sessions.size >= MAX_SESSIONS) { fail('busy'); return; }
        const code = newCode();
        session = new Session(code, games, now, random);
        sessions.set(code, session);
        session.remember(msg.seen);
        session.speak(msg.language);
        session.watch(link, now);
        return;
      }
      case 'resume': {
        for (const s of sessions.values()) { member = s.resume(link, String(msg.token), now); if (member) { session = s; return; } }
        fail('lost');
        return;
      }
      default: {
        const target = sessions.get(normalizeCode(String(msg.code)));
        if (!target) { fail('notFound'); if (++misses > 15) ws.close(); return; } // makes guessing codes pointless
        if (msg.t === 'watch') { session = target; target.watch(link, now); return; }
        const joined = target.join(link, msg.name, randomBytes(16).toString('hex'), now, msg.look, msg.language);
        if (joined === 'full') { fail('full'); return; }
        session = target;
        member = joined;
      }
    }
  };

  ws.on('message', (data, binary) => {
    const now = Date.now();
    budget = Math.min(60, budget + (now - refilled) * 0.02);
    refilled = now;
    if (--budget < 0) { ws.close(1008, 'too many messages'); return; }
    if (binary || stopping) return;
    let msg: ClientMessage;
    try { msg = JSON.parse((data as Buffer).toString()) as ClientMessage; } catch { return; }
    if (!msg || typeof msg !== 'object') return;
    try {
      if (!session) { enter(msg, time()); return; }
      // A TV has nothing else to say
      if (!member && msg.t === 'language') { session.speakOn(link, msg.language); return; }
      if (!member || member.link !== link) return; // late mail from before a reconnect
      session.message(member, msg, time());
      if (msg.t === 'leave') { session = null; member = null; }
    } catch (e) { console.error('message failed', e); }
  });
});

// Drop dead connections, e.g. after a change of network
const heartbeat = setInterval(() => {
  for (const ws of wss.clients) {
    if (!alive.has(ws)) { ws.terminate(); continue; }
    alive.delete(ws);
    ws.ping();
    ws.send('{"t":"beat"}'); // pages do not see pings
  }
}, 10_000);

const clock = setInterval(() => {
  const now = time();
  for (const [code, session] of sessions) {
    try { session.tick(now); } catch (e) { console.error('a session failed', e); }
    if (session.dead) sessions.delete(code);
  }
}, 250);

const saving = setInterval(() => keeper.save(sessions), SAVE_MS);

function stop(): void {
  if (stopping) return;
  stopping = true;
  clearInterval(clock);
  clearInterval(saving);
  // Before anybody is disconnected: whoever is here now is expected back
  keeper.save(sessions, true);
  clearInterval(heartbeat);
  for (const ws of wss.clients) ws.close(1001);
  setTimeout(() => process.exit(0), 200);
}
process.on('SIGTERM', stop);
process.on('SIGINT', stop);

const ready = () => console.log(`Couchgames server ${__BUILD__} listening on ${SOCKET || `${HOST}:${PORT}`}`);
if (SOCKET) {
  rmSync(SOCKET, { force: true }); // left over from the last run
  http.listen(SOCKET, ready);
} else http.listen(PORT, HOST, ready);

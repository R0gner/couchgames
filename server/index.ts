/** The one process of the site: the lobby at /ws, the games in rounds at /ws?rounds, plus a health page. No database, no accounts. */
import { randomInt } from 'node:crypto';
import { rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { WebSocketServer, type WebSocket } from 'ws';
import { lobbyPart } from '../frame/server/lobby';
import { frames, games, rounds } from '../games/index';
import { elsewhere, list } from '../lobby/list';
import { roundsPart } from '../sdk/rounds/server';
import type { House, Link } from './part';

declare const __BUILD__: string;
/** The rules of every game as a fingerprint, see tools/rules.ts */
declare const __RULES__: Record<string, string>;

const PORT = Number(process.env.PORT) || 8090;
const HOST = process.env.HOST || '127.0.0.1';
/** Path of a Unix socket to use instead of a port. The server then needs no network at all. */
const SOCKET = process.env.SOCKET ?? '';
/** Comma separated list of allowed page origins. Empty allows all, meant for development. */
const ORIGINS = (process.env.ORIGINS ?? '').split(',').map((s) => s.trim()).filter(Boolean);
const SAVE_MS = 5000;
/** A whole party sits behind one address, and every device has two connections once games are in frames */
const MAX_PER_ADDRESS = 60;
const MAX_CONNECTIONS = 500;

const perAddress = new Map<string, number>();
const started = Date.now();
/** The browser tests let the time of the games pass faster */
const SPEED = Number(process.env.SPEED) || 1;
const house: House = {
  build: __BUILD__, rules: __RULES__, folder: process.env.SESSIONS ?? '', most: Number(process.env.MAX_SESSIONS) || 50,
  now: () => started + (Date.now() - started) * SPEED,
  random: () => randomInt(2 ** 32) / 2 ** 32,
};
const lobby = lobbyPart(games, [...frames, ...elsewhere], list.map((g) => g.description), house), engine = roundsPart(rounds, house), parts = [lobby, engine];
let stopping = false;

const http = createServer((req, res) => {
  if (req.url !== '/healthz') { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
  // The home server only starts a new version while playing is 0
  const playing = parts.reduce((n, p) => n + p.playing, 0);
  res.end(JSON.stringify({ ok: true, build: __BUILD__, playing, sessions: lobby.size, rooms: engine.size, connections: wss.clients.size, uptime: Math.round((Date.now() - started) / 1000) }));
});

const wss = new WebSocketServer({
  server: http, path: '/ws', maxPayload: 65_536, perMessageDeflate: false,
  verifyClient: ({ origin }: { origin: string }) => !ORIGINS.length || ORIGINS.includes(origin),
});

const alive = new WeakSet<WebSocket>();

wss.on('connection', (ws, req) => {
  // Caddy replaces this header with the real address, clients cannot fake it there
  const address = String(req.headers['x-forwarded-for'] ?? req.socket.remoteAddress).split(',')[0]!.trim();
  const open = (perAddress.get(address) ?? 0) + 1;
  perAddress.set(address, open);

  const link: Link = { send: (d) => { if (ws.readyState === ws.OPEN) ws.send(d); } };
  const line = (/\?rounds$/.test(req.url ?? '') ? engine : lobby).connect(link, () => ws.close());
  let budget = 60, quick = 200, refilled = Date.now();

  ws.on('close', () => {
    const n = (perAddress.get(address) ?? 1) - 1;
    if (n > 0) perAddress.set(address, n); else perAddress.delete(address);
    line.closed();
  });
  ws.on('error', () => ws.terminate());
  if (open > MAX_PER_ADDRESS || wss.clients.size > MAX_CONNECTIONS) { link.send(JSON.stringify({ t: 'error', code: 'busy', build: __BUILD__ })); ws.close(); return; }
  alive.add(ws);
  ws.on('pong', () => alive.add(ws));

  ws.on('message', (data, binary) => {
    const now = Date.now();
    budget = Math.min(60, budget + (now - refilled) * 0.02);
    quick = Math.min(200, quick + (now - refilled) * 0.15);
    refilled = now;
    // A phone that is a controller says something with every movement of a finger, at most 60 times per second and briefly
    const small = !binary && (data as Buffer).length < 120 && (data as Buffer).includes('"t":"pad"');
    if ((small ? --quick : --budget) < 0) { ws.close(1008, 'too many messages'); return; }
    if (binary || stopping) return;
    let message: unknown;
    try { message = JSON.parse((data as Buffer).toString()); } catch { return; }
    if (!message || typeof message !== 'object') return;
    try { line.message(message); } catch (e) { console.error('message failed', e); }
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

const clock = setInterval(() => parts.forEach((p) => p.tick()), 250);
const saving = setInterval(() => parts.forEach((p) => p.save(false)), SAVE_MS);

function stop(): void {
  if (stopping) return;
  stopping = true;
  clearInterval(clock);
  clearInterval(saving);
  // Before anybody is disconnected: whoever is here now is expected back
  parts.forEach((p) => p.save(true));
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

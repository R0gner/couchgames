// Builds everything for the browser tests and serves it with the same Content Security Policy as the real address.
import { spawn } from 'node:child_process';
import { copyFile, cp, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { createServer, request } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';
import { gzipSync } from 'node:zlib';
import { PretendedGoogle } from '../../accounts/server/pretend.ts';

const ROOT = join(import.meta.dirname, '../..'), OUT = process.env.COUCH_OUT ?? join(ROOT, 'dist-test');
const web = Number(process.env.COUCH_PORT) || 5210, game = web + 1;
const children = [];
const end = () => { children.forEach((c) => c.kill()); process.exit(0); };
process.on('SIGTERM', end);
process.on('SIGINT', end);
const run = (args, env) => {
  const child = spawn(process.execPath, args, { cwd: ROOT, env: { ...process.env, COUCH_BUILD: 'e2e', ...env }, stdio: ['ignore', 'ignore', 'inherit'] });
  children.push(child);
  return child;
};
const vite = (env, ...args) => new Promise((done, failed) => {
  run([join(ROOT, 'node_modules/vite/bin/vite.js'), 'build', ...args, '--emptyOutDir', '--logLevel', 'error'], env).on('exit', (code) => (code ? failed(new Error('build failed')) : done()));
});
/** Two builds from the same source are two versions. They lie next to each other, one of them is online. */
async function build() {
  const env = { COUCH_BUILD: version, COUCH_OTHERS: /others/.test(version) ? await foreign() : process.env.COUCH_OTHERS ?? NONE };
  await vite(env, '--outDir', join(OUT, `web-${version}`));
  await vite(env, '--ssr', 'server/index.ts', '--outDir', join(OUT, `server-${version}`));
}
/**
 * A game from another address, as somebody else writes it: the template of the SDK. It is on a port of its own and in the list of
 * a version whose name has "others" in it. Gives the folder with what `couchgames-lobby --check --into` writes.
 */
async function foreign() {
  const list = await others(), dir = join(OUT, 'foreign');
  await vite({}, join(ROOT, 'template'), '--config', join(ROOT, 'tests/e2e/foreign.config.ts'), '--outDir', dir);
  const server = createServer(async (req, res) => {
    const path = normalize(new URL(req.url, 'http://x').pathname), file = path.endsWith('/') ? `${path}index.html` : path;
    try {
      const data = await readFile(join(dir, file));
      res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'content-security-policy': `frame-ancestors 'self' http://127.0.0.1:${web}` }).end(data);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise((done) => { server.listen(0, '127.0.0.1', done); });
  elsewhere = `http://127.0.0.1:${server.address().port}`;
  const description = JSON.parse(await readFile(join(dir, 'couchgame.json'), 'utf8'));
  // Like Morituri: at one screen, or everybody on their own device. Not as many at one, so that a sixth phone is one too many.
  if (/own/.test(version)) description.modes.own = { inputs: ['controller', 'keyboard', 'touch'], perDevice: 5 };
  // Like Rotbox: a second stick, and three buttons in a row above it
  if (/look/.test(version)) {
    const key = (button, en, de) => ({ button, name: { en, de } });
    description.pad = { look: { en: 'Aim and shoot', de: 'Zielen und schießen' }, rows: [[key(2, 'Weapon 2', 'Waffe 2'), key(4, 'Utility', 'Hilfe'), key(3, 'Special', 'Spezial')], [key(7, 'Weapon 1', 'Waffe 1'), key(11, 'Reload', 'Nachladen'), key(6, 'Lock', 'Merken')]] };
  }
  await writeFile(join(list, `${description.id}.json`), JSON.stringify({ address: `${elsewhere}/`, description }));
  await copyFile(join(dir, description.icon), join(list, `${description.id}${extname(description.icon)}`));
  return list;
}
const SESSIONS = await mkdtemp(join(tmpdir(), 'couch-e2e-'));
/** Where the game from somewhere else is, once there is one */
let elsewhere = '';
/**
 * Of the real games from other addresses only Rotbox is in the tests, so that a new one changes none of them. It is the one for controllers
 * and nothing else. It is chosen there, but never begun: nobody asks its address.
 */
async function others() {
  const list = await mkdtemp(join(tmpdir(), 'couch-others-'));
  for (const file of ['rotbox.json', 'rotbox.svg']) await cp(join(ROOT, 'lobby/others', file), join(list, file));
  return list;
}
const NONE = await others();
/** This name also switches some things on for the tests */
let version = 'e2e', online = version, server = null;
const start = () => {
  const child = run([join(OUT, `server-${version}/server.mjs`)], { PORT: String(game), SPEED: process.env.SPEED ?? '6', SESSIONS });
  child.on('exit', (code) => { if (child !== server) return; console.error(`the server has ended (${code})`); process.exit(1); });
  server = child;
};
const wait = (ms) => new Promise((done) => { setTimeout(done, ms); });
const healthy = () => new Promise((done) => {
  request({ port: game, host: '127.0.0.1', path: '/healthz' }, (res) => { res.resume(); done(res.statusCode === 200); }).on('error', () => done(false)).end();
});
/**
 * What happens at home when something is published. version: another one, whose pages are there a moment later than its server.
 * rules: the games have other rules than before.
 */
async function restart(how) {
  const next = how.get('version') ?? version;
  if (next !== version) {
    version = next;
    if (version !== 'e2e') await build();
  }
  const old = server, gone = new Promise((done) => { old.on('exit', done); });
  server = null;
  old.kill('SIGTERM');
  await gone;
  if (how.has('rules')) {
    for (const name of ['sessions.json', 'rooms.json']) {
      const file = join(SESSIONS, name), saved = JSON.parse(await readFile(file, 'utf8'));
      for (const id of Object.keys(saved.rules)) saved.rules[id] = 'different';
      await writeFile(file, JSON.stringify(saved));
    }
  }
  await wait(1500);
  start();
  while (!await healthy()) await wait(100);
  await wait(2000);
  online = version;
}
/**
 * The process of the accounts, as at the real address: the same file, a socket and a folder of its own. Usually without Google's id, so
 * nothing about signing in is shown. `POST /accounts?google` switches it on, with a pretended Google that is another site for the browser.
 */
const ACCOUNTS = await mkdtemp(join(tmpdir(), 'couch-accounts-')), accountSocket = join(ACCOUNTS, 'accounts.sock'), google = new PretendedGoogle();
await writeFile(join(ACCOUNTS, 'certs.json'), google.certs);
const askPage = createServer((req, res) => {
  if (req.url === '/favicon.ico') { res.writeHead(204).end(); return; }
  const asked = new URL(req.url, 'http://x').searchParams, to = asked.get('redirect_uri'), state = asked.get('state');
  if (asked.get('client_id') !== PretendedGoogle.client || asked.get('response_type') !== 'id_token' || asked.get('scope') !== 'openid' || to !== `http://127.0.0.1:${web}/signin.html`) { res.writeHead(400).end('wrong request'); return; }
  const way = (name, answer) => `<p><a href="${to}#${new URLSearchParams({ ...answer, state })}">${name}</a></p>`, token = (more) => ({ id_token: google.token(google.claims(asked.get('nonce'), Date.now(), more)) });
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }).end(`<!doctype html><title>Pretended Google</title><h1>Pretended Google</h1>${[
    way('Ada', token({ sub: '1001' })), way('Ben', token({ sub: '1002' })), way('Cleo', token({ sub: '1003' })), way('Dora', token({ sub: '1004' })), way('Emil', token({ sub: '1005' })), way('Finn', token({ sub: '1006' })), way('Gina', token({ sub: '1007' })), way('Hanna', token({ sub: '1008' })), way('Wrong', token({ aud: 'another site' })), way('Cancel', { error: 'access_denied' }),
  ].join('')}`);
});
await new Promise((done) => { askPage.listen(0, '127.0.0.1', done); });
let accounts = null;
async function serveAccounts(on) {
  const old = accounts, gone = old && new Promise((done) => { old.on('exit', done); });
  accounts = null;
  old?.kill('SIGTERM');
  await gone;
  const child = run([join(OUT, `server-${version}/server.mjs`)], {
    ACCOUNTS: join(ACCOUNTS, 'all'), SOCKET: accountSocket, ORIGINS: `http://127.0.0.1:${web}`, GOOGLE_KEYS: join(ACCOUNTS, 'certs.json'), CONTACT: 'Erika Mustermann | Musterstraße 1, 12345 Musterstadt | kontakt@example.org',
    GOOGLE_PAGE: `http://localhost:${askPage.address().port}/`, GOOGLE_CLIENT: on ? PretendedGoogle.client : '',
  });
  child.on('exit', (code) => { if (child === accounts) { console.error(`the server of the accounts has ended (${code})`); process.exit(1); } });
  accounts = child;
  while (!await new Promise((done) => { request({ socketPath: accountSocket, path: '/healthz' }, (res) => { res.resume(); done(res.statusCode === 200); }).on('error', () => done(false)).end(); })) await wait(50);
}
await build();
start();
await serveAccounts(false);

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.json': 'application/json' };
const CSP = "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' ws:; frame-src 'self' https://*.maxkroner.de; worker-src 'self' blob:; manifest-src 'self'; form-action 'none'; base-uri 'none'; frame-ancestors 'self'";
const pages = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x'), path = normalize(url.pathname), file = path.endsWith('/') ? `${path}index.html` : path;
  if (req.method === 'POST' && path === '/restart') { await restart(url.searchParams); res.end(); return; }
  if (req.method === 'POST' && path === '/accounts') { await serveAccounts(url.searchParams.has('google')); res.end(); return; }
  if (path.startsWith('/account/')) {
    // As the real web server does. A socket has no address, and then everybody is one household, which may only sign in so often.
    const headers = { ...req.headers, 'x-forwarded-for': req.socket.remoteAddress };
    const to = request({ socketPath: accountSocket, path: req.url, method: req.method, headers }, (answer) => { res.writeHead(answer.statusCode, answer.headers); answer.pipe(res); });
    to.on('error', () => { if (!res.headersSent) res.writeHead(502); res.end(); });
    req.pipe(to);
    return;
  }
  // The engine is tested without the real lobby around it
  if (path === '/lobby') { res.writeHead(200, { 'content-type': TYPES['.html'] }).end(await readFile(join(import.meta.dirname, 'lobby.html'))); return; }
  try {
    const data = await readFile(join(OUT, `web-${online}`, file)), type = TYPES[extname(file)] ?? 'application/octet-stream';
    // Kept and packed like at the real address, otherwise it says nothing about how quick something is
    const packed = /text|json|svg/.test(type) && /gzip/.test(req.headers['accept-encoding'] ?? '');
    res.writeHead(200, {
      'content-type': type, 'content-security-policy': CSP.replace('https://*.maxkroner.de', `$& ${elsewhere}`), 'cache-control': path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache', ...(packed ? { 'content-encoding': 'gzip' } : {}),
    }).end(packed ? gzipSync(data) : data);
  } catch { res.writeHead(404).end(); }
});
pages.on('upgrade', (req, socket, head) => {
  const to = request({ port: game, host: '127.0.0.1', path: req.url, headers: req.headers });
  to.on('upgrade', (answer, server) => {
    socket.write(`HTTP/1.1 101 Switching Protocols\r\n${Object.entries(answer.headers).map(([k, v]) => `${k}: ${v}`).join('\r\n')}\r\n\r\n`);
    if (head.length) server.write(head);
    server.pipe(socket).pipe(server);
    server.on('error', () => socket.destroy());
    socket.on('error', () => server.destroy());
  });
  to.on('error', () => socket.destroy());
  to.end();
});
pages.listen(web, '127.0.0.1', () => console.log('READY'));

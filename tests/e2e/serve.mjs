// Builds everything for the browser tests and serves it with the same Content Security Policy as the real address.
import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { createServer, request } from 'node:http';
import { extname, join, normalize } from 'node:path';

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
const build = (...args) => new Promise((done, failed) => {
  run([join(ROOT, 'node_modules/vite/bin/vite.js'), 'build', ...args, '--emptyOutDir', '--logLevel', 'error']).on('exit', (code) => (code ? failed(new Error('build failed')) : done()));
});
await build('--outDir', join(OUT, 'web'));
await build('--ssr', 'frame/server/index.ts', '--outDir', join(OUT, 'server'));
run([join(OUT, 'server/server.mjs')], { PORT: String(game), SPEED: process.env.SPEED ?? '6' }).on('exit', (code) => { console.error(`the server has ended (${code})`); process.exit(1); });

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.json': 'application/json' };
const CSP = "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' ws:; worker-src 'self' blob:; manifest-src 'self'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'";
const pages = createServer(async (req, res) => {
  const path = normalize(new URL(req.url, 'http://x').pathname), file = path === '/' ? '/index.html' : path;
  try {
    const data = await readFile(join(OUT, 'web', file));
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'content-security-policy': CSP }).end(data);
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

/** The process itself, as it is started at the real address: with a socket, and for a moment twice while it is restarted */
import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { request } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, expect, test, vi } from 'vitest';
import { build } from 'vite';

const root = mkdtempSync(join(tmpdir(), 'accounts-')), socket = join(root, 'a.sock'), running: ChildProcess[] = [];
beforeAll(async () => {
  await build({ configFile: false, logLevel: 'error', define: { __BUILD__: '"test"' }, build: { ssr: 'accounts/server/main.ts', outDir: join(root, 'built'), rollupOptions: { output: { entryFileNames: 'main.mjs' } } } });
});
afterAll(() => { running.forEach((p) => p.kill('SIGKILL')); rmSync(root, { recursive: true }); });

async function start(): Promise<ChildProcess> {
  const one = spawn(process.execPath, [join(root, 'built/main.mjs')], { env: { ...process.env, ACCOUNTS: join(root, 'all'), SOCKET: socket }, stdio: ['ignore', 'pipe', 'inherit'] });
  running.push(one);
  await new Promise((ready) => { one.stdout!.once('data', ready); });
  return one;
}
const healthy = (): Promise<boolean> => new Promise((done) => { request({ socketPath: socket, path: '/healthz' }, (res) => { res.resume(); done(res.statusCode === 200); }).on('error', () => done(false)).end(); });

test('the one that stops leaves the socket of the next one alone', async () => {
  const old = await start(), next = await start(), gone = new Promise((done) => { old.on('exit', done); });
  old.kill('SIGTERM');
  expect(await gone).toBe(0);
  expect(existsSync(socket)).toBe(true);
  await vi.waitFor(async () => expect(await healthy()).toBe(true));
  expect(next.exitCode).toBeNull();
});

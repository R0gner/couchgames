/** A server as a single file, with nothing next to it, that hangs in different ways */
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { build } from 'vite';

const SERVER = `
import { serve } from '${join(import.meta.dirname, 'server.ts').replaceAll('\\', '/')}';
import * as inspector from 'node:inspector';
const [, , how] = process.argv, block = (ms) => { for (const end = Date.now() + ms; Date.now() < end;); };
const serving = serve({ make: () => { throw new Error('no game'); }, step: 50, places: 8 }, { build: 'x', watchdog: how !== 'off' });
const hows = {
  hangs: () => setTimeout(() => { for (;;); }, 1000),
  off: () => setTimeout(() => { block(8000); process.exit(0); }, 1000),
  starts: () => { block(8000); setTimeout(() => process.exit(0), 500); },
  debugged: () => setTimeout(() => { inspector.open(0); setTimeout(() => { block(8000); process.exit(0); }, 100); }, 1000),
  busy: () => { let n = 0; const go = () => { block(3000); if (++n > 3) process.exit(0); else setTimeout(go, 20); }; setTimeout(go, 1000); },
  stops: () => setTimeout(() => serving.stop(), 1000),
};
hows[how]();
`;
let folder = '';
beforeAll(async () => {
  folder = mkdtempSync(join(tmpdir(), 'couchgames-watchdog-'));
  const entry = join(folder, 'entry.js');
  writeFileSync(entry, SERVER);
  await build({ configFile: false, root: folder, logLevel: 'error', build: { ssr: entry, outDir: join(folder, 'out'), rolldownOptions: { output: { entryFileNames: 'server.mjs' } } }, ssr: { noExternal: true } });
}, 60_000);
afterAll(() => rmSync(folder, { recursive: true, force: true }));

function run(how: string): Promise<{ signal: string | null; code: number | null; said: string; ms: number }> {
  const from = Date.now(), child = spawn(process.execPath, [join(folder, 'out/server.mjs'), how], { cwd: folder, stdio: ['ignore', 'ignore', 'pipe'] });
  let said = '';
  child.stderr.on('data', (data) => { said += String(data); });
  const enough = setTimeout(() => child.kill('SIGTERM'), 40_000);
  return new Promise((done) => { child.on('close', (code, signal) => { clearTimeout(enough); done({ signal, code, said, ms: Date.now() - from }); }); });
}

test.concurrent('a server that hangs is ended after about five seconds, and says so', async () => {
  const { signal, said, ms } = await run('hangs');
  expect([signal, said.trim()]).toEqual(['SIGKILL', 'couchgames-sdk/net/server: the main loop has not turned for 5 seconds, the process is ended']);
  expect(ms).toBeGreaterThan(5000);
}, 60_000);
// starts: busy for long before the loop has begun. debugged: somebody stops it on purpose. busy: slow, but it goes on. stops: nothing holds the process.
test.concurrent.each(['off', 'starts', 'debugged', 'busy', 'stops'])('but not if it %s', async (how) => {
  const { signal, code, said } = await run(how);
  expect([signal, code, said.includes('main loop')]).toEqual([null, 0, false]);
}, 60_000);

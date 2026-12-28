/** If the server hangs in a loop nothing in it can help any more, not even its health page. A second thread notices, and ends the process. */
import * as inspector from 'node:inspector';
import { Worker } from 'node:worker_threads';

/** It begins only after the loop has turned so often, so nothing happens while a process starts */
const STARTED = 50, CHECKS = 10;

/**
 * As text, because a server is often a single file with nothing next to it. It counts its own looks and no time: a machine that was
 * asleep has not looked either.
 */
const THREAD = `
const { workerData: { shared, ms, checks, started } } = require('node:worker_threads'), { writeSync } = require('node:fs');
const all = new Int32Array(shared);
let last = 0, same = 0;
setInterval(() => {
  const turns = Atomics.load(all, 0);
  same = turns !== last || Atomics.load(all, 1) || Atomics.load(all, 2) < started ? 0 : same + 1;
  last = turns;
  if (same < checks) return;
  try { writeSync(2, 'couchgames-sdk/net/server: the main loop has not turned for ' + ms / 1000 + ' seconds, the process is ended\\n'); } catch {}
  process.kill(process.pid, 'SIGKILL');
}, ms / checks);
`;

export interface Watchdog { /** In every turn of the loop */ alive(): void; stop(): void }

export function watchdog(ms: number): Watchdog {
  const shared = new SharedArrayBuffer(12), all = new Int32Array(shared);
  const worker = new Worker(THREAD, { eval: true, workerData: { shared, ms, checks: CHECKS, started: STARTED }, execArgv: [], stdin: false });
  worker.on('error', (e) => console.error('the watchdog has ended', e));
  worker.unref();
  let turns = 0;
  return {
    alive() {
      Atomics.add(all, 0, 1);
      if (turns < STARTED) Atomics.store(all, 2, ++turns);
      // Whoever debugs stops the loop on purpose
      Atomics.store(all, 1, inspector.url() ? 1 : 0);
    },
    stop() { void worker.terminate(); },
  };
}

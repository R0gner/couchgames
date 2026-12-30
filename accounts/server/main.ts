/** The process of the accounts: docs/accounts.md. Everything it needs to know comes from its environment. */
import { rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { accounts } from './accounts';

declare const __BUILD__: string;
const env = (name: string): string => (process.env[name] ?? '').trim();
const SOCKET = env('SOCKET'), PORT = Number(env('PORT')) || 8092, HOST = env('HOST') || '127.0.0.1';
const { listener, tidy, store, offer } = accounts({
  folder: env('ACCOUNTS'), build: __BUILD__, client: env('GOOGLE_CLIENT'), keys: env('GOOGLE_KEYS'), contact: env('CONTACT').replace(/\s*\|\s*/g, '\n'),
  origins: env('ORIGINS').split(',').map((s) => s.trim()).filter(Boolean), google: env('GOOGLE_PAGE') || undefined,
});

const http = createServer({ requestTimeout: 30_000, headersTimeout: 10_000 }, listener);
http.maxConnections = 200;

const tidies = (): void => { tidy().catch(() => console.error('Tidying the accounts has failed')); };
tidies();
const daily = setInterval(tidies, 6 * 3600_000);

function stop(): void {
  clearInterval(daily);
  // Every answer is written down before it is sent, so there is nothing else to do. Not close(): that deletes the socket, which may already be that of the next process.
  setTimeout(() => process.exit(0), 200);
}
process.on('SIGTERM', stop);
process.on('SIGINT', stop);

const ready = (): void => console.log(`Couchgames accounts ${__BUILD__} listening on ${SOCKET || `${HOST}:${PORT}`}: ${store.size} accounts, signing in is ${offer ? 'possible' : 'off'}`);
if (SOCKET) {
  rmSync(SOCKET, { force: true }); // left over from the last run
  http.listen(SOCKET, ready);
} else http.listen(PORT, HOST, ready);

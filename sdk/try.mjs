// Tries the packed SDK the way somebody else would use it, outside of this repository: node sdk/try.mjs [--quick] [--keep], after node sdk/build.mjs --pack
// First an empty project (types, Vite, Node), then the template with its tests in the test lobby. --quick leaves out the browser.
import { execFileSync, spawn } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const sdk = import.meta.dirname, { version } = JSON.parse(readFileSync(join(sdk, 'package.json'), 'utf8')), packed = join(sdk, `couchgames-sdk-${version}.tgz`);
const root = mkdtempSync(join(tmpdir(), 'couchgames-sdk-')), empty = join(root, 'empty'), game = join(root, 'game');
const run = (at, command, ...args) => execFileSync(command, args, { cwd: at, stdio: 'inherit' });

function emptyProject() {
  const write = (name, text) => writeFileSync(join(empty, name), text), versions = JSON.parse(readFileSync(join(sdk, '../package.json'), 'utf8')).devDependencies;
  mkdirSync(empty);
  write('package.json', JSON.stringify({ name: 'try', private: true, type: 'module' }));
  // Strict in the way Node wants it, and without looking away from the types of the package
  write('tsconfig.json', JSON.stringify({ compilerOptions: { target: 'ES2022', module: 'NodeNext', lib: ['ES2022', 'DOM'], types: ['node'], strict: true, noEmit: true }, include: ['*.ts'] }));
  write('index.html', '<!doctype html><title>Try</title><script type="module" src="/game.ts"></script>');
  write('game.ts', `import { connect, pads, pick, type Lobby, type Result } from 'couchgames-sdk';
import { open, type Rules } from 'couchgames-sdk/net';
import type { Thing } from 'couchgames-sdk/check';
const lobby: Lobby | null = await connect();
const result: Result = { match: 'm', together: false, rounds: 0, points: {}, winners: [] };
if (lobby) { const p = pads(lobby); lobby.on('group', ({ seats }) => console.log(seats.map((s) => p.of(s.person)?.axes))); lobby.ready(); lobby.result(result); }
const thing: Thing = { id: 'a', kind: 'ball', at: [0, 0], size: 1 };
const rules: Rules = { step: 50, places: 2, make: (out) => ({ join: () => true, here: (p) => out.send(p, 'hi'), away() {}, leave() {}, message() {}, tick() {}, save: () => new Uint8Array(1), load() {}, quiet: true, playing: false }) };
if (!lobby) open({ url: 'ws://localhost:1', build: 'x', into: { create: true }, rules }, { message: (data) => console.log(data, thing) }).leave();
document.title = pick({ en: 'Try', de: 'Versuch' }, lobby?.start.language ?? 'en');
`);
  write('server.mjs', `import { checkDescription } from 'couchgames-sdk';
import { InputQueue, newInputs, NONE_KNOWN } from 'couchgames-sdk/net';
import { serve } from 'couchgames-sdk/net/server';
import { check } from 'couchgames-sdk/check';
import adapter from './adapter.mjs';
if ((await check(adapter)).findings.length) throw new Error('something is wrong with a thing that stands still?');
if (!InputQueue || newInputs('x', NONE_KNOWN) !== null) throw new Error('the page part cannot be loaded in Node');
const serving = serve({ step: 50, places: 2, make: () => { throw new Error('nobody is here'); } }, { build: 'x' });
if (serving.health().rooms !== 0) throw new Error('there is a room without anybody');
serving.stop();
if (!checkDescription({}).problems.length) throw new Error('nothing is wrong with an empty description?');
`);
  write('adapter.mjs', `const still = { step() {}, state: () => ({}), picture: () => ({ things: [{ id: 'a', kind: 'ball', at: [0, 0], size: 1 }] }) };
export default { name: 'try', step: 50, kinds: { ball: {} }, plays: { one: { game: 'try', version: '1', seed: 1, steps: 9, inputs: [] } }, begin: () => still };
`);
  run(empty, 'npm', 'install', '--no-audit', '--no-fund', packed);
  const own = Object.keys(JSON.parse(readFileSync(join(empty, 'package-lock.json'), 'utf8')).packages);
  if (own.length !== 2) throw new Error(`the SDK brings other packages: ${own.join(', ')}`);
  run(empty, 'npm', 'install', '--no-audit', '--no-fund', '-D', ...['typescript', 'vite', '@types/node'].map((p) => `${p}@${versions[p]}`));
  run(empty, 'npx', 'tsc');
  run(empty, 'npx', 'vite', 'build');
  run(empty, 'node', 'server.mjs');
  run(empty, 'npx', 'couchgames-check', 'adapter.mjs');
}

/** One command starts the game and the lobby, and ends both */
async function command() {
  const child = spawn('npm', ['run', 'lobby'], { cwd: game, stdio: ['ignore', 'pipe', 'inherit'], detached: true });
  let said = '';
  child.stdout.on('data', (d) => { said += d; });
  const until = async (what, ok) => { for (let i = 0; i < 100; i++) { if (await ok()) return; if (child.exitCode) break; await new Promise((r) => { setTimeout(r, 200); }); } throw new Error(`${what}\n${said}`); };
  const answers = (url) => fetch(url).then((r) => r.ok, () => false);
  await until('the test lobby does not start', () => /Test lobby: (\S+)/.test(said));
  const url = /Test lobby: (\S+)/.exec(said)[1];
  if (!(await answers(url)) || !(await answers('http://localhost:5187/'))) throw new Error('the test lobby or the game does not answer');
  // Like Ctrl+C in a terminal
  process.kill(-child.pid, 'SIGINT');
  await until('the game still runs after its lobby has ended', async () => !(await answers('http://localhost:5187/')));
}

/** What gets a game into the list of the lobby. The server of Vite forbids nothing, so the template may be in it. */
async function check() {
  const child = spawn('npm', ['run', 'dev'], { cwd: game, stdio: 'ignore', detached: true });
  try {
    for (let i = 0; i < 100 && !(await fetch('http://localhost:5187/').then(() => true, () => false)); i++) await new Promise((r) => { setTimeout(r, 100); });
    run(game, 'npx', 'couchgames-lobby', '--check', 'http://localhost:5187/', '--into', 'list');
    const { address, description } = JSON.parse(readFileSync(join(game, 'list/mygame.json'), 'utf8'));
    if (address !== 'http://localhost:5187/' || description.players.max !== 8 || !readFileSync(join(game, 'list/mygame.svg'), 'utf8').startsWith('<svg')) throw new Error('--check has written something else');
  } finally { process.kill(-child.pid, 'SIGINT'); }
}

try {
  emptyProject();
  cpSync(join(sdk, '../template'), game, { recursive: true, filter: (f) => !/node_modules|dist|test-results/.test(f.slice(sdk.length)) });
  const file = join(game, 'package.json'), own = JSON.parse(readFileSync(file, 'utf8'));
  own.dependencies['couchgames-sdk'] = `file:${packed}`;
  writeFileSync(file, JSON.stringify(own));
  run(game, 'npm', 'install', '--no-audit', '--no-fund');
  run(game, 'npm', 'run', 'build');
  run(game, 'npm', 'test');
  await command();
  await check();
  if (!process.argv.includes('--quick')) {
    run(game, 'npm', 'run', 'test:lobby', '--', '--reporter=list');
    // The template is only for one screen, the test lobby can do more
    const about = join(game, 'public/couchgame.json'), description = JSON.parse(readFileSync(about, 'utf8'));
    description.modes.own = { inputs: ['controller', 'keyboard', 'touch'], perDevice: 2 };
    writeFileSync(about, JSON.stringify(description));
    cpSync(join(sdk, 'lobby/more.spec.mjs'), join(game, 'tests/more.spec.ts'));
    run(game, 'npm', 'run', 'test:lobby', '--', '--reporter=list', 'more');
  }
  console.log(`couchgames-sdk ${version} works in a project of its own`);
} finally { if (!process.argv.includes('--keep')) rmSync(root, { recursive: true, force: true }); else console.log(root); }

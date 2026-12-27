// Installs the packed SDK in an empty project outside of this repository, and checks it there: types, Vite and Node.
// node sdk/try.mjs, after node sdk/build.mjs --pack
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const sdk = import.meta.dirname, { version } = JSON.parse(readFileSync(join(sdk, 'package.json'), 'utf8'));
const root = JSON.parse(readFileSync(join(sdk, '../package.json'), 'utf8')).devDependencies;
const at = mkdtempSync(join(tmpdir(), 'couchgames-sdk-')), run = (command, ...args) => execFileSync(command, args, { cwd: at, stdio: 'inherit' });
const write = (name, text) => writeFileSync(join(at, name), text);

try {
  write('package.json', JSON.stringify({ name: 'try', private: true, type: 'module' }));
  // Strict in the way Node wants it, and without looking away from the types of the package
  write('tsconfig.json', JSON.stringify({ compilerOptions: { target: 'ES2022', module: 'NodeNext', lib: ['ES2022', 'DOM'], types: ['node'], strict: true, noEmit: true }, include: ['*.ts'] }));
  write('index.html', '<!doctype html><title>Try</title><script type="module" src="/game.ts"></script>');
  write('game.ts', `import { connect, pads, pick, type Lobby, type Result } from 'couchgames-sdk';
const lobby: Lobby | null = await connect();
const result: Result = { match: 'm', together: false, rounds: 0, points: {}, winners: [] };
if (lobby) { const p = pads(lobby); lobby.on('group', ({ seats }) => console.log(seats.map((s) => p.of(s.person)?.axes))); lobby.ready(); lobby.result(result); }
document.title = pick({ en: 'Try', de: 'Versuch' }, lobby?.start.language ?? 'en');
`);
  write('server.mjs', `import { checkDescription } from 'couchgames-sdk';
if (!checkDescription({}).problems.length) throw new Error('nothing is wrong with an empty description?');
`);
  run('npm', 'install', '--no-audit', '--no-fund', join(sdk, `couchgames-sdk-${version}.tgz`));
  const own = JSON.parse(readFileSync(join(at, 'package-lock.json'), 'utf8')).packages;
  if (Object.keys(own).length !== 2) throw new Error(`the SDK brings other packages: ${Object.keys(own).join(', ')}`);
  run('npm', 'install', '--no-audit', '--no-fund', '-D', ...['typescript', 'vite', '@types/node'].map((p) => `${p}@${root[p]}`));
  run('npx', 'tsc');
  run('npx', 'vite', 'build');
  run('node', 'server.mjs');
  console.log(`couchgames-sdk ${version} works in a project of its own`);
} finally { rmSync(at, { recursive: true, force: true }); }

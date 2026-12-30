/** The command: what it says and with which exit code, on a small game in a repository of its own */
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, expect, test } from 'vitest';

const root = mkdtempSync(join(tmpdir(), 'couchgames-check-')), built = join(root, 'node_modules/couchgames-sdk');
const game = (speed: number, jump = 0): string => `export default { name: 'toy', step: 20, kinds: { ball: {} }, plays: { one: { game: 'toy', version: '1', seed: 1, steps: 100, inputs: [] } },
  begin() { const world = { balls: [{ x: 0 }] }; let time = 0; const step = () => { world.balls[0].x += ${speed}; };
    return { step, state: () => world, picture(s) { time += s; return { things: [{ id: 'ball 1', kind: 'ball', at: [time + (time > 1 ? ${jump} : 0), 0], size: 1 }] }; } }; } };`;
const run = (...args: string[]) => { const { status, stdout, stderr } = spawnSync(process.execPath, [join(built, 'check/cli.js'), 'out.mjs', '--build', 'cp game.mjs out.mjs', ...args], { cwd: root, encoding: 'utf8' }); return { status, out: stdout, wrong: stderr }; };
const git = (...args: string[]) => execFileSync('git', ['-c', 'user.name=x', '-c', 'user.email=x@example.org', ...args], { cwd: root, stdio: 'pipe' });

beforeAll(() => {
  const sdk = join(import.meta.dirname, '..');
  execFileSync(process.execPath, [join(sdk, '../node_modules/typescript/bin/tsc'), '-p', join(sdk, 'tsconfig.json'), '--outDir', built], { stdio: 'inherit' });
  // What sdk/build.mjs does as well: Node wants the ending
  writeFileSync(join(root, 'ending.mjs'), `import { readdirSync, readFileSync, writeFileSync } from 'node:fs'; for (const d of ['check', 'net']) for (const f of readdirSync('node_modules/couchgames-sdk/' + d)) if (f.endsWith('.js')) { const p = 'node_modules/couchgames-sdk/' + d + '/' + f; writeFileSync(p, readFileSync(p, 'utf8').replace(/(from '\\.[^']+?)'/g, "$1.js'")); }`);
  execFileSync(process.execPath, ['ending.mjs'], { cwd: root });
  writeFileSync(join(root, 'package.json'), '{ "type": "module" }');
  writeFileSync(join(root, 'game.mjs'), game(1));
  git('init', '-q');
  git('add', 'game.mjs', 'package.json');
  git('commit', '-qm', 'one');
}, 60_000);
afterAll(() => rmSync(root, { recursive: true, force: true }));

test('0: nothing is wrong, and nothing is different', () => {
  expect(run()).toMatchObject({ status: 0, out: expect.stringMatching(/^toy: nothing found in \d+ things/) });
  expect(run('--chances', '3', '--chance', '9').out).toMatch(/, with chance 9, 1, 2, 3\. /);
  expect(run('--against', 'HEAD')).toMatchObject({ status: 0, out: '"one": the same in HEAD and here, all 100 steps\n' });
});
test('1: something was found, or is different', () => {
  writeFileSync(join(root, 'game.mjs'), game(1.5, 4));
  const found = run('--rate', '75');
  expect(found.status).toBe(1);
  expect(found.out).toMatch(/^jump: ball 1 jumps in place by 3\.97, 0\.5 is fine\. "one", step (49|50) .*\n {2}Next: .*\n {2}To see it in numbers: --play "one" --rate 75 --thing "ball 1" --at \d+\n/);
  expect(JSON.parse(run('--json').out)).toMatchObject({ findings: [{ rule: 'jump', thing: 'ball 1', rates: [60, 75, 144, 165] }] });
  expect(run('--play', 'one', '--rate', '75', '--thing', 'ball 1', '--at', '50').out).toMatch(/went 4\.0/);
  expect(run('--against', 'HEAD')).toMatchObject({ status: 1, out: expect.stringMatching(/first difference is after step 1\. HEAD -> here\n {2}balls\[0\]\.x: 1 -> 1\.5\n/) });
  // Nothing of the other version stays
  expect(existsSync(join(root, 'node_modules/.cache')) ? readdirSync(join(root, 'node_modules/.cache')) : []).toEqual([]);
});
test('2: the check itself is broken', () => {
  for (const [args, why] of [[['--play', 'two'], /no play "two"/], [['--against', 'nowhere'], /git has no such version/], [['--build', 'false'], /"false" has failed/], [['--rate', 'x'], /--rate/], [['--chance', 'x'], /--chance/], [['--chances', '-1'], /--chances/], [['--what'], /--what/]] as const) expect(run(...args)).toMatchObject({ status: 2, out: '', wrong: expect.stringMatching(why) });
  writeFileSync(join(root, 'game.mjs'), 'export default 1;');
  expect(run()).toMatchObject({ status: 2, wrong: expect.stringMatching(/no adapter as its default export/) });
});

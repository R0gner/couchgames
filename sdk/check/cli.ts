#!/usr/bin/env node
/** couchgames-check: the check from the command line. 0: nothing found, 1: something found, 2: the check itself is broken. */
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { delimiter, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { Broken, check, compare, read, textOf, textOfDifference, trace, type Difference, type Subject } from './index';

const HELP = `Finds what looks wrong in a game without drawing it, and where two versions of it go apart.

  couchgames-check <adapter.js> [options]

  couchgames-check dist-check/adapter.js --build "node tools/check.mjs"
  couchgames-check dist-check/adapter.js --build "node tools/check.mjs" --against origin/main

  --build <command>      makes the adapter first, in the folder of the game
  --play <name>          only this one, may be given several times
  --rate <number>        only so many pictures per second, may be given several times
  --chance <number>      another row of numbers for Math.random(), which is 1 otherwise. May be given several times.
  --chances <number>     tries the rows from 1 to this one, for limits that have to hold for all of them
  --recording <file>     plays this recording instead of those of the adapter
  --thing <id> --at <step>   shows this thing around this step, picture by picture. Needs one --play and one --rate.
  --against <version>    compares the rules instead of looking at the picture: a branch or commit, or a folder with another checkout.
                         --build makes the adapter there as well.
  --with <path>          this file or folder is taken from here also in the other version, for one that has no adapter yet
  --json                 data instead of text

  Exit code 0: nothing found, 1: something found, 2: the check itself is broken.
`;

const root = process.cwd();

/** What the command says goes to the errors: the output is only the answer */
function build(command: string | undefined, at: string): void {
  if (!command) return;
  const { status, error } = spawnSync(command, { cwd: at, stdio: ['ignore', 2, 2], shell: true, env: { ...process.env, PATH: `${join(root, 'node_modules/.bin')}${delimiter}${process.env.PATH ?? ''}` } });
  if (status !== 0) throw new Broken(`"${command}" has failed in ${at}${error ? `: ${error.message}` : ''}`);
}
async function load(file: string): Promise<Subject> {
  if (!existsSync(file)) throw new Broken(`There is no adapter at ${file}. Does --build write it there?`);
  const { default: subject } = (await import(pathToFileURL(file).href)) as { default?: Subject };
  if (!subject?.begin || !subject.plays) throw new Broken(`${file} has no adapter as its default export, see docs/check.md`);
  return subject;
}
/** The files of another version, below node_modules so that it finds its packages, and gone afterwards. Not a worktree: nothing stays in the repository. */
async function other<T>(version: string, command: string | undefined, more: readonly string[], use: (at: string) => Promise<T>): Promise<T> {
  if (existsSync(resolve(version, 'package.json'))) { build(command, resolve(version)); return use(resolve(version)); }
  const at = join(root, 'node_modules/.cache', `couchgames-check-${process.pid}`);
  mkdirSync(at, { recursive: true });
  try {
    let files: Buffer;
    try { files = execFileSync('git', ['archive', version], { cwd: root, maxBuffer: 2 ** 31 - 1, stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { throw new Broken(`"${version}" is no folder with a game, and git has no such version: ${String((e as { stderr?: Buffer }).stderr ?? e).trim()}`); }
    execFileSync('tar', ['-xf', '-'], { cwd: at, input: files });
    const lock = (of: string): string => { const file = join(of, 'package-lock.json'); return existsSync(file) ? readFileSync(file, 'utf8') : ''; };
    if (lock(at) !== lock(root)) console.error(`${version} has other packages. It is played with those of here.`);
    for (const path of more) cpSync(join(root, path), join(at, path), { recursive: true });
    build(command, at);
    return await use(at);
  } finally { rmSync(at, { recursive: true, force: true }); }
}

async function run(): Promise<number> {
  const { values, positionals: [adapter] } = parseArgs({
    allowPositionals: true,
    options: { build: { type: 'string' }, play: { type: 'string', multiple: true }, rate: { type: 'string', multiple: true }, chance: { type: 'string', multiple: true }, chances: { type: 'string' }, recording: { type: 'string' }, thing: { type: 'string' }, at: { type: 'string' }, against: { type: 'string' }, with: { type: 'string', multiple: true }, json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } },
  });
  if (values.help) { console.log(HELP); return 0; }
  if (!adapter) throw new Broken('Which adapter? couchgames-check --help');
  const rates = values.rate?.map(Number), at = Number(values.at);
  if (rates?.some((r) => !(r >= 10 && r <= 1000))) throw new Broken('--rate has to be a number from 10 to 1000');
  const rows = values.chances === undefined ? 0 : Number(values.chances), given = values.chance?.map((c) => (c.trim() ? Number(c) : NaN)) ?? [];
  if (!given.every(Number.isSafeInteger) || !(Number.isInteger(rows) && rows >= 0 && rows <= 1000)) throw new Broken('--chance has to be a whole number, --chances one up to 1000');
  const all = [...new Set([...given, ...Array.from({ length: rows }, (_, i) => i + 1)])], chance = all.length ? all : undefined;
  build(values.build, root);
  const loaded = await load(resolve(root, adapter)), subject = values.recording === undefined ? loaded : { ...loaded, plays: { [values.recording]: read(readFileSync(values.recording, 'utf8')) } }, plays = values.play ?? Object.keys(subject.plays);
  for (const p of plays) if (!subject.plays[p]) throw new Broken(`There is no play "${p}", only ${Object.keys(subject.plays).join(', ')}.`);

  if (values.thing !== undefined) {
    if (plays.length !== 1 || rates?.length !== 1 || !Number.isInteger(at)) throw new Broken('--thing needs one --play, one --rate and --at <step>');
    console.log(await trace(subject, { play: plays[0]!, rate: rates[0]!, thing: values.thing, at, chance: chance?.[0] }));
    return 0;
  }
  if (values.against === undefined) {
    // A recording of somebody need not have everything in it, so it counts as a part
    const report = await check(values.recording === undefined ? subject : { ...subject, plays: { ...loaded.plays, ...subject.plays } }, { plays, rates, chance });
    console.log(values.json ? JSON.stringify(report) : textOf(report, subject));
    return report.findings.length ? 1 : 0;
  }
  const version = values.against, found = await other(version, values.build, values.with ?? [], async (there) => {
    const before = await load(resolve(there, adapter)), list: { play: string; difference: Difference | null }[] = [];
    for (const play of plays) list.push({ play, difference: await compare(before, subject, subject.plays[play]!) });
    return list;
  });
  if (!found.length) throw new Broken('There are no plays, so nothing was compared.');
  console.log(values.json ? JSON.stringify(found) : found.map(({ play, difference }) => textOfDifference(play, difference, subject.plays[play]!.steps, version, 'here')).join('\n'));
  return found.some((f) => f.difference) ? 1 : 0;
}

let code = 2;
try { code = await run(); } catch (e) { console.error(e instanceof Broken ? `The check is broken: ${e.message}` : e); }
// A game may have left something running
process.stdout.write('', () => process.exit(code));

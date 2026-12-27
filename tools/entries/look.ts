/**
 * Looks at every game with an address of its own, whether it says something else about itself than the list of the lobby (#40).
 * Only reads the list, and writes what is new into a folder: node tools/entries/look.ts <folder>, after node sdk/build.mjs
 * It runs once an hour on GitHub (.github/workflows/entries.yml), where offer.ts makes a branch out of it.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import type { entryOf, look } from '../../sdk/lobby/server';

/** same: the list is right. changed: the new files are in the folder. wrong: the list stays as it is. */
export interface Found { id: string; state: 'same' | 'changed' | 'wrong'; problems: string[] }
interface Sdk { look: typeof look; entryOf: typeof entryOf }

const LIST = resolve(import.meta.dirname, '../../lobby/others');
/** A server that is being started again is no news */
const TRIES = 3, PAUSE = 20_000;

async function one({ look: see, entryOf: write }: Sdk, id: string, list: string, into: string): Promise<Found> {
  // The address and the id are decided by whoever has put the game into the list, never by the game
  const { address } = JSON.parse(readFileSync(join(list, `${id}.json`), 'utf8')) as { address: string }, wrong = (...problems: string[]): Found => ({ id, state: 'wrong', problems });
  try {
    const { description, problems, picture } = await see(address);
    if (problems.length || !description || !picture) return wrong(...problems);
    if (description.id !== id) return wrong(`the id is ${description.id} now, but it has to stay ${id}`);
    const files: [string, Buffer][] = [[`${id}.json`, Buffer.from(write(address, description))], [`${id}${extname(description.icon)}`, picture]];
    if (files.every(([name, data]) => existsSync(join(list, name)) && data.equals(readFileSync(join(list, name))))) return { id, state: 'same', problems: [] };
    for (const [name, data] of files) writeFileSync(join(into, name), data);
    return { id, state: 'changed', problems: [] };
  } catch (e) { return wrong((e as Error).message); }
}

export async function lookAtAll(sdk: Sdk, list: string, into: string, pause = PAUSE): Promise<Found[]> {
  mkdirSync(into, { recursive: true });
  const ids = readdirSync(list).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)).sort();
  const found = await Promise.all(ids.map(async (id) => {
    let now = await one(sdk, id, list, into);
    for (let n = 1; n < TRIES && now.state === 'wrong'; n++) { await new Promise((r) => { setTimeout(r, pause); }); now = await one(sdk, id, list, into); }
    return now;
  }));
  writeFileSync(join(into, 'found.json'), JSON.stringify(found));
  return found;
}

if (import.meta.main) {
  // Not as an import: it is only there after the package was built, and nobody else needs it for this file
  const sdk = await import(new URL('../../sdk/dist/lobby/server.js', import.meta.url).href) as Sdk;
  // What a game says is only ever printed as JSON behind words of our own: a line that begins with :: would be a command for GitHub
  for (const { id, state, problems } of await lookAtAll(sdk, LIST, resolve(process.argv[2]!))) console.log(`${id}: ${state} ${problems.length ? JSON.stringify(problems) : ''}`);
}

/**
 * A fingerprint of the rules of every game, worked out while building. A game that was running when the server stopped only
 * goes on if the new version has the same one, so nobody has to remember to raise a number.
 *
 * It is made of the source of games/<id>/rules.ts and everything it imports, types as well. The questions are not part of it:
 * a running game carries its own with it, and correcting one should not end an evening.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';

const IMPORTS = /\b(?:import|export)\b[^'";]*?\bfrom\s*['"]([^'"]+)['"]|\bimport\s*\(?\s*['"]([^'"]+)['"]/g;

/** All files that the rules in this file are made of */
export function filesOf(start: string): string[] {
  const found = new Set<string>(), open = [resolve(start)];
  while (open.length) {
    const file = open.pop()!;
    if (found.has(file)) continue;
    found.add(file);
    const source = readFileSync(file, 'utf8');
    if (source.includes('import.meta.glob')) throw new Error(`${file}: rules may not collect files, their fingerprint would not notice a change`);
    for (const [, from, alone] of source.matchAll(IMPORTS)) {
      const name = from ?? alone!;
      if (!name.startsWith('.')) throw new Error(`${file}: rules import only files of this repository, not ${name}`);
      const path = resolve(dirname(file), name);
      if (path.split(sep).includes('questions')) continue;
      const there = [path, `${path}.ts`, join(path, 'index.ts')].find((p) => p.endsWith('.ts') && existsSync(p));
      if (!there) throw new Error(`${file}: ${name} not found`);
      open.push(there);
    }
  }
  return Array.from(found).sort();
}

/** By the id of the game, which is the name of its folder */
export function fingerprints(root: string): Record<string, string> {
  const games = readdirSync(join(root, 'games')).filter((id) => existsSync(join(root, 'games', id, 'rules.ts'))).sort();
  return Object.fromEntries(games.map((id) => {
    const hash = createHash('sha256');
    for (const file of filesOf(join(root, 'games', id, 'rules.ts'))) hash.update(`${relative(root, file)}\0${readFileSync(file, 'utf8')}\0`);
    return [id, hash.digest('hex').slice(0, 16)];
  }));
}

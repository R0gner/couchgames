/** Lobby, engine, contract and games stay apart, so that each of them can be used without the others. */
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative, resolve, dirname } from 'node:path';
import { expect, test } from 'vitest';

const ROOT = resolve(import.meta.dirname, '..');
const filesIn = (folder: string): string[] => readdirSync(join(ROOT, folder), { recursive: true, encoding: 'utf8' }).filter((f) => /\.tsx?$/.test(f) && !f.includes('.test.')).map((f) => join(folder, f));
/** Every import of these files as "file -> what", without packages */
const imports = (files: string[]): string[] => files.flatMap((file) => Array.from(readFileSync(join(ROOT, file), 'utf8').matchAll(/(?:from|import\()\s*'(\.[^']+)'/g), ([, to]) => `${file} -> ${relative(ROOT, resolve(ROOT, dirname(file), to!))}`));
const into = (list: string[], what: RegExp) => list.filter((i) => what.test(i.split(' -> ')[1]!));

test('the contract needs nothing but itself', () => {
  const files = filesIn('sdk').filter((f) => !/^sdk\/(rounds|lobby|net|check|dist)\//.test(f));
  expect(files.length).toBeGreaterThan(3);
  expect(imports(files).filter((i) => !/ -> sdk\/[a-z]+$/.test(i))).toEqual([]);
});

test('the connection needs nothing but itself, not even the contract', () => {
  expect(imports(filesIn('sdk/net')).filter((i) => !/ -> sdk\/net\//.test(i))).toEqual([]);
});

test('the check knows only itself and what a game with rooms is, and no page gets anything of it', () => {
  expect(imports(filesIn('sdk/check')).filter((i) => !/ -> sdk\/(check\/[a-z]+|net\/game)$/.test(i))).toEqual([]);
  // Only the command needs Node, so tests can use the rest wherever they run
  expect(filesIn('sdk/check').filter((f) => /from '(?!\.)/.test(readFileSync(join(ROOT, f), 'utf8')))).toEqual(['sdk/check/cli.ts']);
  const others = [...filesIn('sdk').filter((f) => !/^sdk\/(check|dist)\//.test(f)), ...['frame', 'games', 'lobby', 'server'].flatMap(filesIn)];
  expect(into(imports(others), /^sdk\/check/)).toEqual([]);
});

test('the package is made of nothing outside of its folder, and the engine is not in it', () => {
  expect(imports(filesIn('sdk').filter((f) => !/^sdk\/(rounds|dist)\//.test(f))).filter((i) => !/ -> sdk\/(?!rounds)/.test(i))).toEqual([]);
});

test('the engine does not know the lobby, and what they share knows neither', () => {
  expect(into(imports(filesIn('sdk/rounds')), /^frame\/server/)).toEqual([]);
  // The session plays the games itself until they have moved, with the two parts that know nothing about rooms
  expect(into(imports(filesIn('frame')), /^sdk\/rounds/).filter((i) => !/sdk\/rounds\/(clock|play)$/.test(i))).toEqual([]);
  expect(into(imports(['server/keep.ts', 'server/part.ts']), /^(frame|sdk|games)/)).toEqual([]);
});

test('no game knows another one', () => {
  for (const id of ['guess', 'bluff', 'painter', 'recall']) expect(into(imports(filesIn(`games/${id}`)), new RegExp(`^games/(?!${id}\\b|views|texts)`))).toEqual([]);
});

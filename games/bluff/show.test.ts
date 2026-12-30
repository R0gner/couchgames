/** The presenter: names, texts, and the recordings if they are on this machine */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { tooClose } from './compare';
import { aloud } from './questions/aloud';
import { questions } from './questions/index';
import { TIME } from './shared';
import { CHOOSING, OPENINGS, THEMES, THINKING, linesOf, nameOf } from './show';

test('a name belongs to one text, and changes with it', () => {
  const lines = linesOf(aloud), names = lines.map(nameOf);
  expect(new Set(names).size).toBe(lines.length);
  for (const name of names) expect(name).toMatch(/^[a-z0-9]{8,14}$/);
  expect(nameOf('Guten Tag.')).toBe(nameOf('Guten Tag.'));
  expect(nameOf('Guten Tag!')).not.toBe(nameOf('Guten Tag.'));
});

test.each(Object.entries(aloud))('%s aloud', (id, text) => {
  const q = questions.find((x) => x.id === id)!;
  expect(q, 'there is no such question').toBeDefined();
  expect(q.aloud).toBe(text);
  expect(tooClose({ truth: q.truth, also: q.also ?? [] }, text), 'it says the truth').toBe(false);
  expect(text.length).toBeLessThanOrEqual(170);
  expect(text, 'its end says that something is missing').toMatch(/\?$/);
  // Nothing that directs a voice: no tags, no shouting
  expect(text).not.toMatch(/[[\]!]/);
});

const folder = join(import.meta.dirname, '../../sounds/bluff');
test.skipIf(!existsSync(folder))('the recordings fit to the texts', () => {
  const list = JSON.parse(readFileSync(join(folder, 'list.json'), 'utf8')) as Record<string, { seconds: number; loop?: [number, number]; cues?: number[] }>;
  const files = readdirSync(folder).filter((f) => f.endsWith('.mp3')).map((f) => f.slice(0, -4));
  expect(files.sort()).toEqual(Object.keys(list).sort());
  expect(files).toEqual(expect.arrayContaining([...linesOf(aloud).map(nameOf), ...THEMES, ...THINKING]));
  for (const text of OPENINGS) {
    const { seconds, cues } = list[nameOf(text)]!;
    expect(cues).toHaveLength(4);
    expect(1500 + seconds * 1000, 'the opening is over before the first question').toBeLessThan(TIME.spoken);
  }
  expect(list[nameOf(CHOOSING)]!.seconds).toBeLessThan(7);
  for (const name of THINKING) expect(list[name]!.loop![1]).toBeLessThan(list[name]!.seconds - 0.2);
});

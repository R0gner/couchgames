/** The presenter: names, texts, and the recordings if they are on this machine */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { tooClose } from './compare';
import { questions } from './questions/index';
import { TIME } from './shared';
import { files, spoken } from './spoken/index';
import { CHOOSING, OPENINGS, THEMES, THINKING, linesOf, nameOf } from './show';

test('a name belongs to one text, and changes with it', () => {
  const lines = linesOf(spoken), names = lines.map(nameOf);
  expect(new Set(names).size).toBe(lines.length);
  for (const name of names) expect(name).toMatch(/^[a-z0-9]{8,14}$/);
  expect(nameOf('Guten Tag.')).toBe(nameOf('Guten Tag.'));
  expect(nameOf('Guten Tag!')).not.toBe(nameOf('Guten Tag.'));
});

/** Questions that nobody has recorded yet, by id. They are played with music only. */
const SILENT: readonly string[] = [];
test('every other question has its words for the presenter', () => {
  expect(questions.filter((q) => !q.spoken).map((q) => q.id)).toEqual(SILENT);
});

test('every question is spoken in one file only', () => {
  expect(files.flatMap((f) => Object.keys(f)).length).toBe(Object.keys(spoken).length);
});

test.each(Object.entries(spoken))('%s', (id, { ask, tell }) => {
  const q = questions.find((x) => x.id === id)!, about = { truth: q?.truth ?? '', also: q?.also ?? [] };
  expect(q, 'there is no such question').toBeDefined();
  expect(q.spoken).toEqual({ ask, tell });
  expect(tooClose(about, ask), 'it says the truth').toBe(false);
  expect(ask.length).toBeLessThanOrEqual(170);
  expect(ask, 'its end says that something is missing').toMatch(/\?$/);
  expect(tooClose(about, tell), 'it does not say the truth').toBe(true);
  expect(tell.length).toBeLessThanOrEqual(150);
  expect(tell).toMatch(/[.?“]$/);
  // Nothing that directs a voice: no tags, no shouting
  for (const text of [ask, tell]) expect(text).not.toMatch(/[[\]!]/);
});

const folder = join(import.meta.dirname, '../../sounds/bluff');
test.skipIf(!existsSync(folder))('the recordings fit to the texts', () => {
  const list = JSON.parse(readFileSync(join(folder, 'list.json'), 'utf8')) as Record<string, { seconds: number; loop?: [number, number]; cues?: number[] }>;
  const recorded = readdirSync(folder).filter((f) => f.endsWith('.mp3')).map((f) => f.slice(0, -4));
  expect(recorded.sort()).toEqual(Object.keys(list).sort());
  expect(recorded).toEqual(expect.arrayContaining([...linesOf(spoken).map(nameOf), ...THEMES, ...THINKING]));
  for (const text of OPENINGS) {
    const { seconds, cues } = list[nameOf(text)]!;
    expect(cues).toHaveLength(4);
    expect(1500 + seconds * 1000, 'the opening is over before the first question').toBeLessThan(TIME.spoken);
  }
  for (const { tell } of Object.values(spoken)) {
    const { seconds } = list[nameOf(tell)]!;
    expect(seconds * 1000, `${tell} is longer than the rules think`).toBeLessThan(TIME.breath + TIME.letter * tell.length);
    expect(TIME.chord + seconds * 1000, 'it is over before the next question').toBeLessThan(TIME.truth + TIME.points + TIME.more);
  }
  expect(list[nameOf(CHOOSING)]!.seconds).toBeLessThan(7);
  for (const name of THINKING) expect(list[name]!.loop![1]).toBeLessThan(list[name]!.seconds - 0.2);
});

import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import type { SoundQuestion } from '../types';
import { sortOf } from '../pick';
import { questions } from './index';

const sounds = questions.filter((q): q is SoundQuestion => sortOf(q) === 'sound');
/** Music, anthems and speech: their limits are in limits.test.ts */
const others = questions.flatMap((q) => { if (sortOf(q) === 'music' && q.kind === 'sound') return [q.file]; return 'sound' in q && q.sound ? [q.sound.file] : []; });

const folder = new URL('../sounds/', import.meta.url);
/** CC BY alone: whoever owns the anthem of South Korea names no version */
const LICENSES = /^(Public domain|CC0|CC BY|CC BY(-SA)? \d\.\d( [a-z]{2})?)$/;

test('every sound has a question and every question a sound of its own', () => {
  const files = readdirSync(folder).filter((f) => !f.startsWith('.')).sort();
  // The year of a piece, its name and its composer may be asked with the same recording
  expect(sounds.map((q) => q.file).concat(Array.from(new Set(others))).sort()).toEqual(files);
  expect(new Set(sounds.map((q) => q.id)).size).toBe(sounds.length);
});

test('sounds are MP3, small, 4 to 8 seconds long, and carry no names in them', () => {
  for (const { file, seconds } of sounds) {
    const bytes = readFileSync(new URL(file, folder));
    expect(bytes.length, file).toBeLessThanOrEqual(120 * 1024);
    expect(bytes[0], file).toBe(0xff);
    expect(bytes[1]! & 0xe0, file).toBe(0xe0);
    expect(bytes.toString('latin1', bytes.length - 128, bytes.length - 125), file).not.toBe('TAG');
    expect(seconds, file).toBeGreaterThanOrEqual(3.9);
    expect(seconds, file).toBeLessThanOrEqual(8.2);
  }
});

test('there are four different answers and the right one is among them', () => {
  for (const q of sounds) {
    expect(q.options, q.id).toHaveLength(4);
    expect(new Set(q.options).size, q.id).toBe(4);
    expect(q.options, q.id).toContain(q.answer);
    for (const option of q.options) expect(option.length, q.id).toBeLessThanOrEqual(26);
  }
});

test('everything is filled in and short enough, with a free licence', () => {
  for (const q of sounds) {
    expect(q.id, q.id).toMatch(/^sound-[a-z0-9-]+$/);
    for (const text of [q.text, q.fact, q.author]) expect(text.trim(), q.id).not.toBe('');
    expect(q.text.length, q.id).toBeLessThanOrEqual(90);
    expect(q.fact.length, q.id).toBeLessThanOrEqual(140);
    expect(q.source, q.id).toMatch(/^https:\/\//);
    expect(q.origin, q.id).toMatch(/^https:\/\//);
    expect(q.license, q.id).toMatch(LICENSES);
  }
});

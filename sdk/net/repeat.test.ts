import { expect, test } from 'vitest';
import { Inputs, NONE_KNOWN, newInputs, type Known } from './repeat';
import { chance } from './testing/world';

const input = (i: number) => new Uint8Array([i >> 8, i & 255]);
const read = (all: Uint8Array[]) => all.map((b) => b[0]! * 256 + b[1]!);

test('with every third message lost and some overtaken every input comes once and in order', () => {
  const inputs = new Inputs(), random = chance(4);
  const messages = Array.from({ length: 3000 }, (_, i) => inputs.next(input(i)));
  for (let i = 1; i < messages.length; i++) if (random() < 0.1) [messages[i - 1], messages[i]] = [messages[i]!, messages[i - 1]!];
  let known: Known = NONE_KNOWN, missed = 0;
  const got: number[] = [];
  messages.forEach((m, i) => {
    if (i % 3 === 1 && i < 2990) return;
    const news = newInputs(m, known)!;
    ({ known } = news);
    missed += news.missed;
    got.push(...read(news.inputs));
  });
  expect(missed).toBe(0);
  expect(got).toEqual(Array.from({ length: 3000 }, (_, i) => i));
});
test('what is lost for longer is said, and the newest ones are there', () => {
  const inputs = new Inputs(3), messages = Array.from({ length: 20 }, (_, i) => inputs.next(input(i)));
  const { known } = newInputs(messages[4]!, NONE_KNOWN)!, news = newInputs(messages[14]!, known)!;
  expect([news.missed, news.first, read(news.inputs)]).toEqual([7, 13, [12, 13, 14]]);
  expect(newInputs(messages[10]!, news.known)).toMatchObject({ known: news.known, inputs: [], missed: 0 });
});
test('a page that was loaded again counts from the beginning', () => {
  const old = new Inputs(), page = new Inputs();
  let known: Known = NONE_KNOWN;
  for (let i = 0; i < 100; i++) ({ known } = newInputs(old.next(input(i)), known)!);
  const news = newInputs(page.next(input(7)), known)!;
  expect([read(news.inputs), news.missed]).toEqual([[7], 0]);
});
test('nonsense is null', () => {
  const good = new Inputs().next(input(1));
  for (const bad of ['x', new Uint8Array(3), good.slice(0, -1), new Uint8Array([...good, 0]), new Uint8Array(12), new Uint8Array(40).fill(255)]) expect(newInputs(bad, NONE_KNOWN)).toBe(null);
  expect(() => new Inputs().next(new Uint8Array(256))).toThrow();
});

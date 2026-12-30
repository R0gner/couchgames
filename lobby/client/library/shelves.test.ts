import { expect, test } from 'vitest';
import { arrange } from './shelf';
import { grid, pages, rowsOf, shelves, type Page } from './shelves';
import { stateOf, type GroupId } from './trial/groups';

const list = (group: GroupId, count: number, last: string | null = null) => shelves({ ...stateOf(group, count), last });
const ids = (all: readonly Page[]) => grid(all).flat(2);

test('what fits is on top, below it one shelf for every reason', () => {
  const four = list('couch', 4);
  expect(four.map((s) => [s.reason?.why ?? null, s.entries.map((e) => e.id)])).toEqual([[null, ['rotbox']], ['input', ['guess', 'bluff', 'painter']]]);
  // Not the same people everywhere: somebody far away needs no phone where everything is on one page
  expect(list('mixed', 12).map((s) => s.reason?.why ?? null)).toEqual([null, 'input', 'input', 'apart']);
});
test('the last one is in front, if it fits', () => {
  expect(list('phones', 4, 'bluff')[0]!.entries.map((e) => e.id)).toEqual(['bluff', 'rotbox', 'guess', 'painter']);
  expect(list('couch', 4, 'bluff')[0]!.entries.map((e) => e.id)).toEqual(['rotbox']);
});
test('every game is there exactly once, however many there are', () => {
  for (const group of ['couch', 'phones', 'mixed', 'eight'] as const) for (const count of [1, 3, 4, 7, 12, 30, 60]) {
    const s = list(group, count), all = arrange(s);
    expect(ids(all.pages).sort(), `${group} ${count}`).toEqual(s.flatMap((x) => x.entries.map((e) => e.id)).sort());
    expect(s.flatMap((x) => rowsOf(x, 2).flat()).length).toBe(count);
    expect(Math.max(...s.flatMap((x) => rowsOf(x, 2).map((r) => r.length)))).toBeLessThanOrEqual(2);
  }
});
test('a handful can always be seen at once, twelve if they fill their shelves', () => {
  expect(arrange(list('couch', 12)).pages.length).toBe(1);
  for (const group of ['couch', 'phones', 'mixed', 'eight'] as const) for (const count of [1, 3, 4]) expect(arrange(list(group, count)).pages.length, `${group} ${count}`).toBe(1);
  expect(arrange(list('couch', 4)).size.columns).toBe(3);
  expect(arrange(list('couch', 30)).pages.length).toBeGreaterThan(1);
});
test('no page is higher than there is room, and none is empty', () => {
  const costs = { columns: 2, row: 10, heading: 3, between: 1, room: 27 }, all = pages(list('couch', 30), costs);
  for (const page of all) {
    expect(page.length).toBeGreaterThan(0);
    expect(page.reduce((n, p) => n + 3 + p.rows.length * 10, page.length - 1)).toBeLessThanOrEqual(27);
  }
  expect(all.slice(1).some((p) => p[0]!.more)).toBe(true);
  expect(pages(list('couch', 4), { ...costs, room: 1 }).every((p) => p.length === 1 && p[0]!.rows.length === 1)).toBe(true);
});

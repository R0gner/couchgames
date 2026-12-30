import { expect, test } from 'vitest';
import { arrange } from './shelf';
import { rowsOf, rowsOfIds, shelves } from './shelves';
import { stateOf, type GroupId } from './trial/groups';

const list = (group: GroupId, count: number, last: string | null = null) => shelves({ ...stateOf(group, count), last });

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
    expect(rowsOfIds(all.sections).flat().sort(), `${group} ${count}`).toEqual(s.flatMap((x) => x.entries.map((e) => e.id)).sort());
    expect(s.flatMap((x) => rowsOf(x, 2).flat()).length).toBe(count);
    expect(Math.max(...s.flatMap((x) => rowsOf(x, 2).map((r) => r.length)))).toBeLessThanOrEqual(2);
  }
});
test('up to eight games fit without scrolling, more stay at a readable size and scroll', () => {
  expect(arrange(list('couch', 4)).size).toEqual({ columns: 3, height: 12.3, letters: 2.3 });
  expect(arrange(list('phones', 6)).size).toEqual({ columns: 3, height: 12.3, letters: 2.3 });
  // 5 + 1 across two shelves (like a host alone with today's six games) uses the dense step so all six fit without scrolling
  const six = list('phones', 6)[0]!.entries;
  expect(arrange([{ reason: null, entries: six.slice(0, 5) }, { reason: { why: 'few', min: 3, are: 1 }, entries: six.slice(5) }]).size).toEqual({ columns: 4, height: 8.4, letters: 1.72, dense: true });
  // With more than eight games boxes do not shrink to 8.4 rem even if they would fit
  expect(arrange(list('couch', 12)).size).toEqual({ columns: 4, height: 10.4, letters: 1.75 });
  expect(arrange(list('couch', 30)).size).toEqual({ columns: 4, height: 10.4, letters: 1.75 });
});

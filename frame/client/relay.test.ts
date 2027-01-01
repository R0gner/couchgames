import { expect, test } from 'vitest';
import { fromLobby, realPad, type Seat } from '../../sdk/contract';
import { countsAnew, seatsInFrame, stateOf } from './relay';

const pad = (down: number[], axes: number[], id = 'Xbox', mapping = 'standard') => ({ index: 0, id, mapping, axes, buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: down.includes(i) })) });

test('only Firefox counts anew in every window', () => {
  expect(countsAnew('Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0')).toBe(true);
  expect(countsAnew('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36 Edg/150.0.0.0')).toBe(false);
});

test('there the frame gets no number of a controller, all others stay as they are', () => {
  const key = 'k'.repeat(32), seats: Seat[] = [{ person: 'p1', key, input: 'controller', pad: 2, padId: 'Xbox' }, { person: 'p2', key, input: 'controller', pad: null }, { person: 'p3', key, input: 'keyboard' }];
  expect(seatsInFrame(seats, true)).toEqual([{ ...seats[0], pad: null }, seats[1], seats[2]]);
  // It must not look like a phone only because nobody knows its name
  expect(realPad(seatsInFrame([{ person: 'p1', key, input: 'controller', pad: 2 }], true)[0])).toBe(true);
  // Nor because its name is longer than the contract allows
  const people = [{ id: 'p1', name: 'Ada', color: '#2463d6', figure: 'cat', picture: 'data:image/svg+xml,x', here: true }];
  const read = fromLobby({ couchgames: 1, t: 'group', group: { revision: 1, host: 'p1', people }, seats: seatsInFrame([{ ...seats[0]!, padId: 'x'.repeat(300) }], true) }) as { seats: Seat[] } | null;
  expect(realPad(read?.seats[0])).toBe(true);
  expect(seatsInFrame(seats, false)).toEqual(seats);
});

test('a controller as a phone would say it: buttons in their usual places, and null if it is gone', () => {
  expect(stateOf(pad([0, 12], [0.5, -2, 0, 1]))).toEqual({ buttons: 1 + 4096, axes: [0.5, -1, 0, 1] });
  // An older Firefox on Linux: the upper button of a Pro Controller is the third one there
  expect(stateOf(pad([2], [0, 0, 0, 0, 0, 0], '057e-2009-Pro Controller', ''))!.buttons).toBe(8);
  expect(stateOf(null)).toBeNull();
});

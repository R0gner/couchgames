import { expect, test } from 'vitest';
import { asButtons, isPacket, isWire, read, REST, rests, write } from './remote';

test('what is written can be read again', () => {
  const packet = write(1798341879123, { buttons: 2 ** 16 + 1, axes: [-1, 0.333, 0, 1] });
  expect(packet).toBe('1798341879123,65537,-100,33,0,100');
  expect(isPacket(packet)).toBe(true);
  expect(read(packet)).toEqual({ n: 1798341879123, buttons: 65537, axes: [-1, 0.33, 0, 1] });
  expect(write(1, { buttons: 0, axes: [-0.001, 7, -7, 0] })).toBe('1,0,0,100,-100,0');
  expect([rests(write(9, REST)), rests(packet)]).toEqual([true, false]);
});
test('and nothing else', () => {
  for (const v of [null, 1, '', '1,2,3', '1,0,0,0,0,0,0', '-1,0,0,0,0,0', '1,0,0.5,0,0,0', '1,0,1e9,0,0,0', ' 1,0,0,0,0,0']) expect(read(v), String(v)).toBeNull();
  expect(read('1,999999,999,-999,0,0')).toEqual({ n: 1, buttons: 999999 & (2 ** 17 - 1), axes: [1, -1, 0, 0] });
  expect([isWire('x'), isWire(''), isWire({}), isWire('x'.repeat(16_001))]).toEqual([true, false, false, false]);
});
test('the bits are the buttons of the standard', () => {
  expect(asButtons(0b1000001)).toEqual([1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
});

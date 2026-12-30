import { expect, test } from 'vitest';
import { text } from '../texts/index';
import { closeness } from './phone';

test('the phone says right, nearly or nothing, as it fits the kind', () => {
  for (const [kind, points, known, says] of [
    ['country', 100, true, text.exact], ['country', 60, true, text.neighbour], ['country', 31, true, ''],
    ['word', 70, true, text.almost], ['word', 0, true, ''], ['sound', 100, true, text.exact], ['sound', 0, true, ''],
    ['order', 100, true, text.exact], ['order', 75, true, text.almost], ['order', 50, true, ''],
    // Right and late is right as well
    ['zoom', 40, true, text.exact], ['zoom', 0, true, ''], ['close', 0, true, ''], ['who', 100, true, text.exact], ['who', 70, true, text.almost],
    // Nobody knows what a perfect drawing is
    ['draw', 100, false, ''],
  ] as const) expect(closeness(kind, points, known), `${kind} ${points}`).toBe(says);
});

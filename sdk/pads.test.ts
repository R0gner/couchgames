import { expect, test } from 'vitest';
import type { Group, LobbyMessage, Seat } from './contract';
import { person, SECRET } from './examples';
import { pads, type Pad } from './pads';

const seat = (id: string, pad: number | null): Seat => ({ person: id, key: SECRET, input: 'controller', pad });
const plugged = (...values: number[]): Pad => ({ connected: true, mapping: 'standard', buttons: values.map((value) => ({ pressed: value > 0.5, value })), axes: [0.5, 0] });

/** A lobby with Ada at a real controller, Ben with a phone as one, and Cem at the keyboard */
function lobby(getGamepads: () => (Pad | null)[]) {
  const handlers: { t: string; handler(m: LobbyMessage): void }[] = [];
  const l = {
    group: { revision: 1, host: 'p1', people: [person('p1', 'Ada'), person('p2', 'Ben'), person('p3', 'Cem')] } as Group,
    seats: [seat('p1', 1), seat('p2', null), { person: 'p3', key: SECRET, input: 'keyboard' }] as Seat[],
    on: (t: string, handler: never) => { const h = { t, handler }; handlers.push(h); return () => { handlers.splice(handlers.indexOf(h), 1); }; },
  };
  const say = (m: LobbyMessage) => { if (m.t === 'group') { l.group = m.group; l.seats = m.seats; } for (const h of handlers) if (h.t === m.t) h.handler(m); };
  return { l, say, handlers, pads: pads(l as never, { getGamepads }) };
}

test('a real one is read where the lobby says, and what it does not have is not pressed', () => {
  let list: (Pad | null)[] = [plugged(1), plugged(0, 1)];
  const { pads: p } = lobby(() => list);
  expect(p.of('p1')).toMatchObject({ connected: true, axes: [0.5, 0, 0, 0] });
  expect(p.of('p1')!.buttons.map((b) => b.pressed)).toEqual([false, true, ...Array(15).fill(false)]);
  list = [plugged(1), null];
  expect(p.of('p1')).toMatchObject({ connected: false });
  expect(p.of('p1')!.buttons).toHaveLength(17);
});

test('a phone looks the same, and lets go of everything when it sleeps', () => {
  const { l, say, pads: p, handlers } = lobby(() => []);
  expect(p.of('p2')).toMatchObject({ connected: true, axes: [0, 0, 0, 0] });
  say({ t: 'pad', person: 'p2', buttons: [1, 0.2], axes: [0, -1] });
  expect(p.of('p2')).toMatchObject({ connected: true, axes: [0, -1, 0, 0] });
  expect(p.of('p2')!.buttons.slice(0, 3)).toEqual([{ pressed: true, value: 1 }, { pressed: false, value: 0.2 }, { pressed: false, value: 0 }]);
  const here = l.group, asleep = { ...here, revision: 2, people: here.people.map((q) => ({ ...q, here: q.id !== 'p2' })) };
  say({ t: 'group', group: asleep, seats: l.seats });
  expect(p.of('p2')).toMatchObject({ connected: false, axes: [0, 0, 0, 0] });
  say({ t: 'group', group: { ...here, revision: 3 }, seats: l.seats });
  expect(p.of('p2')!.buttons[0]!.pressed).toBe(false);
  p.stop();
  expect(handlers).toEqual([]);
});

test('whoever plays with something else or sits somewhere else has none, and a browser that refuses is the same as none', () => {
  const { pads: p } = lobby(() => { throw new Error('SecurityError'); });
  expect(p.of('p3')).toBeNull();
  expect(p.of('p9')).toBeNull();
  expect(p.of('p1')).toMatchObject({ connected: false });
});

test('what a controller is called is known before the browser shows it, and without the standard mapping its buttons are in their places', () => {
  let list: (Pad | null)[] = [];
  const { l, pads: p } = lobby(() => list), PRO = '057e-2009-Pro Controller';
  l.seats[0]!.padId = PRO;
  expect(p.of('p1')).toMatchObject({ connected: false, id: PRO });
  // The upper button is the third there, and the cross two axes
  list = [null, { ...plugged(0, 0, 1), id: PRO, mapping: '', axes: [0, 0, 0, 0, 0, -1] }];
  expect(p.of('p1')).toMatchObject({ connected: true, id: PRO, mapping: 'standard' });
  expect(p.of('p1')!.buttons.flatMap((b, i) => (b.pressed ? [i] : []))).toEqual([3, 12]);
});

import { expect, test } from 'vitest';
import type { Group, LobbyMessage, Seat } from './contract';
import { person, SECRET } from './examples';
import { pads, type Clock, type Pad } from './pads';

const seat = (id: string, pad: number | null): Seat => ({ person: id, key: SECRET, input: 'controller', pad });
const plugged = (...values: number[]): Pad => ({ connected: true, mapping: 'standard', buttons: values.map((value) => ({ pressed: value > 0.5, value })), axes: [0.5, 0] });

/** A lobby with Ada at a real controller, Ben with a phone as one, and Cem at the keyboard */
function lobby(getGamepads: () => (Pad | null)[], clock?: Clock) {
  const handlers: { t: string; handler(m: LobbyMessage): void }[] = [];
  const l = {
    group: { revision: 1, host: 'p1', people: [person('p1', 'Ada'), person('p2', 'Ben'), person('p3', 'Cem')] } as Group,
    seats: [seat('p1', 1), seat('p2', null), { person: 'p3', key: SECRET, input: 'keyboard' }] as Seat[],
    on: (t: string, handler: never) => { const h = { t, handler }; handlers.push(h); return () => { handlers.splice(handlers.indexOf(h), 1); }; },
  };
  const say = (m: LobbyMessage) => { if (m.t === 'group') { l.group = m.group; l.seats = m.seats; } for (const h of handlers) if (h.t === m.t) h.handler(m); };
  return { l, say, handlers, pads: pads(l as never, { getGamepads }, clock) };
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

test('a real controller that only the lobby can read is one, also while the phone of its owner sleeps', () => {
  const { l, say, pads: p } = lobby(() => []), XBOX = '045e-02ea-Xbox';
  l.seats[1]!.padId = XBOX;
  expect(p.of('p2')).toMatchObject({ connected: true, id: XBOX });
  say({ t: 'pad', person: 'p2', buttons: [1], axes: [0, -1] });
  const asleep = { ...l.group, revision: 2, people: l.group.people.map((q) => ({ ...q, here: q.id !== 'p2' })) };
  say({ t: 'group', group: asleep, seats: l.seats });
  expect(p.of('p2')).toMatchObject({ connected: true, id: XBOX, mapping: 'standard', axes: [0, -1, 0, 0] });
  expect(p.of('p2')!.buttons[0]!.pressed).toBe(true);
  // Unplugged, and back
  say({ t: 'pad', person: 'p2', buttons: [], axes: [] });
  expect(p.of('p2')).toMatchObject({ connected: false, id: XBOX, axes: [0, 0, 0, 0] });
  expect(p.of('p2')!.buttons.some((b) => b.pressed)).toBe(false);
  say({ t: 'pad', person: 'p2', buttons: [1], axes: [0, 0] });
  expect(p.of('p2')!.connected).toBe(true);
  // Now with the phone: what was held is not held any more
  say({ t: 'group', group: { ...asleep, revision: 3, people: asleep.people.map((q) => ({ ...q, here: true })) }, seats: l.seats.map((s) => (s.person === 'p2' ? seat('p2', null) : s)) });
  expect(p.of('p2')).toMatchObject({ connected: true, id: '' });
  expect(p.of('p2')!.buttons.some((b) => b.pressed)).toBe(false);
});

/** Ben's phone, and pictures that are drawn when the test says so */
function phone() {
  let picture = 0, now = 0;
  const { say, pads: p, l } = lobby(() => [], { picture: () => picture, now: () => now });
  const look = (): string => { const { buttons, axes } = p.of('p2')!; return [buttons.flatMap((b, i) => (b.pressed ? [i] : [])).join('+') || '-', axes.map((a) => Number(a.toFixed(2))).join(' ')].join(' | '); };
  return {
    l, group: say,
    say: (buttons: number[], ...axes: number[]) => { now += 5; say({ t: 'pad', person: 'p2', buttons: Array.from({ length: 17 }, (_, i) => Number(buttons.includes(i))), axes: axes.length ? axes : [0, 0, 0, 0] }); },
    /** The next picture, and what the game sees in it, however often it asks */
    see: (ms = 100) => { picture++; now += ms; const all = [look(), look(), look()]; expect(new Set(all).size).toBe(1); return all[0]!; },
    again: look, wait: (ms: number) => { now += ms; },
  };
}
const NOTHING = '- | 0 0 0 0';

test('a tap between two pictures is pressed for one whole picture', () => {
  const { say, see, again } = phone();
  expect(see()).toBe(NOTHING);
  say([3]); say([]);
  expect([see(), see(), see()]).toEqual(['3 | 0 0 0 0', NOTHING, NOTHING]);
  // What comes in the middle of a picture is there in the next one, so that everybody sees the same
  say([5]); say([]);
  expect(again()).toBe(NOTHING);
  expect([see(), see()]).toEqual(['5 | 0 0 0 0', NOTHING]);
  // Two in one gap are one, two different ones are both there
  say([3]); say([]); say([3]); say([]); say([0]); say([]);
  expect([see(), see()]).toEqual(['0+3 | 0 0 0 0', NOTHING]);
});
test('what was held is let go at once, whatever was said again in between', () => {
  const { say, see } = phone();
  say([7]);
  expect([see(), see()]).toEqual(['7 | 0 0 0 0', '7 | 0 0 0 0']);
  say([7]); say([7]); say([]);
  expect(see()).toBe(NOTHING);
  // Pressed in a gap and still held: from then on, and no longer than that
  say([7]);
  expect([see(), see()]).toEqual(['7 | 0 0 0 0', '7 | 0 0 0 0']);
  say([7, 2]); say([7]);
  expect([see(), see()]).toEqual(['2+7 | 0 0 0 0', '7 | 0 0 0 0']);
});
test('a stick that was pushed and let go is seen once, as far as it was pushed', () => {
  const { say, see } = phone();
  say([], 0.4, 0, 0, 0); say([], 0.6, -0.8, 0, 0); say([], 0.2, 0, 0, 0); say([]);
  expect([see(), see()]).toEqual(['- | 0.6 -0.8 0 0', NOTHING]);
  // Only its beginning was seen, and the other stick is one of its own
  say([], 0, 0, 0.3, 0); expect(see()).toBe('- | 0 0 0.3 0');
  say([], 1, 0, 1, 0); say([], 1, 0, 0, 0);
  expect([see(), see()]).toEqual(['- | 1 0 1 0', '- | 1 0 0 0']);
  // It was held and trembles: let go is let go
  say([], 0.95, 0.1, 0, 0); say([], 1, 0, 0, 0); say([]);
  expect(see()).toBe(NOTHING);
  // Turned around: where it is now
  say([], 1, 0, 0, 0); say([], -1, 0, 0, 0);
  expect(see()).toBe('- | -1 0 0 0');
});
test('nobody has looked for a while: old taps are forgotten, and a phone that sleeps has tapped nothing', () => {
  const { say, see, again, wait, l, group } = phone();
  say([3], 1, 0, 0, 0); say([]);
  expect(see(1500)).toBe(NOTHING);
  // No picture is drawn in a tab that nobody sees. Then it is not pressed for ever.
  say([3]); say([]);
  expect(see()).toBe('3 | 0 0 0 0');
  wait(1500);
  expect(again()).toBe(NOTHING);
  say([3]); say([]);
  group({ t: 'group', group: { ...l.group, revision: 2, people: l.group.people.map((q) => ({ ...q, here: q.id !== 'p2' })) }, seats: l.seats });
  expect(see()).toBe(NOTHING);
});

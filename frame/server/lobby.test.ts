import { beforeEach, expect, test } from 'vitest';
import type { House, Line } from '../../server/part';
import { SPEAKS, type ClientMessage, type ServerMessage } from '../protocol';
import { lobbyPart } from './lobby';

let now = 0;
beforeEach(() => { now = 1_800_000_000_000; });
function engine() {
  const house: House = { build: 'b', now: () => now, random: () => 0.5, folder: '', rules: {}, most: 50 }, part = lobbyPart({}, [], [], house);
  const device = (address: string) => {
    const got: ServerMessage[] = [];
    const line: Line = part.connect({ send: (m) => { got.push(JSON.parse(m) as ServerMessage); } }, () => undefined, address);
    return {
      line, got, say: (m: object) => line.message({ build: 'b', ...m } as unknown as ClientMessage),
      get error() { return got.map((m) => (m.t === 'error' ? m.code : null)).filter(Boolean).pop() ?? null; },
      get code() { return /"code":"([A-Z0-9]{4})"/.exec(JSON.stringify(got.filter((m) => m.t !== 'error')))?.[1] ?? ''; },
    };
  };
  const pass = (ms: number) => { for (let t = 0; t < ms; t += 1000) { now += 1000; part.tick(); } };
  const tv = (address: string) => { const d = device(address); d.say({ t: 'create' }); return d; };
  return { part, device, pass, tv };
}
/** What a phone does that loads the page of a round that is over */
const reload = (d: { say(m: object): void }, code: string) => { d.say({ t: 'resume', token: 'x'.repeat(32) }); d.say({ t: 'who', code }); d.say({ t: 'join', code, name: 'Ada' }); };

test('after many different wrong codes an address gets no answer for a while, others do', () => {
  const { device, tv, pass } = engine(), { code } = tv('home');
  expect(code).toHaveLength(4);
  for (let i = 0; i < 30; i++) device('far').say({ t: ['who', 'watch', 'join'][i % 3]!, code: `22${String.fromCharCode(65 + (i % 6))}${String.fromCharCode(65 + Math.floor(i / 6))}`, name: 'X' });
  const far = device('far'), near = device('home');
  for (const d of [far, near]) d.say({ t: 'who', code });
  expect([far.error, near.error]).toEqual(['busy', null]);
  pass(601_000);
  // Somebody was there all the time, so the round is still there
  const later = device('far');
  later.say({ t: 'who', code });
  expect(later.error).toBeNull();
});

test('a household with eight phones may load an old round again and again, and all come into the new one', () => {
  const { device, tv } = engine();
  for (let round = 0; round < 10; round++) for (let phone = 0; phone < 8; phone++) reload(device('home'), 'ABCD');
  const { code } = tv('home');
  for (let phone = 0; phone < 8; phone++) {
    const d = device('home');
    d.say({ t: 'join', code, name: `P${phone}` });
    expect(d.error).toBeNull();
  }
});

test('one address has a limited number of sessions, but beginning anew always works', () => {
  const { part, tv, pass } = engine(), open = [1, 2, 3, 4, 5].map(() => tv('a'));
  expect([tv('a').error, tv('b').error, part.size]).toEqual(['busy', null, 6]);
  open[0]!.line.closed();
  pass(1000);
  expect([tv('a').error, part.size]).toEqual([null, 6]);
  for (let i = 0; i < 20; i++) { const d = tv('c'); expect(d.error).toBeNull(); d.line.closed(); }
  expect(part.size).toBeLessThanOrEqual(11);
});

test('a session in which nobody ever sat goes soon', () => {
  const { part, tv, pass } = engine();
  tv('a').line.closed();
  // They may be signing in, somewhere else
  pass(4 * 60_000);
  expect(part.size).toBe(1);
  pass(62_000);
  expect(part.size).toBe(0);
});

test('who only offers seats that match where the device says it is', () => {
  const { device, tv } = engine(), screen = tv('home'), { code } = screen;
  screen.say({ t: 'sit', with: 'controller', pad: 0 });
  const far = device('far');
  far.say({ t: 'watch', code, far: true, name: 'Cem' });
  const ask = (at?: string) => {
    const phone = device('other');
    phone.say({ t: 'who', code, ...(at ? { at } : {}) });
    return phone.got.find((m) => m.t === 'who') as { t: 'who'; people: { id: string }[]; screen: boolean };
  };
  expect(ask()).toMatchObject({ screen: true, people: [{ id: 'p1' }] });
  expect(ask('away')).toMatchObject({ screen: true, people: [] });
  expect(ask('s2')).toMatchObject({ screen: true, people: [{ id: 'p2' }] });
});

test('a page of another version goes on as long as both speak the same, and is told that it is old', () => {
  const { device } = engine(), tv = device('home');
  tv.say({ t: 'create', build: 'a', speaks: SPEAKS });
  expect(tv.got[0]).toEqual({ t: 'newer', build: 'b' });
  expect(tv.got[1]).toMatchObject({ t: 'joined' });
  for (const speaks of [undefined, SPEAKS + 1]) {
    const other = device('home');
    other.say({ t: 'create', build: 'a', speaks });
    expect(other.got).toEqual([{ t: 'error', code: 'version', build: 'b' }]);
  }
  const same = device('home');
  same.say({ t: 'create' });
  expect(same.got[0]).toMatchObject({ t: 'joined' });
});

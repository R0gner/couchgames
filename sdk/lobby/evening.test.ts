import { expect, test } from 'vitest';
import { fromLobby, type Description, type LobbyMessage } from '../contract';
import { result, ROTBOX } from '../examples';
import { Evening, type Settings } from './evening';

const PHONES: Description = { ...ROTBOX, id: 'quiz', players: { min: 2, max: 3 }, modes: { couch: { inputs: ['phone'] } } };

/** An evening, and games that answer in it. What they are told went through the check of the contract. */
function evening(description: Description, settings: Settings = {}) {
  const told: Record<string, LobbyMessage[]> = {};
  const e = new Evening(description, settings, (device, m) => {
    const read = fromLobby({ couchgames: 1, ...m });
    expect(read, `${m.t} is right`).not.toBeNull();
    (told[device] ??= []).push(read!);
  }, () => undefined);
  const game = (device: string, message: object) => e.heard(device, { couchgames: 1, ...message });
  const hello = (...devices: string[]) => { for (const d of devices) { e.loaded(d); game(d, { t: 'hello', contract: 1 }); } };
  const last = <T extends LobbyMessage['t']>(device: string, t: T) => told[device]?.filter((m) => m.t === t).slice(-1)[0] as Extract<LobbyMessage, { t: T }> | undefined;
  const seconds = (n: number) => { for (let i = 0; i < n; i++) e.tick(); };
  return { e, told, game, hello, last, seconds, problems: () => e.problems.map((p) => `${p.device}: ${p.text}`) };
}

test('on the couch controllers sit at the screen, and everybody with a phone has a page of their own', () => {
  const both: Description = { ...ROTBOX, modes: { couch: { inputs: ['controller', 'keyboard', 'phone'] } } };
  const { e, hello, last } = evening(both, { people: [{ name: 'Ada', input: 'keyboard' }, { name: 'Ben', input: 'controller', pad: 2 }, { name: 'Cem', input: 'controller' }, { name: 'Dora', input: 'phone', language: 'de' }], shared: 'de' });
  e.begin();
  expect(e.devices.map((d) => [d.id, d.role])).toEqual([['screen', 'screen'], ['p4', 'phone']]);
  hello('screen', 'p4');
  expect(last('screen', 'start')).toMatchObject({ role: 'screen', language: 'de', shared: 'de', seats: [{ input: 'keyboard' }, { input: 'controller', pad: 2 }, { input: 'controller', pad: null }] });
  expect(last('p4', 'start')).toMatchObject({ role: 'phone', seats: [{ person: 'p4', input: 'phone' }], group: { host: 'p1' } });
  expect(e.press('Cem', { buttons: [1] })).toBe(true);
  expect(last('screen', 'pad')).toMatchObject({ person: 'p3', buttons: [1, ...Array(16).fill(0)], axes: [0, 0, 0, 0] });
  // A real one is not told, the game asks the browser
  expect(e.press('Ben', { buttons: [1] })).toBe(false);
});

test('on their own devices several can share one, and somebody who comes back has the same key', () => {
  const { e, hello, last } = evening(ROTBOX, { mode: 'own', people: [{ name: 'Ada', input: 'controller' }, { name: 'Ben', input: 'keyboard', with: 'Ada' }, { name: 'Cem', input: 'touch' }] });
  e.begin();
  hello('p1', 'p3');
  expect(last('p1', 'start')!.seats.map((s) => s.person)).toEqual(['p1', 'p2']);
  const key = last('p3', 'start')!.seats[0]!.key;
  e.leave('Cem');
  expect(e.devices.map((d) => d.id)).toEqual(['p1']);
  expect(last('p1', 'group')!.group.people).toHaveLength(2);
  e.enter('Cem');
  hello('p3');
  expect(last('p3', 'start')!.seats[0]!.key).toBe(key);
  // To another device in the middle of it
  e.change('Ben', { input: 'keyboard', with: 'Cem' });
  expect(last('p3', 'group')!.seats.map((s) => s.person)).toEqual(['p2', 'p3']);
  expect(last('p1', 'group')!.seats.map((s) => s.person)).toEqual(['p1']);
});

test('nobody is in the game for whom there is no place, and it says why', () => {
  const { e } = evening(PHONES, { people: [{ name: 'Ada' }] });
  expect(() => e.begin()).toThrow('needs 2 people');
  e.join({ name: 'Ben' });
  e.begin();
  expect(e.join({ name: 'Cem' }).inside).toBe(true);
  expect(e.join({ name: 'Dora' })).toMatchObject({ inside: false, why: 'the game is for 3 at most' });
  e.leave('Cem');
  expect(e.join({ name: 'Emil', input: 'keyboard' }).why).toContain('cannot be played with keyboard');
  expect(e.enter('Dora')).toBe(true);
  expect(() => e.join({ name: 'Dora' })).toThrow('already');
  // More than fit: the host is in, and as many as there is room for
  const many = evening({ ...PHONES, players: { min: 1, max: 1 } }, { people: [{ name: 'Ada' }, { name: 'Ben' }] });
  many.e.makeHost('Ben');
  many.e.begin();
  expect(many.e.members.map((m) => m.inside)).toEqual([false, true]);
});

test('every change is told once, with a higher revision, and the host moves on', () => {
  const { e, hello, told, last, seconds } = evening(PHONES);
  e.begin();
  hello('screen');
  const before = last('screen', 'start')!.group.revision;
  e.here('Ada', false);
  expect(last('screen', 'group')!.group).toMatchObject({ revision: before + 1, host: 'p1', people: [{ here: false }, { here: true }] });
  e.here('Ada', false);
  expect(told.screen!.filter((m) => m.t === 'group')).toHaveLength(1);
  seconds(20);
  expect(last('screen', 'group')!.group.host).toBe('p2');
  e.leave('Ben');
  expect(last('screen', 'group')!.group.host).toBe('p1');
  e.leave('Ada');
  expect(e.visit).toBeNull();
  expect(e.devices).toEqual([]);
});

test('who leaves: the lobby asks the host and the screen, and nobody twice', () => {
  const { e, game, hello, last } = evening(PHONES, { people: [{ name: 'Ada' }, { name: 'Ben' }, { name: 'Cem' }] });
  e.begin();
  hello('screen', 'p1', 'p2', 'p3');
  game('p1', { t: 'leave' });
  expect(e.device('Ada').asking).toBe('who');
  expect(last('p1', 'pause')!.on).toBe(true);
  e.choose('p1', 'stay');
  expect(last('p1', 'pause')!.on).toBe(false);
  // Only the host can do it for all
  game('p2', { t: 'leave', who: 'everybody' });
  expect(e.members.map((m) => m.inside)).toEqual([true, false, true]);
  game('screen', { t: 'leave' });
  expect(e.device('screen').asking).toBe('everybody');
  e.choose('screen', 'stay');
  game('p1', { t: 'leave', who: 'everybody' });
  expect(e.visit).toBeNull();
});

test('while no match is running nobody is asked: the host and the screen take everybody along', () => {
  for (const device of ['p1', 'screen']) {
    const { e, game, hello } = evening(PHONES, { people: [{ name: 'Ada' }, { name: 'Ben' }, { name: 'Cem' }] });
    e.begin();
    hello('screen', 'p1', 'p2', 'p3');
    for (const d of ['screen', 'p1', 'p2', 'p3']) game(d, { t: 'playing', on: false });
    // Anybody else still leaves alone
    game('p2', { t: 'leave' });
    expect(e.members.map((m) => m.inside)).toEqual([true, false, true]);
    game(device, { t: 'leave' });
    expect(e.visit).toBeNull();
  }
  // A match has begun, or the page was loaded again and has not said anything yet
  for (const again of [(d: string, g: ReturnType<typeof evening>) => g.game(d, { t: 'playing', on: true }), (d: string, g: ReturnType<typeof evening>) => g.hello(d)]) {
    const g = evening(PHONES, { people: [{ name: 'Ada' }, { name: 'Ben' }] });
    g.e.begin();
    g.hello('screen', 'p1', 'p2');
    g.game('p1', { t: 'playing', on: false });
    again('p1', g);
    g.game('p1', { t: 'leave' });
    expect(g.e.device('Ada').asking).toBe('who');
  }
});

test('what breaks the contract is written down', () => {
  const { e, game, hello, problems } = evening(PHONES);
  e.begin();
  game('screen', { t: 'ready' });
  hello('screen', 'p1', 'p2');
  e.heard('screen', { hot: 'reload' });
  const r = result();
  game('screen', { t: 'result', ...r });
  game('p1', { t: 'result', ...r, winners: ['p1'] });
  expect(e.results).toHaveLength(1);
  expect(e.results[0]!.devices).toEqual(['screen', 'p1']);
  game('p2', { t: 'result', ...r, points: { p1: 299, p2: 0 } });
  game('screen', { t: 'result', ...r, points: { p1: 1, p2: 0 } });
  game('screen', { t: 'result', ...r, match: 'x', points: { p1: 3, p9: 0 } });
  game('screen', { t: 'result', ...r, match: 'y', points: { p1: 301, p2: 0 } });
  game('screen', { t: 'leave', who: 'all' });
  game('screen', { t: 'dance' });
  game('screen', { t: 'hello', contract: 1 });
  game('screen', { t: 'hello', contract: 1 });
  expect(problems()).toEqual([
    'screen: ready came before hello was answered with start',
    'p2: result m-1: is not the same as from screen',
    'screen: result m-1: came again with something else, every match needs an id of its own',
    'screen: result x: nobody has the id p9',
    'screen: result: points have to be between 0 and 100 for each round, here 300',
    'screen: leave: who is "all", it has to be me or everybody',
    'screen: the message "dance" is not in the contract, the lobby ignores it',
    'screen: hello came twice from the same page: call connect() once',
  ]);
});

test('a page that loads itself again is told everything anew, with the same visit', () => {
  const { e, hello, last, problems } = evening(PHONES);
  e.begin();
  hello('p1');
  const { visit, seats } = last('p1', 'start')!;
  e.join({ name: 'Cem' });
  hello('p1');
  hello('p1');
  expect(last('p1', 'start')).toMatchObject({ visit, seats });
  expect(last('p1', 'start')!.group.people).toHaveLength(3);
  expect(problems()).toEqual([]);
  // The next visit is another one, and nobody is known from before
  e.end();
  e.begin();
  hello('p1');
  expect(last('p1', 'start')!.visit).not.toBe(visit);
  expect(last('p1', 'start')!.seats[0]!.key).not.toBe(seats[0]!.key);
});

test('a game that says nothing is noticed at every step, a phone that sleeps is not', () => {
  const { e, game, hello, seconds, problems, told } = evening(PHONES);
  e.begin();
  hello('p1', 'p2');
  game('p1', { t: 'ready' });
  e.here('Ben', false);
  seconds(16);
  expect(problems()).toEqual(['screen: no hello for 15 seconds: is connect() called right at the start, and may the lobby show the page (frame-ancestors, X-Frame-Options)?', 'p1: no pong for 15 seconds: the page hangs, or a debugger has stopped it']);
  expect(told.p1!.filter((m) => m.t === 'ping')).toHaveLength(3);
  expect(e.device('p1').stuck).toBe(true);
  game('p1', { t: 'pong' });
  expect(e.device('p1').stuck).toBe(false);
  hello('screen');
  seconds(31);
  expect(problems().filter((p) => p.includes('no ready'))).toHaveLength(1);
});

test('the other mode and other languages begin a new evening with the same people', () => {
  const { e, hello, last } = evening(ROTBOX, { people: [{ name: 'Ada', input: 'keyboard' }, { name: 'Ben' }] });
  e.begin();
  e.setMode('own');
  expect(e.visit).toBeNull();
  e.setLanguages('de', 'en');
  e.begin();
  expect(e.devices.map((d) => d.id)).toEqual(['p1', 'p2']);
  hello('p2');
  expect(last('p2', 'start')).toMatchObject({ mode: 'own', role: 'own', language: 'de', shared: 'en', seats: [{ input: 'controller', pad: null }] });
});

test('somebody who is still choosing their figure on the phone that is their controller', () => {
  const { e, told, hello, last } = evening(ROTBOX, { people: [{ name: 'Ada', input: 'controller', pad: 0 }] });
  e.begin();
  hello('screen');
  e.join({ name: 'Ben', input: 'controller', choosing: true });
  expect(last('screen', 'group')!.group.people.map((p) => p.choosing)).toEqual([undefined, true]);
  expect(e.press('Ben', { buttons: [1] })).toBe(true);
  expect(last('screen', 'pad')).toBeUndefined();
  const { revision } = last('screen', 'group')!.group;
  e.choosing('Ben', false);
  expect(last('screen', 'group')!.group.revision).toBe(revision + 1);
  expect(last('screen', 'group')!.group.people.some((p) => 'choosing' in p)).toBe(false);
  e.press('Ben', { buttons: [1] });
  expect(last('screen', 'pad')).toMatchObject({ person: 'p2' });
  // A real controller is in the hands of its owner, whatever the phone shows
  const before = told.screen!.length;
  e.choosing('Ada', true);
  expect(told.screen!).toHaveLength(before);
});

test('a real controller that only the lobby can read, as in Firefox', () => {
  const XBOX = '045e-02ea-Xbox', { e, hello, last } = evening(ROTBOX, { people: [{ name: 'Ada', input: 'controller', padId: XBOX }, { name: 'Ben', input: 'controller', pad: 0, padId: XBOX }, { name: 'Cem', input: 'controller' }] });
  e.begin();
  hello('screen');
  expect(last('screen', 'start')).toMatchObject({ seats: [{ pad: null, padId: XBOX }, { pad: 0, padId: XBOX }, { pad: null }] });
  expect(e.press('Ada', { buttons: [1] })).toBe(true);
  expect(last('screen', 'pad')).toMatchObject({ person: 'p1', buttons: [1, ...Array(16).fill(0)] });
  // It is unplugged, and that is something else than a controller with nothing pressed
  e.here('Ada', false);
  expect(last('screen', 'pad')).toMatchObject({ person: 'p1', buttons: [], axes: [] });
  e.here('Ada', true);
  expect(last('screen', 'pad')).toMatchObject({ person: 'p1', buttons: Array(17).fill(0) });
  // With the phone instead
  e.change('Ada', { input: 'controller' });
  expect(e.seats('screen')[0]).not.toHaveProperty('padId');
});

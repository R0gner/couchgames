import { expect, test, vi } from 'vitest';
import { MOST_AT_ONCE, Puzzle, frame, pieces, read, unwrap, wrap, type Bytes, type ToDevice } from './frames';
import { NUMBERS } from './hosting';
import type { Line } from './room';
import { Rooms, type Connection } from './rooms';
import { Counting, Device, World, rulesOf } from './testing/world';

const about = { score: 50, hidden: false, direct: true };
class Page implements Line {
  backlog = 0;
  over = false;
  readonly got: ToDevice[] = [];
  readonly frames: Bytes[] = [];
  readonly connection: Connection;
  constructor(readonly rooms: Rooms, address = '', readonly at = 0) { this.connection = rooms.connect(this, address, at); }
  send(data: string | Bytes): void { if (typeof data === 'string') this.got.push(JSON.parse(data) as ToDevice); else this.frames.push(data); }
  close(): void { this.over = true; }
  say(message: object, now = this.at): boolean { return this.connection.message(JSON.stringify(message), now); }
  enter(into: object, build = 'x'): this { this.say({ t: 'enter', build, into, hello: null, about }); return this; }
  last<T extends ToDevice['t']>(t: T): Extract<ToDevice, { t: T }> | undefined { return this.got.filter((m) => m.t === t).pop() as Extract<ToDevice, { t: T }> | undefined; }
}
let count = 0;
const rooms = (numbers = {}, broken?: () => boolean) => new Rooms(rulesOf(broken), { build: 'x', most: 6, random: () => (count = (count * 7 + 3) % 1009) / 1009, numbers });

test('a room has a code, whoever types it comes in, however it is written', () => {
  const all = rooms(), a = new Page(all).enter({ create: true }), { code, place } = a.last('welcome')!;
  expect(code).toMatch(/^[A-Z]{4}$/);
  const b = new Page(all).enter({ code: ` ${code.toLowerCase()} ` });
  expect([place, b.last('welcome')!.place, b.last('welcome')!.code]).toEqual([1, 2, code]);
  expect(b.last('welcome')!.token).not.toBe(a.last('welcome')!.token);
});
test('a room with a secret name has no code', () => {
  const all = rooms(), name = 'a-name-that-nobody-guesses', a = new Page(all).enter({ name }), b = new Page(all).enter({ name });
  expect([a, b].map((p) => [p.last('welcome')!.code, p.last('welcome')!.place])).toEqual([['', 1], ['', 2]]);
  expect(new Page(all).enter({ code: `name ${name}` }).last('error')!.code).toBe('notFound');
  expect(new Page(all).enter({ name: 'short' }).last('error')!.code).toBe('notFound');
});
test('after a new start of the server everybody meets again under the same code, but only whoever has been there opens it', () => {
  const all = rooms(), enter = (into: object, address = '203.0.113.1') => new Page(all, address).enter(into);
  expect(enter({ code: 'ABCD' }).last('error')!.code).toBe('notFound');
  const a = enter({ code: 'abcd', again: true }).last('welcome')!, b = enter({ code: 'ABCD', again: true }).last('welcome')!, c = enter({ code: 'ABCD' }).last('welcome')!;
  expect([a, b, c].map((w) => [w.code, w.place])).toEqual([['ABCD', 1], ['ABCD', 2], ['ABCD', 3]]);
  for (const code of ['', 'ABC', 'O0I1']) expect(enter({ code, again: true }).last('error')!.code, code).toBe('notFound');
  // It counts like any other code that is not there, and like any other room that is opened
  const codes = Array.from({ length: 30 }, (_, i) => `ZZ${'ABCDEF'[i % 6]}${'ABCDE'[Math.floor(i / 6)]}`);
  for (const code of codes) enter({ code, again: true }, '203.0.113.2');
  expect(enter({ code: 'YYYY', again: true }, '203.0.113.2').last('error')!.code).toBe('busy');
  expect(all.size).toBeLessThanOrEqual(6);
});
test('who cannot come in is told why', () => {
  const all = rooms(), a = new Page(all).enter({ create: true }), { code } = a.last('welcome')!;
  expect(new Page(all).enter({ code }, 'old').last('error')!.code).toBe('version');
  for (let i = 0; i < 7; i++) new Page(all).enter({ code });
  expect(new Page(all).enter({ code }).last('error')!.code).toBe('full');
  const back = new Page(all);
  back.say({ t: 'back', build: 'x', token: 'nobody', about, change: 0 });
  expect(back.last('error')!.code).toBe('lost');
});
test('one address has so many rooms and so many wrong codes', () => {
  const all = rooms(), pages = Array.from({ length: 6 }, () => new Page(all, '84.1.2.3').enter({ create: true }));
  expect(pages.map((p) => p.last('error')?.code)).toEqual([undefined, undefined, undefined, undefined, undefined, 'busy']);
  const { code } = pages[0]!.last('welcome')!, letters = 'ABCDEFGHJKLMNPRSTUVWXYZ';
  for (let i = 0; i < 40; i++) new Page(all, '84.9.9.9').enter({ code: `ZZ${letters[i % 23]!}${letters[Math.floor(i / 23)]!}` });
  expect(new Page(all, '84.9.9.9').enter({ code }).last('error')!.code).toBe('busy');
  expect(new Page(all, '84.8.8.8').enter({ code }).last('welcome')).toBeDefined();
});
test('what comes from outside is limited', () => {
  const a = new Page(rooms()).enter({ create: true });
  expect(a.connection.message(new Uint8Array(MOST_AT_ONCE + 1), 0)).toBe(false);
  expect(a.connection.message('{"t":', 0)).toBe(false);
  let many = 0;
  while (many < 10_000 && a.say({ t: 'ping', at: 0, way: null })) many++;
  expect(many).toBeLessThan(2000);
  expect(a.say({ t: 'ping', at: 0, way: null }, 10_000)).toBe(true);
});
test('nonsense does nothing', () => {
  const all = rooms(), a = new Page(all).enter({ create: true }), room = all.find(a.last('welcome')!.code)!;
  for (const m of [{ t: 'line' }, { t: 'line', of: 1, to: 1, ms: -1 }, { t: 'signal', to: 1 }, { t: 'signal', to: 7, data: 1 }, { t: 'confirm', change: 'x' }, { t: 'way' }, { t: 'ping', way: 'x' }, { t: 'constructor' }, { t: 'enter' }]) expect(a.say(m)).toBe(true);
  for (const bytes of [new Uint8Array(0), new Uint8Array(5), new Uint8Array(20).fill(255), pieces(1, new Uint8Array(3), true)[0]!]) expect(a.connection.message(bytes, 0)).toBe(true);
  all.turn(20);
  expect([room.host, room.change, room.dead]).toEqual([0, 1, false]);
});

/** One device alone, whose page computes */
function computing(broken?: () => boolean): { all: Rooms; a: Page; change: number; now: number } {
  const all = rooms({ good: 0 }, broken), a = new Page(all).enter({ create: true });
  all.turn(100);
  const { change } = read(a.frames[a.frames.length - 1]!)!;
  a.say({ t: 'confirm', change }, 150);
  expect(a.last('change')).toEqual({ t: 'change', change, host: 1, done: 0 });
  return { all, a, change, now: 150 };
}
const stateOf = (time: number, done: [number, number][] = [[1, 0]], playing = true) => {
  const game = new Counting({ send: () => undefined, backlog: () => 0 });
  Object.assign(game, { time, places: done.map(([p]) => p) });
  return wrap({ time, playing, done: new Map(done) }, game.save());
};
const give = (p: Page, change: number, state: Bytes, last: boolean, now: number): void => { for (const piece of pieces(change, state, last)) p.connection.message(piece, now); };

test('a state is only taken from the page that computes, and only if it is one', () => {
  const { all, a, change } = computing(), room = all.find(a.last('welcome')!.code)!, b = new Page(all, '', 200).enter({ code: room.code });
  give(b, change, stateOf(9999), true, 210);
  expect(room.host).toBe(1);
  give(a, change - 1, stateOf(9999), true, 220);
  give(a, change, new Uint8Array(50), true, 230);
  expect(room.host).toBe(1);
  give(a, change, stateOf(40), true, 240);
  expect([room.host, a.last('change')!.host]).toEqual([0, 0]);
  expect(new TextDecoder().decode(a.frames[a.frames.length - 1]!)).toContain('here 40');
  expect(b.last('welcome')!.place).toBe(2);
});
test('a state that the game cannot load costs only its own room', () => {
  const silent = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  let broken = false;
  const { all, a, change } = computing(() => broken), other = new Page(all).enter({ create: true });
  broken = true;
  give(a, change, stateOf(40), true, 200);
  expect([a.last('error')!.code, a.over]).toEqual(['broken', true]);
  all.turn(300);
  expect([all.size, other.over]).toEqual([1, false]);
  silent.mockRestore();
});
test('a page that computes says whether somebody plays, but not for ever', () => {
  const { all, a, change } = computing();
  expect(all.playing(200)).toBe(1);
  give(a, change, stateOf(40, [[1, 0]], false), false, 300);
  expect(all.playing(300)).toBe(0);
  give(a, change, stateOf(50), false, 700);
  expect([all.playing(700), all.playing(13 * 3_600_000)]).toEqual([1, 0]);
});
test('a page that was loaded again is told only by the server which of its messages are dealt with', () => {
  const { all, a, change } = computing(), { code } = a.last('welcome')!, b = new Page(all, '', 200).enter({ code });
  give(a, change, stateOf(40), true, 220);
  all.turn(300);
  const line = { t: 'line', of: 2, to: 1, ms: 1 };
  // The second one gets a direct line, and the page of the first one computes for both
  for (let now = 320; now < 400; now += 10) { b.say({ t: 'ping', at: 0, way: 40 }, now); b.say(line, now); }
  let now = 400;
  const room = all.find(code)!;
  for (; room.host === 0 && now < 20_000; now += 50) {
    all.turn(now);
    const offer = read(a.frames[a.frames.length - 1]!)!;
    if (offer.t === 'state' && offer.change > room.change) a.say({ t: 'confirm', change: offer.change }, now);
    b.say({ t: 'ping', at: 0, way: 40 }, now);
  }
  expect(room.host).toBe(1);
  give(a, room.change, stateOf(100, [[1, 0], [2, 15]]), false, now);
  const again = new Page(all, '', now);
  again.say({ t: 'back', build: 'x', token: b.last('welcome')!.token, about, change: 0 }, now);
  expect([again.last('welcome')!.place, again.last('change')]).toEqual([2, undefined]);
  give(a, room.change, stateOf(110, [[1, 0], [2, 16]]), true, now + 50);
  expect(again.last('change')!).toMatchObject({ host: 0, done: 16 });
});
test('another page with the same token takes the place, and the old one is told so', () => {
  const all = rooms(), a = new Page(all).enter({ create: true }), b = new Page(all);
  b.say({ t: 'back', build: 'x', token: a.last('welcome')!.token, about, change: 0 });
  expect([a.last('error')!.code, a.over, b.last('welcome')!.place]).toEqual(['moved', true, 1]);
  a.connection.closed(10);
  expect(all.find(b.last('welcome')!.code)!.connected).toBe(true);
});
test('an empty room waits, and is gone then', () => {
  const all = rooms({ empty: 1000 }), a = new Page(all).enter({ create: true });
  a.connection.closed(100);
  all.turn(1000);
  expect(all.size).toBe(1);
  all.turn(1200);
  expect(all.size).toBe(0);
});

test('what goes over the lines comes out as it went in', () => {
  expect(read(frame(7, 3, 'grüße', true))).toEqual({ t: 'data', change: 7, n: 3, data: 'grüße', quick: true });
  expect(read(frame(2 ** 32 - 1, 0, new Uint8Array([1, 2])))).toMatchObject({ change: 2 ** 32 - 1, data: new Uint8Array([1, 2]), quick: false });
  expect(() => frame(1, 1, 'x'.repeat(20_000))).toThrow(/20000 bytes/);
  const state = Uint8Array.from({ length: 50_000 }, (_, i) => i % 251), puzzle = new Puzzle(60_000);
  const parts = pieces(4, state, false).map((p) => read(p)!), whole = parts.map((p) => (p.t === 'state' ? puzzle.add(p) : null));
  expect([parts.length, whole.slice(0, -1), whole[3]]).toEqual([4, [null, null, null], state]);
  const small = new Puzzle(40_000);
  expect(parts.map((p) => (p.t === 'state' ? small.add(p) : 0))).toEqual([null, null, null, null]);
  expect(parts.slice(1).map((p) => (p.t === 'state' ? puzzle.add(p) : 0))).toEqual([null, null, null]);
});
test('a state without a proper head is none', () => {
  const good = wrap({ time: 5, playing: true, done: new Map([[1, 2]]) }, new Uint8Array([9]));
  expect(unwrap(good)).toEqual({ time: 5, playing: true, done: new Map([[1, 2]]), game: new Uint8Array([9]) });
  const head = (text: string): Bytes => { const b = new TextEncoder().encode(text), out = new Uint8Array(4 + b.length); out[3] = b.length; out.set(b, 4); return out; };
  for (const bad of ['', '5', 'null', '[1,true]', '[-1,true,[]]', '[1,1,[]]', '[1,true,[[1]]]', '[1,true,[["a",1]]]']) expect([bad, unwrap(head(bad))]).toEqual([bad, null]);
  expect(unwrap(new Uint8Array([255, 255, 255, 255, 1]))).toBe(null);
});

test('two in one network: the page computes within seconds, and the way gets short', () => {
  const world = new World(1), a = world.add(new Device('a', true, 50, 30)), b = new Device('b', true, 0, 30);
  world.run(500);
  world.add(b);
  world.run(NUMBERS.good + 4000);
  expect([a.session!.computes, b.session!.computes, a.session!.way]).toEqual(['me', 'page', 0]);
  expect(b.session!.way!).toBeLessThanOrEqual(30);
});

/** Three in one network. Stops in the moment in which the server has given its state to the page of the first one, or right after a page computes. */
function three(until: 'given' | 'computed'): { world: World; a: Device; b: Device; c: Device; places(): number[] } {
  const world = new World(1), [a, b, c] = [new Device('a', true, 50, 30), new Device('b', true, 0, 30), new Device('c', true, 0, 40)] as const;
  world.add(a);
  world.run(500);
  world.add(b);
  world.add(c);
  for (let i = 0; i < 2000 && !(world.room && world.devices.every((d) => d.session?.place) && (until === 'given' ? world.room.handover : world.room.host)); i++) world.step();
  expect([world.room!.handover, !!world.room!.host]).toEqual([until === 'given', until === 'computed']);
  const placesOf = (one: unknown): number[] | undefined => (one as { runner: { game: Counting } | null } | null)?.runner?.game.places;
  return { world, a, b, c, places: () => (placesOf(world.room) ?? placesOf(a.session) ?? []).slice().sort() };
}
const moments = Array.from({ length: 13 }, (_, i) => i * 10);

test('whoever leaves in the very moment in which a page takes over is not in its game', () => {
  for (const ms of moments) {
    const { world, a, b, c, places } = three('given'), staying = [a.session!.place, b.session!.place];
    world.run(ms);
    c.session!.leave();
    c.session = null;
    world.run(1500);
    expect([ms, places()]).toEqual([ms, staying]);
  }
});

test('whoever comes in, hides or switches direct lines off in this moment is in the game, and one computes', () => {
  const happens: Record<string, (d: Device, world: World) => void> = {
    comes: (_, world) => { world.add(new Device('d', false, 0, 20)); },
    hides: (d) => { d.hidden = true; d.session!.setHidden(true); },
    switches: (d) => d.session!.allowDirect(false),
  };
  for (const [what, happen] of Object.entries(happens)) for (const who of ['a', 'c'] as const) for (const ms of moments) {
    const all = three('given'), { world, places } = all;
    world.run(ms);
    happen(all[who], world);
    world.run(1500);
    const there = world.devices.map((d) => d.session!), all4 = there.map((s) => s.place).sort();
    // Only a device in the background that does not compute itself leaves everything as it is
    expect([what, who, ms, places(), !!world.room!.host, there.map((s) => s.status)]).toEqual([what, who, ms, all4, what === 'hides' && who === 'c', there.map(() => 'on')]);
  }
});

test('whoever leaves while the page that computes has no line to the server is not in its game any more when it is back', () => {
  const { world, a, b, c, places } = three('computed');
  world.run(1000);
  world.dropLine(a);
  world.run(50);
  for (const d of [b, c]) { d.session!.leave(); d.session = null; }
  world.run(3000);
  expect([a.session!.computes, places()]).toEqual(['me', [a.session!.place]]);
});

test('whatever a page that was loaded again says at once arrives, although a page computes and is asked first', () => {
  for (const ms of moments) {
    const { world, a, c } = three('computed'), others = new Set(world.devices.map((d) => d.page));
    world.run(1000 + ms * 3);
    // On their way when the page is loaded again
    for (let i = 0; i < 5; i++) world.send(c);
    world.run(20);
    world.shut(c, false);
    world.open(c);
    for (let i = 0; i < 3; i++) world.send(c);
    world.run(4000);
    const { counts } = ((world.room as unknown as { runner: { game: Counting } | null }).runner ?? (a.session as unknown as { runner: { game: Counting } }).runner).game;
    expect(others.has(c.page)).toBe(false);
    expect([ms, counts[c.page]]).toEqual([ms, 3]);
  }
});

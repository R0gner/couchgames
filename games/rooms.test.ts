/** Our games in the engine: what they say about themselves is true, and a visit goes on over a restart. */
import { existsSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { COLORS } from '../frame/colors';
import { hash } from '../frame/hash';
import { known, pieces, remember } from '../frame/client/known';
import { FIGURES } from '../frame/look';
import { checkDescription, problemsOfResult, type Start } from '../sdk/contract';
import type { ToPage } from '../sdk/rounds/protocol';
import { Room, type SavedRoom } from '../sdk/rounds/room';
import { rounds } from './index';
import { gameTexts as de } from './texts/de';
import { gameTexts as en } from './texts/en';

type State = Extract<ToPage, { t: 'state' }>;
const IDS = Object.keys(rounds) as (keyof typeof de)[];

test.each(IDS)('%s has a page, and its description is right and says the same as the lobby and the rules', (id) => {
  const at = (name: string) => new URL(`./${id}/${name}`, import.meta.url);
  const { description, problems } = checkDescription(JSON.parse(readFileSync(at('couchgame.json'), 'utf8')));
  expect(problems).toEqual([]);
  expect(description).toMatchObject({ id, name: { de: de[id].name, en: en[id].name }, about: { de: de[id].about, en: en[id].about }, players: rounds[id]!.game.players });
  for (const file of ['index.html', 'main.ts', description!.icon]) expect(existsSync(at(file)), file).toBe(true);
});

const NAMES = ['Max', 'Ute', 'Papa'], VALUES: unknown[] = [450, 1955, 64, 'DE', 'Kuchen', { lat: 50, lon: 8 }];
/** Two matches in one visit, with a TV and three phones */
function play(id: string, restarts: readonly number[]) {
  let now = Date.UTC(2026, 11, 26), seed = 5;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const people = NAMES.map((name, i) => ({ id: `p${i + 1}`, name, color: COLORS[i]!, figure: FIGURES[i]!, picture: 'data:image/none', here: true })), last = new Map<string, string>(), results = new Map<string, State['result']>();
  let room = new Room('visit-0123456789abcdef', rounds[id]!, 'de', now, random), links = new Map<string, { send(m: string): void }>();
  const enter = () => {
    links = new Map();
    for (const [i, name] of ['tv', ...NAMES].entries()) {
      const link = { send: (m: string) => { if (m.startsWith('{"t":"state"') && links.get(name) === link) last.set(name, m); } };
      links.set(name, link);
      const start: Start = { t: 'start', visit: room.visit, enter: 'menu', mode: 'couch', role: i ? 'phone' : 'screen', group: { revision: 1, host: 'p1', people }, seats: i ? [{ person: `p${i}`, key: `key-${name}-0123456789`, input: 'phone' }] : [], language: 'de', shared: 'de' };
      expect(room.enter(link, start, now)).toBeNull();
    }
  };
  enter();
  const shown: string[] = [], say = (i: number, move: unknown) => room.message(links.get(NAMES[i]!)!, { t: 'move', person: `p${i + 1}`, move }, now);
  const begin = (option?: unknown) => room.message(links.get('Max')!, { t: 'start', option }, now);
  begin({ length: id === 'bluff' ? 5 : 10, rounds: 3, limit: 60 });
  for (let step = 0; step < 9000 && results.size < 2; step++) {
    const i = step % 3;
    if (step % 7 === 0) {
      for (const value of VALUES) say(i, { t: 'guess', value });
      say(i, { t: 'lie', text: `Kuchen ${i}` });
      for (const x of [0, 1, 2]) say(i, { t: 'choose', id: x });
      for (const n of [1, 2, 3]) { for (const nth of [1, 2, 3]) say(i, { t: 'rate', n, nth, value: 3 + i }); say(i, { t: 'paint', n, seq: step + 1, from: 0, strokes: [{ c: i, b: 1, p: [450, 64, 10 * i, step % 900] }] }); }
      say(i, { t: 'done' });
    }
    if (restarts.includes(step)) {
      const saved = JSON.parse(JSON.stringify(room.save())) as SavedRoom, before = new Map(last);
      now += 600_000;
      room = Room.restore(saved, rounds, now, random, 600_000, true);
      last.clear();
      enter();
      expect(last).toEqual(before);
    }
    room.tick((now += 250));
    shown.push(['tv', ...NAMES].map((n) => last.get(n)).join('\n'));
    const { result } = JSON.parse(last.get('tv')!) as State;
    if (result && !results.has(result.match)) { results.set(result.match, result); if (results.size < 2) begin(); }
  }
  return { shown, results: Array.from(results.values()), last: JSON.parse(last.get('tv')!) as State };
}

test.each(IDS)('%s: two matches in one visit, and a restart in between changes nothing', (id) => {
  const without = play(id, []), again = play(id, Array.from({ length: 200 }, (_, i) => 5 + i * 23));
  expect(without.results).toHaveLength(2);
  // Whoever only draws one line may get nothing for it, and nobody wins with nothing
  for (const r of without.results) { expect(problemsOfResult(r)).toEqual([]); expect(r!.rounds).toBe({ guess: 10, bluff: 5, painter: 3, recall: 3 }[id as string]); expect(r!.winners.length > 0).toBe(Object.values(r!.points).some((p) => p > 0)); }
  const sum = (p: string) => without.results.reduce((n, r) => n + (r!.points[p] ?? 0), 0);
  expect(without.last.session.players.map((p) => p.points)).toEqual(['p1', 'p2', 'p3'].map(sum));
  expect(again.shown.findIndex((s, i) => s !== without.shown[i])).toBe(-1);
});

/** One match alone on a phone, without a TV, and what comes in it. The room is new, as on another evening. */
function evening(id: string, now: number, random: () => number): string[] {
  const came: string[] = [], people = [{ id: 'p1', name: 'Papa', color: COLORS[0]!, figure: FIGURES[0]!, picture: 'data:image/none', here: true }];
  const room = new Room('visit-0123456789abcdef', rounds[id]!, 'de', now, random);
  let last = null as unknown as State;
  const link = { send: (text: string) => {
    const m = JSON.parse(text) as ToPage;
    if (m.t === 'state') last = m;
    if (m.t === 'seen') { came.push(...m.names); remember(m.names, m.day); }
  } };
  expect(room.enter(link, { t: 'start', visit: room.visit, enter: 'menu', mode: 'own', role: 'own', group: { revision: 1, host: 'p1', people }, seats: [{ person: 'p1', key: 'key-of-papa-0123456789', input: 'touch' }], language: 'de', shared: 'de' }, now)).toBeNull();
  for (const days of pieces(known(), 7)) room.message(link, { t: 'known', days }, now);
  room.message(link, { t: 'start', option: { length: 15, limit: 30, kinds: ['number', 'year', 'place', 'word'] } }, now);
  for (let step = 0; step < 9000 && !last.result; step++) room.tick((now += 250));
  expect(last.result).not.toBeNull();
  return came;
}

test('one game every evening, and in the next one everything is new', () => {
  let seed = 5;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, all: string[] = [];
  for (let day = 0; day < 20; day++) {
    const came = evening('guess', Date.UTC(2026, 11, 26 + day), random);
    expect(came).toHaveLength(15);
    all.push(...came);
  }
  expect(new Set(all).size).toBe(300);
  expect(Object.keys(known())).toHaveLength(300);
});

test('the names that devices remember are different for everything in every game, and all of them fit into the messages', () => {
  const all = Object.values(rounds).flatMap((r) => Array.from(r.known.values()));
  expect(all.length).toBeGreaterThan(1500);
  expect(new Set(all.map(hash)).size).toBe(all.length);
  for (const { known: names } of Object.values(rounds)) for (const [name, id] of names) expect(name).toBe(hash(id));
  const days = pieces(Object.fromEntries(Array.from({ length: 5000 }, (_, i) => [`${'x'.repeat(13)}${i}`, 20_000])));
  expect(days.map((d) => Object.keys(d).length)).toEqual([2000, 2000, 1000]);
  for (const d of days) expect(JSON.stringify({ t: 'known', days: d }).length).toBeLessThan(65_536);
});

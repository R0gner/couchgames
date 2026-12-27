/** Some look at the picture for all, others have everything on their own device: who gets what (#33) */
import { describe, expect, test } from 'vitest';
import type { Description } from '../sdk/contract';
import { companyOf, type Company, type Device, type Held, type Member } from './company';
import { RULES, assign, entry, fit } from './fits';

const QUIZ: Description = { contract: 1, id: 'q', name: { en: 'Q', de: 'Q' }, about: { en: 'q', de: 'q' }, icon: 'i.svg', players: { min: 1, max: 8 }, minutes: 5, modes: { couch: { inputs: ['phone'] }, own: { inputs: ['keyboard', 'touch'], perDevice: 1, mixed: true } } };
const TV: Device = { id: 'tv', place: 'home', screen: true }, LAPTOP: Device = { id: 'pc', place: 'pc', screen: true };
const handy = (id: string, place = 'home'): Device => ({ id, place, screen: false });
const phone = (device: string): Held => ({ with: 'phone', device }), keys = (device: string): Held => ({ with: 'keyboard', device }), pad: Held = { with: 'controller', device: 'tv', pad: 0 };
const who = (id: string, ...inputs: Held[]): Member => ({ id, name: id, color: 0, figure: 'cat', here: true, inputs });
const company = (devices: Device[], ...people: Member[]): Company => ({ devices, people, host: people[0]?.id ?? null });
const usesOf = (c: Company) => { const f = fit(QUIZ, c); expect(f).toMatchObject({ fits: ['couch'], reasons: [] }); expect(f.own).toBeUndefined(); return f.couch!.uses; };
const AT_TV = { input: 'phone' }, TOUCH = { input: 'touch', own: true }, KEYS = { input: 'keyboard', own: true };

describe('who has everything on one page', () => {
  test('nobody who has the picture in front of them', () => {
    expect(usesOf(company([TV, handy('a'), handy('b')], who('ada', phone('a')), who('ben', phone('b'))))).toEqual({ ada: { input: 'phone', device: 'a' }, ben: { input: 'phone', device: 'b' } });
  });
  test('two on the couch, one with a laptop far away, one with nothing but a phone', () => {
    const uses = usesOf(company([TV, LAPTOP, handy('a'), handy('b'), handy('d', 'd')], who('ada', phone('a')), who('ben', phone('b')), who('cem', keys('pc')), who('dora', phone('d'))));
    expect(uses).toMatchObject({ ada: AT_TV, ben: AT_TV, cem: { ...KEYS, device: 'pc' }, dora: { ...TOUCH, device: 'd' } });
    expect(uses.ada).not.toHaveProperty('own');
  });
  test('only phones, and a phone alone', () => {
    expect(usesOf(company([handy('a'), handy('b')], who('ada', phone('a')), who('ben', phone('b'))))).toMatchObject({ ada: TOUCH, ben: TOUCH });
    expect(usesOf(company([handy('a')], who('ada', phone('a'))))).toMatchObject({ ada: TOUCH });
  });
  test('a laptop alone, also the one that has begun the round', () => {
    expect(usesOf(company([TV], who('ada', keys('tv'))))).toMatchObject({ ada: KEYS });
    expect(usesOf(company([TV, handy('b', 'b')], who('ada', keys('tv')), who('ben', phone('b'))))).toMatchObject({ ada: KEYS, ben: TOUCH });
  });
  test('with a laptop and a phone it is like at home', () => {
    expect(usesOf(company([LAPTOP, handy('c', 'pc')], who('cem', keys('pc'), phone('c'))))).toEqual({ cem: { input: 'phone', device: 'c' } });
  });
  test('a screen that others look at is never taken away from them, a second one in the room can be', () => {
    const two = [who('ada', phone('a')), who('ben', keys('tv'))];
    expect(fit(QUIZ, company([TV, handy('a')], ...two)).reasons).toEqual([{ why: 'input', people: ['ben'], needs: ['phone'] }]);
    expect(usesOf(company([TV, { ...LAPTOP, place: 'home' }, handy('a')], ...two))).toMatchObject({ ada: AT_TV, ben: KEYS });
  });
  test('a controller alone is not enough to write', () => {
    expect(fit(QUIZ, company([TV], who('ada', pad))).reasons).toEqual([{ why: 'input', people: ['ada'], needs: ['phone'] }]);
  });
});

describe('in a game that is running', () => {
  const alone = company([TV], who('ada', keys('tv'))), kept = assign(QUIZ, 'couch', alone, {}, RULES);
  test('whoever comes to somebody alone at their laptop gets everything as well', () => {
    const now = company([TV, handy('b')], ...alone.people, who('ben', phone('b')));
    expect(assign(QUIZ, 'couch', now, kept, RULES)).toMatchObject({ ada: KEYS, ben: { ...TOUCH, device: 'b' } });
    expect(entry(QUIZ, 'couch', now, ['ada'], 'ben', RULES)).toBe('yes');
  });
  test('everybody keeps what they have when a TV comes', () => {
    const before = company([handy('a')], who('ada', phone('a'))), was = assign(QUIZ, 'couch', before, {}, RULES);
    expect(assign(QUIZ, 'couch', company([TV, handy('a'), handy('b')], ...before.people, who('ben', phone('b'))), was, RULES)).toMatchObject({ ada: TOUCH, ben: AT_TV });
  });
  test('no more than there is room for', () => {
    const many = company([], ...Array.from({ length: 9 }, (_, i) => who(`p${i}`, phone(`h${i}`))));
    many.devices.push(...many.people.map((_, i) => handy(`h${i}`)));
    expect(Object.keys(assign(QUIZ, 'couch', many, {}, RULES))).toHaveLength(8);
  });
});

test('a phone that says it is away is a place of its own, until it is at a screen', () => {
  const seat = { name: 'x', color: 0, look: 'cat' as const, here: true, points: 0 }, players = [{ id: 'p1', ...seat }, { id: 'p2', ...seat }], screens = [{ id: 's1', far: false }];
  expect(companyOf({ players, host: 'p1', screens, held: {}, phones: { p1: null, p2: 'away' } }).devices.map((d) => d.place)).toEqual(['home', 'home', 'phone-p2']);
  expect(companyOf({ players, host: 'p1', screens, held: { p2: [{ with: 'keyboard', screen: 's1' }] }, phones: { p1: null, p2: 'away' } }).devices.map((d) => d.place)).toEqual(['home', 'home', 'home']);
});

import { describe, expect, test } from 'vitest';
import type { Description } from '../sdk/contract';
import type { Company, Device, Held, Member } from './company';
import { assign, entry, fit } from './fits';

const TV: Device = { id: 'tv', place: 'home', screen: true };
const handy = (id: string, place = 'home'): Device => ({ id, place, screen: false });
const pad = (n = 0, device = 'tv'): Held => ({ with: 'controller', device, pad: n }), keys = (device = 'tv'): Held => ({ with: 'keyboard', device }), phone = (device: string): Held => ({ with: 'phone', device });
const who = (id: string, ...inputs: Held[]): Member => ({ id, name: id, color: 0, figure: 'cat', here: true, inputs });
const company = (devices: Device[], ...people: Member[]): Company => ({ devices, people, host: people[0]?.id ?? null });
const game = (modes: Description['modes'], min = 1, max = 8): Description => ({ contract: 1, id: 'g', name: { en: 'G', de: 'G' }, about: { en: 'g', de: 'g' }, icon: 'i.svg', players: { min, max }, modes, minutes: 5 });

const QUIZ = game({ couch: { inputs: ['phone'] } }), RACE = game({ couch: { inputs: ['controller', 'keyboard'] } });
const ROTBOX = game({ couch: { inputs: ['controller', 'keyboard'] }, own: { inputs: ['controller', 'keyboard', 'touch'], perDevice: 4 } }, 1, 4);

/** Three with controllers, Ada has a phone as well, Dora only a phone */
const LIVING = company([TV, handy('a'), handy('d')], who('ada', pad(0), phone('a')), who('ben', pad(1)), who('cem', pad(2)), who('dora', phone('d')));
const FAR = company([TV, handy('a'), { id: 'pc', place: 'cem', screen: true }, handy('d', 'dora')], who('ada', pad(0), phone('a')), who('ben', pad(1)), who('cem', keys('pc')), who('dora', phone('d')));

describe('in one room', () => {
  test('a game with phones says who has none', () => {
    expect(fit(QUIZ, LIVING)).toMatchObject({ fits: [], reasons: [{ why: 'input', people: ['ben', 'cem'], needs: ['phone'] }] });
  });
  test('a phone can be a controller, if there are such phones', () => {
    expect(fit(RACE, LIVING)).toMatchObject({ fits: ['couch'], reasons: [], couch: { uses: { dora: { input: 'controller', device: 'tv', phone: 'd' }, ada: { input: 'controller', device: 'tv' } } } });
    expect(fit(RACE, LIVING, { phonePads: false }).reasons).toEqual([{ why: 'input', people: ['dora'], needs: ['controller', 'keyboard'] }]);
  });
  test('together at one screen comes first, on their own devices is possible as well', () => {
    expect(fit(ROTBOX, LIVING).fits).toEqual(['couch', 'own']);
    expect(fit(ROTBOX, LIVING, { phonePads: false }).fits).toEqual(['own']);
  });
  test('somebody whose device is gone has nothing', () => {
    expect(fit(RACE, company([TV], who('ada', pad()), who('ben', phone('gone')))).reasons).toEqual([{ why: 'input', people: ['ben'], needs: ['controller', 'keyboard'] }]);
  });
  test('phones alone need a screen for the picture', () => {
    expect(fit(QUIZ, company([handy('a'), handy('b')], who('ada', phone('a')), who('ben', phone('b')))).reasons).toEqual([{ why: 'screen', people: ['ada', 'ben'] }]);
  });
});

describe('whose phone shall not be a controller', () => {
  const not = (m: Member): Member => ({ ...m, watches: true }), room = (...people: Member[]) => company([TV, handy('a'), handy('d')], ...people);
  test('they only watch, and nobody waits for them', () => {
    const f = fit(RACE, room(who('ada', phone('a')), not(who('dora', phone('d')))));
    expect(f).toMatchObject({ fits: ['couch'], couch: { uses: { ada: { phone: 'a' } } } });
    expect(f.couch!.uses).not.toHaveProperty('dora');
    expect(fit(game(RACE.modes, 2), room(who('ada', phone('a')), not(who('dora', phone('d'))))).reasons).toEqual([{ why: 'few', min: 2, are: 1 }]);
  });
  test('with a real controller they play, and with a game for phones as well', () => {
    expect(fit(RACE, room(not(who('ada', pad(0), phone('a'))))).couch!.uses).toEqual({ ada: { input: 'controller', device: 'tv' } });
    expect(fit(QUIZ, room(not(who('ada', phone('a'))))).couch!.uses).toEqual({ ada: { input: 'phone', device: 'a' } });
  });
  test('without a screen it is only the screen that is missing', () => {
    expect(fit(RACE, company([handy('a')], who('ada', phone('a')))).reasons).toEqual([{ why: 'screen', people: ['ada'] }]);
  });
});

describe('how many', () => {
  const three = company([TV], who('a', pad(0)), who('b', pad(1)), who('c', pad(2)));
  test('from and up to', () => {
    const between = (min: number, max: number) => fit(game({ couch: { inputs: ['controller'] } }, min, max), three).reasons;
    expect(between(3, 3)).toEqual([]);
    expect(between(4, 8)).toEqual([{ why: 'few', min: 4, are: 3 }]);
    expect(between(1, 2)).toEqual([{ why: 'many', max: 2, are: 3 }]);
  });
  test('comes after what they need', () => {
    expect(fit(game({ couch: { inputs: ['phone'] } }, 5), LIVING).reasons.map((r) => r.why)).toEqual(['input', 'few']);
  });
});

describe('some far away', () => {
  test('everybody on their own device, and only that', () => {
    expect(fit(ROTBOX, FAR)).toMatchObject({ fits: ['own'], own: { uses: { ada: { device: 'tv' }, cem: { input: 'keyboard', device: 'pc' }, dora: { input: 'touch', device: 'd' } } }, couch: { reasons: [{ why: 'apart', people: ['cem', 'dora'] }] } });
  });
  test('a game with controllers is only for one room', () => {
    expect(fit(RACE, FAR).reasons).toEqual([{ why: 'apart', people: ['cem', 'dora'] }]);
  });
  test('the larger room is the one that stays, the host does not have to be in it', () => {
    expect(fit(RACE, { ...FAR, host: 'dora' }).reasons).toEqual([{ why: 'apart', people: ['cem', 'dora'] }]);
  });
  test('with phones it works if every place has a picture of its own', () => {
    expect(fit(QUIZ, FAR).reasons).toEqual([{ why: 'input', people: ['ben', 'cem'], needs: ['phone'] }, { why: 'screen', people: ['dora'] }]);
    const all = company([TV, handy('a'), { id: 'pc', place: 'cem', screen: true }, handy('c', 'cem')], who('ada', phone('a')), who('cem', keys('pc'), phone('c')));
    expect(fit(QUIZ, all).fits).toEqual(['couch']);
  });
  test('a phone is no controller for a screen that is somewhere else', () => {
    expect(fit(game({ own: { inputs: ['controller'], perDevice: 4 } }), FAR).reasons).toEqual([{ why: 'input', people: ['cem', 'dora'], needs: ['controller'] }]);
  });
});

describe('how many at one device', () => {
  const OWN = (perDevice: number) => game({ own: { inputs: ['controller', 'touch'], perDevice } });
  test('whoever can use another one makes room', () => {
    // Ada comes first and has both. Ben has only the controller.
    const two = company([TV, handy('a')], who('ada', pad(0), phone('a')), who('ben', pad(1)));
    expect(fit(OWN(1), two).own).toMatchObject({ reasons: [], uses: { ada: { input: 'touch', device: 'a' }, ben: { device: 'tv' } } });
  });
  test('and who is left over', () => {
    const three = company([TV], who('a', pad(0)), who('b', pad(1)), who('c', pad(2)));
    expect(fit(OWN(2), three).reasons).toEqual([{ why: 'device', people: ['c'], most: 2 }]);
    expect(fit(OWN(3), three).fits).toEqual(['own']);
  });
  test('three move up one after the other', () => {
    const chain = company([TV, { id: 'pc', place: 'home', screen: true }, handy('x')], who('a', pad(0), pad(0, 'pc')), who('b', pad(1, 'pc'), phone('x')), who('c', pad(1)));
    expect(fit(OWN(1), chain, { phonePads: false }).own!.reasons).toEqual([]);
  });
});

describe('in a game that is running', () => {
  const NOW = { phonePads: false }, three = [who('a', pad(0)), who('b', pad(1)), who('c', keys())];
  test('everybody keeps what they play with, whoever is new gets what is free', () => {
    const both = game({ couch: { inputs: ['controller', 'phone'] } }), a = who('a', pad(0), phone('ha')), room = company([TV, handy('ha')], a);
    const kept = { a: { input: 'phone', device: 'ha' } } as const;
    expect(assign(both, 'couch', room, kept, NOW)).toEqual(kept);
    expect(assign(both, 'couch', room, {}, NOW)).toEqual({ a: { input: 'controller', device: 'tv' } });
    // The phone is gone, the controller is still there
    expect(assign(both, 'couch', company([TV], who('a', pad(0))), kept, NOW)).toEqual({ a: { input: 'controller', device: 'tv' } });
  });
  test('no more than there is room for, and nobody who was in it goes for somebody new', () => {
    const two = game(RACE.modes, 1, 2), first = assign(two, 'couch', company([TV], ...three.slice(1)), {}, NOW);
    expect(Object.keys(first)).toEqual(['b', 'c']);
    expect(assign(two, 'couch', company([TV], ...three), first, NOW)).toEqual(first);
  });
  test('it stays at the screen where it runs', () => {
    const other: Device = { id: 'pc', place: 'home', screen: true }, first = assign(RACE, 'couch', company([TV, other], three[0]!), {}, NOW);
    expect(Object.keys(assign(RACE, 'couch', company([TV, other], three[0]!, who('x', pad(0, 'pc')), who('y', pad(1, 'pc'))), first, NOW))).toEqual(['a']);
  });
  test('on their own devices only so many at each', () => {
    const own = game({ own: { inputs: ['controller', 'keyboard'], perDevice: 2 } });
    expect(Object.keys(assign(own, 'own', company([TV], ...three), {}, NOW))).toEqual(['a', 'b']);
  });
});

test('whether somebody could come into the running game, and what is missing', () => {
  const NOW = { phonePads: false }, room = company([TV, handy('hd'), handy('he')], who('a', pad(0)), who('b', pad(1)), who('d', phone('hd')), who('e', pad(2), phone('he')));
  expect(entry(game(RACE.modes, 1, 3), 'couch', room, ['a', 'b'], 'e', NOW)).toBe('yes');
  expect(entry(game(RACE.modes, 1, 2), 'couch', room, ['a', 'b'], 'e', NOW)).toBe('full');
  expect(entry(game(RACE.modes, 1, 3), 'couch', room, ['a', 'b'], 'd', NOW)).toBe('input');
  expect(entry(game({ own: { inputs: ['controller'], perDevice: 2 } }), 'own', room, ['a', 'b'], 'e', NOW)).toBe('full');
});

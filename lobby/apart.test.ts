/** Who counts for a game, and what a group at a screen can do when somebody else is far away (Morituri: one screen, or everybody on their own device) */
import { describe, expect, test } from 'vitest';
import type { Description } from '../sdk/contract';
import { companyOf, type Company, type Device, type Held, type Member } from './company';
import { RULES, assign, fit } from './fits';
import morituri from './others/morituri.json';

const ARENA: Description = { contract: 1, id: 'a', name: { en: 'A', de: 'A' }, about: { en: 'a', de: 'a' }, icon: 'i.svg', players: { min: 1, max: 8 }, minutes: 5, modes: { couch: { inputs: ['controller', 'keyboard'] }, own: { inputs: ['controller', 'keyboard', 'touch'], perDevice: 4 } } };
const TV: Device = { id: 'tv', place: 'home', screen: true };
const phone = (device: string): Held => ({ with: 'phone', device }), pad = (n: number): Held => ({ with: 'controller', device: 'tv', pad: n });
const who = (id: string, ...inputs: Held[]): Member => ({ id, name: id, color: 0, figure: 'cat', here: true, inputs });
/** So many with phones at the TV, and Anna somewhere else */
const evening = (near: number, anna: Partial<Member> | null, screen = true): Company => {
  const people = Array.from({ length: near }, (_, i) => who(`p${i}`, phone(`h${i}`)));
  return {
    host: 'p0', people: [...people, ...(anna ? [{ ...who('anna', phone('ha')), ...anna }] : [])],
    devices: [...(screen ? [TV] : []), ...people.map((_, i): Device => ({ id: `h${i}`, place: 'home', screen: false })), { id: 'ha', place: 'ha', screen: false }],
  };
};

describe('whoever is gone does not decide', () => {
  test('not how it is played', () => {
    const f = fit(ARENA, evening(5, { here: false, gone: true }));
    expect(f).toMatchObject({ fits: ['couch', 'own'], reasons: [], apart: [] });
    expect(Object.keys(f.couch!.uses)).toEqual(['p0', 'p1', 'p2', 'p3', 'p4']);
    // Only asleep for a moment they still do
    expect(fit(ARENA, evening(5, { here: false })).fits[0]).toBe('own');
  });
  test('not how many they are, and not what is missing', () => {
    const quiz = (min: number, max: number): Description => ({ ...ARENA, players: { min, max }, modes: { couch: { inputs: ['phone'] } } });
    expect(fit(quiz(1, 2), evening(2, { gone: true })).fits).toEqual(['couch']);
    expect(fit(quiz(3, 8), evening(2, { gone: true })).reasons).toEqual([{ why: 'few', min: 3, are: 2 }]);
    expect(fit(quiz(1, 8), evening(2, { gone: true, inputs: [] })).reasons).toEqual([]);
  });
  test('with nobody there at all nothing changes', () => {
    const all = evening(3, null);
    expect(fit(ARENA, { ...all, people: all.people.map((p) => ({ ...p, gone: true })) })).toEqual(fit(ARENA, all));
  });
  test('the session says who it is', () => {
    const seat = { name: 'x', color: 0, look: 'cat' as const, here: false, points: 0 };
    expect(companyOf({ players: [{ id: 'p1', ...seat }, { id: 'p2', ...seat }], host: 'p1', screens: [], held: {}, phones: {}, gone: ['p2'] }).people.map((p) => !!p.gone)).toEqual([false, true]);
  });
});

describe('somebody far away who is there', () => {
  test('own devices first, or the TV with phones as controllers and only Anna on her own device', () => {
    const f = fit(ARENA, evening(4, {}));
    expect(f).toMatchObject({ fits: ['own', 'tv'], reasons: [], apart: ['anna'] });
    expect(Object.values(f.own!.uses).every((u) => u.input === 'touch')).toBe(true);
    for (const i of [0, 1, 2, 3]) expect(f.tv!.uses[`p${i}`]).toEqual({ input: 'controller', device: 'tv', phone: `h${i}` });
    expect(f.tv!.uses.anna).toEqual({ input: 'touch', device: 'ha' });
  });
  test('more than can share a device: the TV without her', () => {
    const f = fit(ARENA, evening(5, {}));
    expect(f).toMatchObject({ fits: ['own', 'near'], apart: ['anna'] });
    expect(Object.keys(f.near!.uses)).toEqual(['p0', 'p1', 'p2', 'p3', 'p4']);
    // Whoever chooses is not left out
    expect(fit(ARENA, { ...evening(5, {}), host: 'anna' })).toMatchObject({ fits: ['own'], apart: ['anna'] });
  });
  test('the real Morituri: five or seven at the TV with their phones, and she plays along', () => {
    const real = morituri.description as Description;
    for (const n of [5, 7]) {
      const f = fit(real, evening(n, {})), at = Object.values(f.tv!.uses).filter((u) => u.device === 'tv');
      expect(f).toMatchObject({ fits: ['own', 'tv'], apart: ['anna'], tv: { reasons: [], uses: { anna: { input: 'touch', device: 'ha' } } } });
      expect(at.map((u) => [u.input, u.phone])).toEqual(Array.from({ length: n }, (_, i) => ['controller', `h${i}`]));
      // It stays so while they play
      expect(assign(real, 'own', evening(n, {}), f.tv!.uses, RULES)).toEqual(f.tv!.uses);
    }
    // An eighth at the TV is one too many for the game itself, with her. Without her they all play at the TV.
    expect(fit(real, evening(8, {}))).toMatchObject({ fits: [], reasons: [{ why: 'many', max: 8, are: 9 }] });
    expect(fit(real, evening(8, { gone: true })).fits[0]).toBe('couch');
  });
  test('nothing to choose, and nobody to blame, without a TV or with real controllers', () => {
    expect(fit(ARENA, evening(3, {}, false))).toMatchObject({ fits: ['own'], apart: [] });
    const real = evening(0, {});
    expect(fit(ARENA, { ...real, host: 'x', people: [who('x', pad(0)), who('y', pad(1)), ...real.people] })).toMatchObject({ fits: ['own'], apart: ['anna'] });
    expect(fit(ARENA, evening(3, null))).toMatchObject({ fits: ['couch', 'own'], apart: [] });
  });
  test('whoever comes later sits down at the TV as well, as long as there is room', () => {
    const before = evening(3, {}), kept = fit(ARENA, before).tv!.uses;
    expect(assign(ARENA, 'own', evening(4, {}), kept, RULES).p3).toEqual({ input: 'controller', device: 'tv', phone: 'h3' });
    expect(assign(ARENA, 'own', evening(5, {}), kept, RULES).p4).toEqual({ input: 'touch', device: 'h4' });
    expect(assign(ARENA, 'own', evening(4, {}), fit(ARENA, before).own!.uses, RULES).p3).toMatchObject({ input: 'touch' });
  });
});

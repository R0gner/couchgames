import { expect, test } from 'vitest';
import { checkLie, clean, sameAnswer, tooClose } from './compare';

test('everything looks the same on the TV', () => {
  for (const [typed, shown] of [
    ['  ein   pinguin. ', 'Ein pinguin'], ['EINE KATZE!!!', 'Eine katze'], ['„Käse“', 'Käse'], ['... Würfeln', 'Würfeln'], ['ägypten', 'Ägypten'], ['UFO', 'UFO'],
    ['x'.repeat(60), `X${'x'.repeat(39)}`], ['Hund\u{1F436}', 'Hund'], ['<b>Tee</b>', 'BTee/b'],
  ]) expect(clean(typed!)).toBe(shown);
  for (const nothing of ['', '  ', '...', '?!', '\u{1F436}', 5, null, undefined, {}, ['a'], 'x'.repeat(2000)]) expect(checkLie(nothing)).toBeNull();
});

test('what means the truth is not taken', () => {
  const near = (truth: string, typed: string, also: string[] = []) => tooClose({ truth, also }, typed);
  for (const [truth, typed] of [
    ['Würfeln', 'würfel'], ['Würfeln', 'kleine Wuerfel'], ['Würfeln', 'Wurfeln'], ['ein Pinguin', 'Pinguine'], ['ein Pinguin', 'der dicke Pingiun'], ['ein Bär', 'Bären'],
    ['eine Kaffeemaschine', 'Kaffee Maschine'], ['fauler Äpfel', 'faule Apfel'], ['mit dem Auto gefahren', 'gefahren mit einem Auto'], ['Bärte', 'der Bart'],
    ['Kaffee', 'Kafee'], ['ein Schwein', 'Schwien'], ['Countrysängerin', 'Cantrysängerin'], ['Dosenfleisch', 'Dosenfleich'],
  ]) expect(near(truth!, typed!), `${truth}: ${typed}`).toBe(true);
  expect(near('eine Käsemilbe', 'eine winzige Milbe', ['Milbe'])).toBe(true);
  for (const [truth, typed] of [
    ['ein Pinguin', 'ein Seehund'], ['ein Schwein', 'der Schein'], ['Boxen', 'Boden'], ['Algen', 'Augen'], ['tanzen', 'tanken'], ['eine Katze', 'Kratze'], ['die Schuhe', 'die Schule'],
    ['eine Motte', 'die Mitte'], ['Münzen', 'Mützen'], ['einen Stein', 'einen Stern'], ['Bier', 'Biergläser'], ['Molke', 'Wolke'], ['mit dem Auto gefahren', 'mit dem Rad gefahren'], ['Kopf', 'Topf'], ['leeres Orchester', 'leeres Glas'],
  ]) expect(near(truth!, typed!), `${truth}: ${typed}`).toBe(false);
});

test('what is only the truth when it stands alone', () => {
  const near = (typed: string) => tooClose({ truth: 'bügeln', also: ['=Wäsche'] }, typed);
  expect(['bügeln', 'Hemden bügeln', 'Wäsche', 'die Wäsche'].map(near)).toEqual([true, true, true, true]);
  expect(['Wäsche aufhängen', 'schmutzige Wäsche verkaufen'].map(near)).toEqual([false, false]);
});

test('the same answer from two people', () => {
  expect(sameAnswer('Ein Hund', 'hunde')).toBe(true);
  expect(sameAnswer('Rote Socken', 'rote Socke')).toBe(true);
  expect(sameAnswer('Rote Socken', 'Socken')).toBe(false);
  expect(sameAnswer('Hund', 'Hand')).toBe(false);
  expect(sameAnswer('kleiner Baum', 'kleiner Raum')).toBe(false);
  expect(sameAnswer('Kaffee Maschine', 'Kaffeemaschine')).toBe(true);
});

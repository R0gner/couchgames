import { expect, test } from 'vitest';
import { ALMOST, LONGEST, RIGHT, SHOWN, checkWord, mistakes, namePoints, shorten, wordPoints } from './match';

const gold = { text: 'Morgenstund hat ...', answer: 'Gold im Mund' };
const door = { text: 'Jeder kehre vor ...', answer: 'seiner eigenen Tür' };
const practice = { text: 'Übung macht ...', answer: 'den Meister' };
const cup = { text: 'Vorsicht ist die Mutter ...', answer: 'der Porzellankiste' };
const deep = { text: 'Stille Wasser sind ...', answer: 'tief' };

test.each([
  [gold, 'Gold im Mund'], [gold, 'gold im mund'], [gold, ' GOLD  im Mund!! '], [gold, 'goldimmund'], [gold, 'Morgenstund hat Gold im Mund'], [gold, 'hat Gold im Mund'],
  [door, 'seiner eigenen Tuer'], [door, 'seiner eigenen Tur'], [door, 'seiner eigenen Tür.'], [door, 'seiner eignen Tür'],
  [practice, 'Meister'], [practice, 'den Meister'], [practice, 'der Meister'], [practice, 'den Miester'], [practice, 'Übung macht den Meister'], [practice, 'Ubung macht den Meister'], [practice, 'macht den Meister'],
  [cup, 'Porzelankiste'], [cup, 'der Porzellan Kiste'], [cup, 'der Porzelankisste'], [deep, 'tief'], [deep, 'Tief.'],
])('%o: "%s" is right', (q, guess) => expect(wordPoints(q, guess)).toBe(RIGHT));

test.each([
  [gold, 'Gold in der Hand'], [gold, 'Silber im Mund'], [gold, 'kein Gold im Mund'], [door, 'der Tür vom Nachbarn'], [practice, 'noch keinen Meister'], [deep, 'sehr tief'],
])('%o: "%s" is almost right', (q, guess) => expect(wordPoints(q, guess)).toBe(ALMOST));

test.each([
  [gold, 'Mundgeruch'], [gold, 'im'], [gold, 'Morgenstund hat'], [gold, 'Hund im Bett'], [practice, 'müde'], [practice, 'den'], [deep, 'nass'], [deep, 'schief'], [door, 'dem Haus'],
])('%o: "%s" is wrong', (q, guess) => expect(wordPoints(q, guess)).toBe(0));

test('other endings are just as right', () => {
  const q = { text: 'Der Apfel fällt nicht weit ...', answer: 'vom Stamm', also: ['vom Baum'] };
  expect([wordPoints(q, 'vom Baum'), wordPoints(q, 'vom Stamm'), wordPoints(q, 'vom Dach')]).toEqual([RIGHT, RIGHT, 0]);
});

test('counts mistakes', () => {
  expect([mistakes('mund', 'mund'), mistakes('mund', 'hund'), mistakes('meister', 'miester'), mistakes('', 'ab'), mistakes('korn', 'kor')]).toEqual([0, 1, 1, 2, 1]);
});

test('keeps what can be read and shown', () => {
  expect(checkWord('  Gold \n im\tMund ')).toBe('Gold im Mund');
  expect(checkWord('x'.repeat(200))).toBe('x'.repeat(LONGEST));
  expect(checkWord('<b>Öl\u202e\u0000</b>')).toBe('bÖl/b');
  for (const bad of [null, undefined, 7, {}, [], '', '   ', '...', '\u200b', 'x'.repeat(5000)]) expect(checkWord(bad), String(bad).slice(0, 9)).toBeNull();
});

test('shows only the ending of a long answer, and never more than fits', () => {
  const start = 'Einem geschenkten Gaul ...';
  expect(shorten('Gold im Mund', start)).toBe('Gold im Mund');
  expect(shorten('Einem geschenkten Gaul schaut man nicht ins Maul', start)).toBe('schaut man nicht ins Maul');
  for (const long of ['x'.repeat(LONGEST), 'ab '.repeat(26).trim(), `Einem geschenkten Gaul ${'gibt man Zucker '.repeat(3)}`]) {
    expect(shorten(long, start).length).toBeLessThanOrEqual(SHOWN);
    expect(shorten(long, start)).toMatch(/ \.\.\.$/);
  }
});

test.each([
  ['Helmut Kohl', ['Kohl'], ['helmut kohl', 'Kohl', 'Bundeskanzler Kohl', 'Herr Kohl', 'Hellmut Kohl'], ['Helmut Schmidt', 'Helmut', 'Kanzler', 'Kohle']],
  ['Prinzessin Diana', ['Diana', 'Lady Di'], ['Diana', 'Lady Diana', 'prinzesin diana', 'Lady Di'], ['Prinzessin Kate', 'Prinzessin', 'Lady Gaga']],
  ['John F. Kennedy', ['Kennedy', 'JFK'], ['Kennedy', 'Präsident Kennedy', 'jfk', 'John F Kennedi'], ['John Lennon', 'John', 'F']],
  ['Queen Elizabeth', ['Queen', 'Elisabeth'], ['die Queen', 'Queen', 'Königin Elisabeth', 'Queen Elizabeth'], ['Königin Beatrix', 'Königin']],
])('who it is: %s, and not somebody with half of the name', (answer, also, right, wrong) => {
  for (const typed of right) expect(namePoints({ answer, also }, typed), typed).toBe(RIGHT);
  for (const typed of wrong) expect(namePoints({ answer, also }, typed), typed).toBe(0);
});

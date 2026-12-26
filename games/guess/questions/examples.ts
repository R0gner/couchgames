import type { AgeQuestion, AmountQuestion, CountryQuestion, DrawQuestion, NumberQuestion, PlaceQuestion, SecondsQuestion, SoundQuestion, WordQuestion, YearQuestion } from '../types';

/** One of every kind, for tests. Never shown to players. */
const picture = { file: 'example.webp', author: 'Niemand', license: 'CC0', origin: 'https://example.org/' };

export const number: NumberQuestion = {
  kind: 'number', id: 'example-number', text: 'Wie viele Stufen führen auf den Turm des Kölner Doms?', answer: 533, unit: 'Stufen', scale: 'ratio',
  fact: 'Einen Aufzug für Besucher gibt es nicht.', source: 'https://www.koelner-dom.de/',
};
export const share: NumberQuestion = {
  kind: 'number', id: 'example-share', text: 'Wie viel Prozent der Erde sind mit Wasser bedeckt?', answer: 71, unit: 'Prozent', scale: { span: 40 },
  fact: 'Fast alles davon ist Salzwasser.', source: 'https://www.usgs.gov/',
};
export const place: PlaceQuestion = {
  kind: 'place', id: 'example-place', text: 'Wo wurde dieses Foto gemacht?', lat: 43.08, lon: -79.07, name: 'Niagarafälle, Kanada', picture,
  fact: 'Im Winter friert ein Teil der Fälle ein.', source: 'https://example.org/',
};
export const year: YearQuestion = {
  kind: 'year', id: 'example-year', text: 'In welchem Jahr war das?', year: 1969, picture,
  fact: 'Rund 600 Millionen Menschen sahen zu.', source: 'https://example.org/',
};
export const amount: AmountQuestion = {
  kind: 'amount', id: 'example-amount', text: 'Wie viele Gänse sind das?', answer: 84, unit: 'Gänse', what: 'geese', seed: 1,
};
export const age: AgeQuestion = {
  kind: 'age', id: 'example-age', text: 'Wie alt ist dieser Mensch hier?', answer: 76, name: 'Jemand', picture,
  fact: 'Das Foto ist von 1955.', source: 'https://example.org/',
};
export const sound: SoundQuestion = {
  kind: 'sound', id: 'example-sound', text: 'Was ist das?', file: 'example.mp3', seconds: 4, options: ['Kuckuck', 'Eule', 'Specht', 'Taube'], answer: 'Specht',
  fact: 'Er klopft bis zu zwanzigmal in der Sekunde.', author: 'Niemand', license: 'CC0', origin: 'https://example.org/', source: 'https://example.org/',
};
export const word: WordQuestion = {
  kind: 'word', id: 'example-word', text: 'Morgenstund hat ...', answer: 'Gold im Mund', fact: 'Das sagt man seit 500 Jahren.', source: 'https://example.org/',
};
export const country: CountryQuestion = {
  kind: 'country', id: 'example-country', text: 'Welches Land hat diese Flagge?', show: 'flag', country: 'PE', name: 'Peru', fact: 'Hier wachsen über 3000 Sorten Kartoffeln.', source: 'https://example.org/',
};
export const draw: DrawQuestion = { kind: 'draw', id: 'draw-star', text: 'Zeichne die Form', shape: 'star' };
export const seconds: SecondsQuestion = { kind: 'seconds', id: 'example-seconds', text: 'Stoppe nach genau 7 Sekunden', answer: 7 };

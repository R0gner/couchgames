import type { AmountQuestion, NumberQuestion, PlaceQuestion, YearQuestion } from '../types';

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

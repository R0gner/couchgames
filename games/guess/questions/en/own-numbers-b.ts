/** Numbers for what only Germans can guess in more-numbers-b.ts. Every answer was read on the page named with it, in December 2026. Ids stay as they are for ever. */
import type { NumberQuestion } from '../../types';

export const ownNumbersB: NumberQuestion[] = [
  { kind: 'number', id: 'number-en-hamburger', era: 1948, about: 'first-mcdonalds', text: 'What did a hamburger cost at McDonald’s in 1948?', answer: 15, unit: 'cents', scale: 'ratio',
    fact: 'It was still run by the two McDonald brothers. There were no fries yet, only potato chips.',
    source: 'https://corporate.mcdonalds.com/corpmcd/our-company/who-we-are/our-history.html' }, // The chips: https://en.wikipedia.org/wiki/History_of_McDonald's
  // Dictionaries have less, 11 %
  { kind: 'number', id: 'number-en-letter-e', text: 'Out of a thousand letters in an English text, how many are an E?', answer: 127, unit: 'letters', scale: 'ratio',
    fact: 'The letter Q only comes up once or twice.', source: 'https://en.wikipedia.org/wiki/Letter_frequency' },
  { kind: 'number', id: 'number-en-green-eggs', era: 1960, text: 'How many different words did Dr. Seuss use in “Green Eggs and Ham”?', answer: 50, unit: 'words', scale: 'ratio',
    fact: 'It was a bet. His editor did not believe that he could do it.', source: 'https://en.wikipedia.org/wiki/Green_Eggs_and_Ham' },
];

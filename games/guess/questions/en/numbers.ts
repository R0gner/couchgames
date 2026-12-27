import type { WordsById } from '../../../../frame/content';
import type { WordsOf } from '../../types';

export const words: WordsById<WordsOf['number']> = {
  // A game that is only known in Germany, paid for in pfennigs
  'price-ludo-1914': null,
  'steps-eiffel': ['How many steps does the staircase in the Eiffel Tower have, from bottom to top?', 'steps',
    'In 1983 two men rode motorcycles up the stairs and back down again.'],
  'water-share': ['What percentage of the Earth is covered by water?', 'percent',
    'On average, 3.5 percent of it is salt.'],
  'moon-distance': ['How far away is the Moon from the Earth, on average?', 'kilometers',
    'Every year it moves almost four centimeters further away from us.'],
};

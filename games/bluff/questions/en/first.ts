import type { WordsById } from '../../../../frame/content';
import type { BluffWords } from '../../types';

export const words: WordsById<BluffWords> = {
  'bluff-wombat': ['The droppings of the Australian wombat are shaped like ...', 'cubes', ['dice', 'square', 'squares', 'blocks', 'boxes'], ['stars', 'pretzels', 'beans'],
    'A wombat leaves 80 to 100 of them every day.'],
  'bluff-nintendo': ['When the company Nintendo was founded in 1889, it made ...', 'playing cards', ['cards', 'card games'], ['umbrellas', 'dolls', 'hand fans'],
    'Later on it also tried its luck with rice and with a taxi company.'],
  'bluff-webcam': ['The first webcam in the world was pointed at ...', 'a coffee machine', ['coffee pot', 'coffee maker', 'coffee'], ['a goldfish bowl', 'a parking lot', 'a hamster'],
    'At the University of Cambridge nobody wanted to walk to an empty pot for nothing.'],
  'bluff-moth': ['In the 1940s an early computer kept making mistakes. The cause was ...', 'a moth', ['butterfly', 'insect', 'bug'], ['a piece of gum', 'a mouse', 'a hair'],
    'It was stuck in a relay. They taped it into the logbook, and it is still there today.'],
};

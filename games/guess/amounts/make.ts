/** Makes up questions of the kind "How many are there?". Free of the DOM, the rules on the server use it. */
import type { Language } from '../../../frame/content';
import type { AmountQuestion } from '../types';
import { SCENES, sceneNames, type SceneName } from './scenes';
import { textsIn } from './texts/index';

/** Fewer than this can be counted while the picture is there */
export const FEWEST = 24;

/** So many seconds the picture stays: enough to look at all of it, too short to count */
export const secondsFor = (answer: number): number => Math.min(9, 5 + Math.floor(answer / 60));

/** Every step from few to many is equally likely: as many questions with 30 to 60 things as with 100 to 200 */
const amount = (most: number, random: () => number): number => Math.min(most, Math.floor(FEWEST * ((most + 1) / FEWEST) ** random()));

export function makeAmount(what: SceneName, random: () => number, language: Language = 'de'): AmountQuestion {
  const answer = amount(SCENES[what].most, random), seed = Math.floor(random() * 2 ** 31);
  const { amountFacts, amountText } = textsIn[language];
  return { kind: 'amount', id: `amount-${what}-${seed.toString(36)}`, ...amountText[what], answer, what, seed, fact: amountFacts[what] };
}

/** One for every evening: the nth question gets the nth scene of a shuffled list, so no scene comes twice before all were there. */
export function amountMaker(random: () => number, language: Language = 'de'): (ctx: unknown, n: number) => AmountQuestion {
  const order = sceneNames.map((name) => ({ name, at: random() })).sort((a, b) => a.at - b.at).map((s) => s.name);
  return (_ctx, n) => makeAmount(order[n % order.length]!, random, language);
}

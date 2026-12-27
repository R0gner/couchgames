/** What the rules need of this kind. Free of the DOM. */
import type { Language } from '../../../frame/content';
import type { DrawQuestion } from '../types';
import { checkDrawing, type Drawing } from './drawing';
import { score } from './score';
import { drawingsIn } from './shapes';

/** So many seconds the shape is on the TV */
export const SHOW_SECONDS = 6;

/** One for every evening: what this group has not drawn yet comes first, then what was the longest ago */
export function drawMaker(random: () => number, language: Language = 'de'): (ctx: { seen: Iterable<string> }, n: number) => DrawQuestion {
  const order = drawingsIn(language).map((q) => ({ q, at: random() })).sort((a, b) => a.at - b.at).map((s) => s.q);
  return ({ seen }, n) => {
    const age = new Map(Array.from(seen).map((id, i) => [id, i]));
    return order.slice().sort((a, b) => (age.get(a.id) ?? -1) - (age.get(b.id) ?? -1))[n % order.length]!;
  };
}
/** The drawing, or null */
export const check = checkDrawing;
export const points = (question: DrawQuestion, guess: Drawing): number => score(question.shape, guess).points;

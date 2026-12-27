/** Another figure with one button: the next one that nobody else has */
import { FIGURES, type FigureId } from '../../../frame/look';
import type { Member } from './data';

export function nextFigure(people: readonly Member[], of: Member, step: 1 | -1): FigureId {
  const taken = new Set(people.filter((p) => p.id !== of.id).map((p) => p.figure)), n = FIGURES.length;
  for (let i = FIGURES.indexOf(of.figure) + step, tries = 0; tries < n; i += step, tries++) { const f = FIGURES[(i + n) % n]!; if (!taken.has(f)) return f; }
  return of.figure;
}

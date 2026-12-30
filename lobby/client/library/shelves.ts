/** Which game is where: what fits first, then the rest, sorted by what is missing. */
import type { Company, LibraryGame, State } from './data';
import { fit, type Fit, type Reason } from '../../fits';

export interface Entry { game: LibraryGame; id: string; fit: Fit }
/** reason: why nothing on this shelf fits, null for those that do */
export interface Shelf { reason: Reason | null; entries: Entry[] }

/** What only has a page of its own can always be opened there, unless there are too many or too few people */
function fitOf(game: LibraryGame, company: Company, rules: Pick<State, 'phonePads'>): Fit {
  const all = fit(game.description, company, rules);
  if (!game.link) return all;
  const reasons = (all.own ?? all.couch)!.reasons.filter((r) => r.why === 'few' || r.why === 'many');
  return { fits: reasons.length ? [] : ['own'], apart: [], reasons };
}
const same = (r: Reason): string => JSON.stringify(r);

export function shelves(state: Pick<State, 'games' | 'company' | 'last' | 'phonePads'>): Shelf[] {
  const entries = state.games.map((game): Entry => ({ game, id: game.description.id, fit: fitOf(game, state.company, state) }));
  const first = (list: Entry[]): Entry[] => [...list.filter((e) => e.id === state.last), ...list.filter((e) => e.id !== state.last)];
  const out: Shelf[] = [], good = entries.filter((e) => e.fit.fits.length);
  if (good.length) out.push({ reason: null, entries: first(good) });
  const rest = new Map<string, Shelf>();
  for (const e of entries) {
    // The others stand on the box itself
    const reason = e.fit.reasons[0];
    if (!reason) continue;
    const shelf = rest.get(same(reason));
    if (shelf) shelf.entries.push(e); else rest.set(same(reason), { reason, entries: [e] });
  }
  return [...out, ...Array.from(rest.values()).sort((a, b) => b.entries.length - a.entries.length)];
}

/** One shelf divided into rows */
export interface Section { reason: Reason | null; rows: Entry[][] }

export const rowsOf = (shelf: Shelf, columns: number): Entry[][] => Array.from({ length: Math.ceil(shelf.entries.length / columns) }, (_, i) => shelf.entries.slice(i * columns, (i + 1) * columns));
export const sections = (list: readonly Shelf[], columns: number): Section[] => list.map((s) => ({ reason: s.reason, rows: rowsOf(s, columns) }));

/** Only the ids, row by row, for whoever moves through them */
export const rowsOfIds = (list: readonly Section[]): string[][] => list.flatMap((part) => part.rows.map((row) => row.map((e) => e.id)));

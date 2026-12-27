/** Which game is where: what fits first, then the rest, sorted by what is missing. Then pages of rows, so that nobody has to scroll. */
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

/** more: this shelf has begun on an earlier page */
export interface Part { reason: Reason | null; rows: Entry[][]; more: boolean }
export type Page = Part[];

/** What a row costs in height. The numbers belong to the look. */
export interface Costs { columns: number; row: number; heading: number; between: number; room: number }

const heightOf = (page: Page, c: Costs): number => page.reduce((n, p) => n + c.heading + p.rows.length * c.row, 0) + Math.max(0, page.length - 1) * c.between;
const rowsOf = (shelf: Shelf, columns: number): Entry[][] => Array.from({ length: Math.ceil(shelf.entries.length / columns) }, (_, i) => shelf.entries.slice(i * columns, (i + 1) * columns));

/** At least one row on every page, however little room there is */
export function pages(list: readonly Shelf[], costs: Costs): Page[] {
  const out: Page[] = [];
  let page: Page = [];
  for (const shelf of list) rowsOf(shelf, costs.columns).forEach((row, i) => {
    const part = page[page.length - 1], goesOn = i > 0 && page.length > 0 && part!.reason === shelf.reason;
    const next: Page = goesOn ? [...page.slice(0, -1), { ...part!, rows: [...part!.rows, row] }] : [...page, { reason: shelf.reason, rows: [row], more: i > 0 }];
    if (!page.length || heightOf(next, costs) <= costs.room + 0.001) { page = next; return; }
    out.push(page);
    page = [{ reason: shelf.reason, rows: [row], more: i > 0 }];
  });
  if (page.length) out.push(page);
  return out;
}
export const fitsOnOne = (list: readonly Shelf[], costs: Costs): boolean => pages(list, costs).length <= 1;

/** All of a page in one row, shelf next to shelf: for a phone that lies on its side */
export function inOneRow(list: readonly Shelf[], most: number): Page[] {
  const out: Page[] = [];
  let left = 0;
  for (const shelf of list) for (let i = 0; i < shelf.entries.length;) {
    if (!left) { out.push([]); left = most; }
    const row = shelf.entries.slice(i, i + left);
    out[out.length - 1]!.push({ reason: shelf.reason, rows: [row], more: i > 0 });
    i += row.length;
    left -= row.length;
  }
  return out;
}

/** Only the ids, for whoever moves through them */
export const grid = (all: readonly Page[]): string[][][] => all.map((page) => page.flatMap((part) => part.rows.map((row) => row.map((e) => e.id))));

/**
 * Moving through the library with four directions, choose, back and wish. Knows only ids and where they are, so it stays the same
 * whatever a shelf looks like.
 */
export type Direction = 'up' | 'down' | 'left' | 'right';
export type Press = Direction | 'choose' | 'back' | 'wish';

/** One further in a list. A new press goes around at the ends, a direction that is held stops there. Of two answers the first press has reached the other one already. */
export const step = (at: number, by: 1 | -1, length: number, held = false): number => {
  if (!held) return (at + by + length) % length;
  return length > 2 ? Math.max(0, Math.min(length - 1, at + by)) : at;
};

/** Next to the shelves: the settings, and what can be changed about the open game. Below them: the people. */
export type Side = 'more' | 'mode' | 'go';
export type Spot = { at: 'game' } | { at: 'side'; what: Side } | { at: 'person'; id: string };

export interface Where { game: string; spot: Spot }
export interface Plan {
  /** Pages of rows of games */
  pages: readonly (readonly (readonly string[])[])[];
  side: readonly Side[];
  /** From left to right */
  people: readonly string[];
}

export interface Cell { page: number; row: number; column: number }
export function find(map: Plan, game: string): Cell | null {
  for (const [page, rows] of map.pages.entries()) for (const [row, ids] of rows.entries()) {
    const column = ids.indexOf(game);
    if (column >= 0) return { page, row, column };
  }
  return null;
}
export const firstOf = (map: Plan): string | null => map.pages[0]?.[0]?.[0] ?? null;

const clamp = (n: number, length: number): number => Math.max(0, Math.min(length - 1, n));
const game = (id: string): Where => ({ game: id, spot: { at: 'game' } });

function fromGame(map: Plan, now: Where, to: Direction): Where {
  const c = find(map, now.game);
  if (!c) { const first = firstOf(map); return first ? game(first) : now; }
  const rows = map.pages[c.page]!, row = rows[c.row]!;
  switch (to) {
    case 'left': return c.column > 0 ? game(row[c.column - 1]!) : now;
    case 'right':
      if (c.column < row.length - 1) return game(row[c.column + 1]!);
      return map.side.length ? { ...now, spot: { at: 'side', what: (['mode', 'go'] as const).find((s) => map.side.includes(s)) ?? map.side[0]! } } : now;
    case 'up': case 'down': {
      const step = to === 'up' ? -1 : 1, next = rows[c.row + step] ?? (step < 0 ? map.pages[c.page - 1]?.slice(-1)[0] : map.pages[c.page + 1]?.[0]);
      if (next) return game(next[clamp(c.column, next.length)]!);
      return to === 'down' && map.people.length ? { ...now, spot: { at: 'person', id: map.people[clamp(Math.round((c.column / Math.max(1, row.length - 1)) * (map.people.length - 1)), map.people.length)]! } } : now;
    }
  }
}

function fromSide(map: Plan, now: Where, what: Side, to: Direction): Where {
  const i = map.side.indexOf(what), next = map.side[i + (to === 'up' ? -1 : 1)];
  if (to === 'left' || i < 0) return game(now.game);
  if (to === 'right') return now;
  if (next) return { ...now, spot: { at: 'side', what: next } };
  const last = map.people[map.people.length - 1];
  return to === 'down' && last ? { ...now, spot: { at: 'person', id: last } } : now;
}

function fromPerson(map: Plan, now: Where, id: string, to: Direction): Where {
  const i = map.people.indexOf(id), next = map.people[i + (to === 'left' ? -1 : 1)];
  if (to === 'up' || i < 0) return game(now.game);
  return to === 'down' || !next ? now : { ...now, spot: { at: 'person', id: next } };
}

export function move(map: Plan, now: Where, to: Direction): Where {
  switch (now.spot.at) {
    case 'game': return fromGame(map, now, to);
    case 'side': return fromSide(map, now, now.spot.what, to);
    case 'person': return fromPerson(map, now, now.spot.id, to);
  }
}

/** After a change of the group: somebody has left, a game stands somewhere else, the open one has nothing to change any more */
export function keep(map: Plan, now: Where | null, wanted: string | null): Where | null {
  const id = [wanted, now?.game].find((g) => !!g && !!find(map, g)) ?? firstOf(map);
  if (!id) return null;
  const spot = now?.spot ?? { at: 'game' };
  const there = { game: () => true, side: () => spot.at === 'side' && map.side.includes(spot.what), person: () => spot.at === 'person' && map.people.includes(spot.id) }[spot.at]();
  return { game: id, spot: there ? spot : { at: 'game' } };
}

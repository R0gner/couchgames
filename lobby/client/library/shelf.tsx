/** @jsxImportSource preact */
/**
 * What the games look like on the big screen: boxes on shelves. This is the one file to exchange for another look. It says how the
 * games are divided into pages and rows, and draws one page. Everything else (moving, choosing, what fits) does not know it.
 */
import type { LibraryGame, State } from './data';
import type { Fit } from '../../fits';
import { Picture, Wishes, nameOf, say, tagOf, wishesFor } from './parts';
import { fitsOnOne, pages, type Page, type Shelf } from './shelves';
import { Decor, Sign, type SignId } from './signs';
import { text } from './texts/index';

/** In rem, a hundredth of the width. The same numbers are in library.css. */
const ROOM = 39.3, HEADING = 2.3, BETWEEN = 1.35, PLANK = 2.6;
interface Size { columns: number; height: number; letters: number }
/** From roomy to dense: the first one in which everything can be seen at once */
const SIZES: readonly Size[] = [{ columns: 3, height: 12.3, letters: 2.3 }, { columns: 3, height: 10.4, letters: 2.1 }, { columns: 4, height: 10.4, letters: 1.8 }, { columns: 4, height: 8.4, letters: 1.72 }];
const USUAL = SIZES[3]!;

export interface Arranged { pages: Page[]; size: Size }
/** less: so much of the height is needed for something else, in rem */
export function arrange(shelves: readonly Shelf[], less = 0): Arranged {
  const costs = (s: Size) => ({ columns: s.columns, row: s.height + PLANK, heading: HEADING, between: BETWEEN, room: ROOM - less });
  const size = SIZES.find((s) => fitsOnOne(shelves, costs(s))) ?? USUAL;
  return { size, pages: pages(shelves, costs(size)) };
}

const SIGN: Readonly<Record<string, SignId>> = { apart: 'couch', input: 'phone', screen: 'laptop', device: 'own', few: 'people', many: 'people' };

interface BoxProps { game: LibraryGame; fit: Fit; state: State; focus: 'on' | 'open' | ''; mine: boolean; looking?: string; last: boolean; onPick(): void }
function Box({ game, fit, state, focus, mine, looking, last, onPick }: BoxProps) {
  const tag = mine ? text.yourWish : looking ? text.looks(looking) : last ? text.justPlayed : tagOf(state, fit);
  return (
    <button type="button" tabIndex={-1} class={`lb-box ${fit.fits.length ? '' : 'not'} ${focus} ${mine ? 'mine' : ''}`} data-game={game.description.id} aria-current={focus ? 'true' : undefined} onClick={onPick}>
      <span class="lb-window"><Picture game={game} />{tag && <span class="lb-tag">{tag}</span>}</span>
      <b>{nameOf(game)}</b>
      <Wishes of={wishesFor(state, game.description.id)} />
    </button>
  );
}

export interface ShelvesProps { arranged: Arranged; page: number; state: State; game: string; here: boolean; /** The wish of whoever sits at this guest screen */ wished?: string; /** Name of whoever chooses, if they are not here */ looking?: string; onPick(id: string): void }
/** game: the open one. here: the focus is on it, and not on something next to the shelves. */
export function Shelves({ arranged: { pages: all, size }, page, state, game, here, wished, looking, onPick }: ShelvesProps) {
  return (
    <div class={`lb-shelves ${size.columns > 3 ? 'many' : ''}`} style={{ '--n': size.columns, '--h': `${size.height}rem`, '--f': `${size.letters}rem` }}>
      {(all[page] ?? []).map((part, i) => (
        <section key={i} class="lb-shelf">
          <h2><Sign id={part.reason ? SIGN[part.reason.why]! : 'people'} /><span>{part.reason ? say(state, part.reason, 'shelf') : text.fits}</span></h2>
          {part.rows.map((row) => [
            <div key={row[0]!.id} class="lb-row">
              {row.map((e) => <Box key={e.id} game={e.game} fit={e.fit} state={state} last={e.id === state.last} mine={e.id === wished} looking={e.id === game ? looking : undefined} focus={e.id !== game ? '' : here ? 'on' : 'open'} onPick={() => onPick(e.id)} />)}
              {row.length < size.columns && <Decor places={size.columns - row.length} />}
            </div>,
            <div key={`${row[0]!.id}-plank`} class="lb-plank" />,
          ])}
        </section>
      ))}
    </div>
  );
}

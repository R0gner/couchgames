/** @jsxImportSource preact */
/** What the big screen and the phones share: the picture of a game, what it needs, why it does not fit */
import type { Input } from '../../../sdk/contract';
import { pick } from '../../../sdk/contract';
import { Figure } from '../../../frame/client/figures';
import { language } from '../../../frame/texts/language';
import type { Held, LibraryGame, Member, State } from './data';
import { modeFor, type Fit, type Reason } from '../../fits';
import { Sign, type SignId } from './signs';
import { reasonText, text } from './texts/index';

export const nameOf = (game: LibraryGame): string => pick(game.description.name, language());
export const aboutOf = (game: LibraryGame): string => pick(game.description.about, language());

export const Picture = ({ game }: { game: LibraryGame }) => (
  <span class="lb-picture" style={{ background: game.color }}>
    {/* With a key: otherwise the picture of the game before stays until the next one is there */}
    <img key={game.description.id} class={game.picture ? 'wide' : 'icon'} src={game.picture ?? game.icon} alt="" draggable={false} />
  </span>
);
export const Person = ({ of, mood }: { of: Member; mood?: 'wait' | 'happy' }) => <Figure look={of.figure} color={of.color} mood={of.here ? mood ?? 'happy' : 'sleep'} />;

/** The kinds of things they play with */
export const withWhat = (p: Member): Held['with'][] => Array.from(new Set(p.inputs.map((h) => h.with)));

/** The names of these people, in the order in which they sit */
export const people = (state: State, ids: readonly string[]): Member[] => state.company.people.filter((p) => ids.includes(p.id));
const namesIn = (state: State, r: Reason): string[] => ('people' in r ? people(state, r.people).map((p) => p.name) : []);
/** Every reason has its own words. The types belong together, but only one by one. */
export const say = (state: State, r: Reason, how: keyof typeof reasonText): string => (reasonText[how][r.why] as (r: Reason, names: string[]) => string)(r, namesIn(state, r));

const SIGN_OF: Record<Input, SignId> = { controller: 'controller', keyboard: 'keyboard', touch: 'phone', phone: 'phone' };
const WORD_OF: Record<Input, keyof typeof text.inputs> = { controller: 'controller', keyboard: 'keyboard', touch: 'phone', phone: 'phone' };

/** The inputs of whichever mode counts, and phones where they can be controllers */
export function inputsOf({ description: { modes } }: LibraryGame, fit: Fit, phonePads: boolean): { sign: SignId; words: string } {
  // Everything on one page is only for those who need it, usually it is a game for phones
  const both = !!modes.own?.mixed && !Object.values(fit.couch?.uses ?? {}).some((u) => u.input === 'keyboard');
  const all = both ? modes.couch!.inputs : Array.from(new Set((Object.keys(modes) as (keyof typeof modes)[]).filter((m) => !fit.fits.length || modes.own?.mixed || fit.fits.some((c) => modeFor(c) === m)).flatMap((m) => modes[m]!.inputs)));
  if (all.length === 1 && all[0] === 'phone') return { sign: 'phone', words: text.onlyPhone };
  const words = new Set(all.map((i) => text.inputs[WORD_OF[i]]));
  if (phonePads && all.includes('controller')) words.add(text.inputs.phone);
  return { sign: SIGN_OF[all[0]!], words: Array.from(words).join(', ') };
}

export function Facts({ game, fit, state, long }: { game: LibraryGame; fit: Fit; state: State; long?: boolean }) {
  const { players, minutes } = game.description, inputs = inputsOf(game, fit, state.phonePads);
  return (
    <div class="lb-facts">
      <span><Sign id="people" />{(long ? text.peopleLong : text.people)(players.min, players.max)}</span>
      <span class="wide"><Sign id={inputs.sign} />{inputs.words}</span>
      <span><Sign id="clock" />{text.minutes(minutes)}</span>
    </div>
  );
}

/** Who and what is missing, all of it */
export const Reasons = ({ state, fit }: { state: State; fit: Fit }) => (
  <div class="lb-reasons">
    {fit.reasons.map((r) => (
      <div key={r.why} class="lb-reason">
        {'people' in r && people(state, r.people).slice(0, 2).map((p) => <Person key={p.id} of={p} mood="wait" />)}
        <p>{say(state, r, 'full')}</p>
      </div>
    ))}
  </div>
);
/** What else is missing, next to the reason of the shelf. Only numbers are short enough to stand on a box. */
export function tagOf(state: State, fit: Fit): string | undefined {
  const r = fit.reasons.slice(1).find((x) => x.why === 'few' || x.why === 'many');
  return r && say(state, r, 'tag');
}
/** What helps: another phone, another person or another device can join with the code. Nothing helps against too many or too far. */
export const codeHelps = (fit: Fit): boolean => fit.reasons.length > 0 && !fit.reasons.some((r) => r.why === 'apart' || r.why === 'many');
export const needsScreen = (fit: Fit): boolean => fit.reasons.some((r) => r.why === 'screen');

/** By game: everybody who would like to play it, without whoever chooses or sits out */
export const wishesFor = (state: State, game: string): Member[] => state.company.people.filter((p) => p.id !== state.company.host && !p.rests && state.wishes[p.id] === game);
export const hostOf = (state: State): Member | undefined => state.company.people.find((p) => p.id === state.company.host);
/** From the round to the start page, above everything that a phone shows in the lobby. Like the strip above a game, one step further out. */
export const LeaveBar = ({ code, onLeave }: { code: string; onLeave(): void }) => (
  <div class="lb-bar"><button type="button" onClick={onLeave}><i aria-hidden="true" /><span>{text.leaveRound}</span></button><p>{text.code} <b>{code}</b></p></div>
);
export const Wishes = ({ of }: { of: Member[] }) => (of.length ? <span class="lb-wishes">{of.map((p) => <Person key={p.id} of={p} />)}</span> : null);

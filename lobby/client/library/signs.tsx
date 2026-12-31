/** @jsxImportSource preact */
/** All signs of the library, drawn in the colour of the text on a grid of 48, and the things that stand about on the shelves */
import type { JSX } from 'preact';
import { menuSign, type Place } from '../../../sdk/controllers';

const SIGNS = {
  controller: <g><path fill="currentColor" fill-rule="evenodd" d="M15 11H33Q42 11 45 24Q48 38 41 39Q37 39 32 32H16Q11 39 7 39Q0 38 3 24Q6 11 15 11ZM12.5 17.5V21H9V25H12.5V28.5H16.5V25H20V21H16.5V17.5ZM30 25.5A3 3 0 1 0 30 19.5A3 3 0 1 0 30 25.5ZM37 27.5A3 3 0 1 0 37 21.5A3 3 0 1 0 37 27.5Z"/></g>,
  phone: <g><path fill="currentColor" fill-rule="evenodd" d="M16 2H32Q37 2 37 7V41Q37 46 32 46H16Q11 46 11 41V7Q11 2 16 2ZM16 8V36H32V8ZM24 43.5A2.2 2.2 0 1 0 24 39A2.2 2.2 0 1 0 24 43.5Z"/></g>,
  keyboard: <g><path fill="currentColor" fill-rule="evenodd" d="M6 10H42Q47 10 47 15V33Q47 38 42 38H6Q1 38 1 33V15Q1 10 6 10ZM7 16V20H12V16ZM16 16V20H21V16ZM26 16V20H31V16ZM36 16V20H41V16ZM7 23V27H12V23ZM16 23V27H21V23ZM26 23V27H31V23ZM36 23V27H41V23ZM13 30V34H35V30Z"/></g>,
  laptop: <g><path fill="currentColor" fill-rule="evenodd" d="M10 8H38Q42 8 42 12V32H6V12Q6 8 10 8ZM11.5 13V28H36.5V13Z"/><path fill="currentColor" d="M1 35H47Q47 41 41 41H7Q1 41 1 35Z"/></g>,
  people: <g><circle cx="16" cy="14" r="8" fill="currentColor"/><path d="M2 40Q2 25 16 25Q30 25 30 40Z" fill="currentColor"/><circle cx="34" cy="17" r="6.5" fill="currentColor"/><path d="M34 40Q34 31 29.5 27Q46 23 46 40Z" fill="currentColor"/></g>,
  clock: <g><circle cx="24" cy="24" r="19" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 13V24L32 29" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>,
  couch: <g><rect x="7" y="4" width="34" height="23" rx="4" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9" cy="40" r="5.5" fill="currentColor"/><circle cx="24" cy="40" r="5.5" fill="currentColor"/><circle cx="39" cy="40" r="5.5" fill="currentColor"/></g>,
  own: <g><rect x="3" y="6" width="17" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><rect x="28" y="6" width="17" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="11.5" cy="35" r="7" fill="currentColor"/><circle cx="36.5" cy="35" r="7" fill="currentColor"/></g>,
  left: <g><path d="M31 8L15 24L31 40" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></g>,
  right: <g><path d="M17 8L33 24L17 40" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></g>,
  more: <g><path d="M6 13H42M6 24H42M6 35H42" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><circle cx="31" cy="13" r="6" fill="currentColor"/><circle cx="16" cy="24" r="6" fill="currentColor"/><circle cx="33" cy="35" r="6" fill="currentColor"/></g>,
  cup: <g><path d="M5 19H35V31Q35 42 24 42H16Q5 42 5 31Z" fill="currentColor"/><path d="M35 23H38Q44 23 44 28.5Q44 34 38 34H34" fill="none" stroke="currentColor" stroke-width="4.5"/><path d="M14 4Q10 8.5 14 13M25 4Q21 8.5 25 13" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></g>,
  plus: <g><path d="M24 8V40M8 24H40" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/></g>,
};
export type SignId = keyof typeof SIGNS;
export const Sign = ({ id }: { id: SignId }) => <svg class="lb-sign" viewBox="0 0 48 48" aria-hidden="true">{SIGNS[id]}</svg>;

const AT: Readonly<Record<Place, readonly [number, number]>> = { upper: [24, 8.5], left: [8.5, 24], right: [39.5, 24], lower: [24, 39.5] };
/** Which of the four buttons of this controller, by where it is, and the letter on it if it has one. pad: what the browser calls the controller. */
export function PadButton({ pad, does }: { pad: string; does: 'confirm' | 'back' | 'special' }) {
  const { place, letter } = menuSign(pad, does), wide = letter ? 82 : 48;
  return (
    <svg class="lb-sign" viewBox={`0 0 ${wide} 48`} style={letter ? { width: `${(wide / 48).toFixed(2)}em` } : undefined} aria-hidden="true" data-button={place} data-letter={letter || undefined}>
      {(Object.keys(AT) as Place[]).map((p) => (p === place
        ? <circle key={p} cx={AT[p][0]} cy={AT[p][1]} r="8" fill="currentColor" />
        : <circle key={p} cx={AT[p][0]} cy={AT[p][1]} r="6" fill="none" stroke="currentColor" stroke-width="3.5" />))}
      {letter && <text x="67" y="37" text-anchor="middle" font-size="37" font-weight="800" fill="currentColor">{letter}</text>}
    </svg>
  );
}
export const KeyCap = ({ children }: { children: string }) => <kbd class="lb-key">{children}</kbd>;

const THINGS: readonly { box: string; of: JSX.Element }[] = [
  { box: '0 0 120 120', of: <g><path d="M60 58V112" stroke="#37123f" stroke-width="6"/><path d="M36 114H84V120H36Z" fill="#37123f"/><path d="M38 8H82L102 62H18Z" fill="#fff6e6"/><path d="M38 8H82L85 16H35Z" fill="#fff"/><path d="M22 52H98L102 62H18Z" fill="#ffdf94"/></g> },
  { box: '0 0 100 120', of: <g><path d="M50 86Q48 60 52 34" stroke="#0f5f35" stroke-width="5" fill="none"/><path d="M50 70Q14 74 6 44Q42 38 50 70Z" fill="#16834a"/><path d="M52 60Q54 22 90 20Q92 58 52 60Z" fill="#16834a"/><path d="M50 44Q22 32 32 2Q62 10 50 44Z" fill="#1d9a58"/><path d="M51 82Q76 84 92 66Q70 52 51 82Z" fill="#1d9a58"/><path d="M26 84H74L68 120H32Z" fill="#d8372f"/><path d="M23 82H77V93H23Z" fill="#b92a23"/></g> },
  { box: '0 0 120 120', of: <g><rect x="6" y="34" width="18" height="86" rx="3" fill="#2463d6"/><rect x="26" y="22" width="22" height="98" rx="3" fill="#cf2f86"/><rect x="50" y="44" width="16" height="76" rx="3" fill="#0b7f8f"/><g transform="rotate(14 96 120)"><rect x="74" y="28" width="20" height="92" rx="3" fill="#8a3fd1"/></g><path d="M10 48H20M30 38H44M53 58H63" stroke="#fff" stroke-width="4" opacity=".7"/></g> },
];
/** Free places on a shelf are not empty. One gets the plant, more of them everything. */
export const Decor = ({ places }: { places: number }) => (
  <div class="lb-fill" style={{ gridColumn: `span ${places}` }} aria-hidden="true">
    {(places === 1 ? THINGS.slice(1, 2) : THINGS).map((t, i) => <svg key={i} class="lb-decor" viewBox={t.box}>{t.of}</svg>)}
  </div>
);

/** Shared parts for the frame and for games */
import type { ComponentChildren, JSX } from 'preact';
import { COLORS } from '../colors';
import { text } from '../texts/index';

export { COLORS };

const FACES = {
  /** Awake, looks at you */
  wait: <g><ellipse cx="37" cy="47" rx="5" ry="6.5" /><ellipse cx="63" cy="47" rx="5" ry="6.5" /><path d="M43 64h14" /></g>,
  happy: <g><path d="M30 49q7-9 14 0M56 49q7-9 14 0M38 61q12 13 24 0" /></g>,
  sleep: <g><path d="M30 47q7 7 14 0M56 47q7 7 14 0M45 65h10" /></g>,
};
export type Mood = keyof typeof FACES;

/** Everybody is a cushion on the couch */
export function Cushion({ color, mood = 'wait', crown, size }: { color: number; mood?: Mood; crown?: boolean; size?: string }) {
  return (
    <svg class={`cushion mood-${mood}`} viewBox="0 -14 100 114" style={size ? { width: size } : undefined} aria-hidden="true">
      <path d="M9 14Q50 3 91 14Q99 52 91 91Q50 101 9 91Q1 52 9 14Z" fill={COLORS[color % COLORS.length]} />
      <path d="M17 21Q50 13 83 21" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="5" stroke-linecap="round" />
      <g class="face" fill="#fff" stroke="none">{FACES[mood]}</g>
      {crown && <path class="crown" d="M27 11L23-10L38-1L50-13L62-1L77-10L73 11Q50 5 27 11Z" fill="#fff" stroke="#37123f" stroke-width="4" stroke-linejoin="round" />}
    </svg>
  );
}

/** The seats at the bottom of the TV, in hundredths of its width: a name, or the points if they are wider, beside the figure. Always from six people on. */
export const tightRow = (names: readonly string[]): boolean => names.reduce((sum, name) => sum + 9.4 + Math.max(10.3, name.length * 1.04), 0) > 98.8;

export function Button({ kind = 'main', class: cls = '', ...rest }: { kind?: 'main' | 'second' | 'quiet'; class?: string } & Omit<JSX.IntrinsicElements['button'], 'class'>) {
  return <button type="button" class={`button ${kind} ${cls}`} {...rest} />;
}

/** The middle of the phone: a picture, one sentence, and what to do */
export function Message({ picture, title, children }: { picture?: ComponentChildren; title: string; children?: ComponentChildren }) {
  return (
    <div class="message">
      {picture && <div class="message-picture">{picture}</div>}
      <div class="message-words"><h1>{title}</h1>{children}</div>
    </div>
  );
}

export const Delete = () => (
  <svg viewBox="0 0 48 36" aria-hidden="true"><path d="M16 4h26a3 3 0 0 1 3 3v22a3 3 0 0 1-3 3H16L3 18Z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round" /><path d="M22 12l12 12M34 12L22 24" stroke="currentColor" stroke-width="4" stroke-linecap="round" /></svg>
);

/** Like on a telephone. The value is what has been typed so far. */
/** corner: something for the free place next to the 0 */
export function Keypad({ value, digits, onChange, corner }: { value: string; digits: number; onChange(value: string): void; corner?: ComponentChildren }) {
  const add = (d: string) => { if (value.length < digits && !(d === '0' && !value)) onChange(value + d); };
  return (
    <div class="keypad">
      {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => <button type="button" key={d} onClick={() => add(d)}>{d}</button>)}
      {corner ?? <span />}
      <button type="button" onClick={() => add('0')}>0</button>
      <button type="button" class="delete" aria-label={text.delete} disabled={!value} onClick={() => onChange(value.slice(0, -1))}><Delete /></button>
    </div>
  );
}

export const TvIcon = () => (
  <svg viewBox="0 0 100 80" aria-hidden="true"><rect x="5" y="5" width="90" height="58" rx="12" fill="#37123f" /><rect x="13" y="13" width="74" height="42" rx="7" fill="#fff" /><path d="M30 74h40" stroke="#37123f" stroke-width="8" stroke-linecap="round" /><circle cx="38" cy="34" r="8" fill="#d8372f" /><circle cx="58" cy="30" r="11" fill="#ffc63f" /></svg>
);

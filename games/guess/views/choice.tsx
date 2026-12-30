/** A sound, and four answers to choose from */
import { useEffect, useRef, useState } from 'preact/hooks';
import { COLORS } from '../../../frame/client/parts';
import { Near, Worth } from '../close/picture';
import { Figure } from '../../../frame/client/figures';
import { playFile, soundReady } from '../../../frame/client/sound';
import type { QuestionView, ScreenView } from '../rules';
import { ALMOST } from '../words/match';
import { quoted } from '../words/texts/index';
import type { FlagColor } from '../types';
import { TIME, hash } from '../shared';
import { text } from '../texts/index';
import type { RevealProps } from './kinds';
import { Photo } from './pictures';

const files = import.meta.glob<string>('../sounds/*.mp3', { eager: true, query: '?url', import: 'default' });
const addresses = new Map(Object.keys(files).map((path) => [hash(path.split('/').pop()!), files[path]!]));

export const Speaker = ({ playing = false }: { playing?: boolean }) => (
  <svg class={playing ? 'playing' : ''} viewBox="0 0 220 220" aria-hidden="true">
    <circle cx="110" cy="110" r="106" fill="#fff" />
    <path d="M52 88h26l36-32v108l-36-32H52Z" fill="#37123f" stroke="#37123f" stroke-width="8" stroke-linejoin="round" />
    <path class="wave" d="M136 84q18 26 0 52" /><path class="wave" d="M156 66q32 44 0 88" />
  </svg>
);

/** Plays by itself when the question appears, and again whenever somebody wants to. With the answers beside it, if there are some to choose from. */
/** Of a flag, to help with its anthem. White needs its edge. */
const FLAG: Readonly<Record<FlagColor, string>> = { black: '#1d1d1b', blue: '#1b4fb0', gold: '#f2b632', green: '#16834a', lightblue: '#7ec4ea', orange: '#f28c28', red: '#d8372f', white: '#fff', yellow: '#ffd93b' };
const FlagColors = ({ colors }: { colors: readonly FlagColor[] }) => (
  <div class="flag-colors"><p>{text.flagColors}</p><div>{colors.map((c) => <span key={c} aria-label={text.colors[c]}><i style={{ background: FLAG[c] }} /><b>{text.colors[c]}</b></span>)}</div></div>
);

export function SoundAsk({ question, again }: { question: QuestionView; again: number }) {
  const [playing, setPlaying] = useState(false), [silent, setSilent] = useState(false);
  const stop = useRef<() => void>(() => undefined);
  const address = addresses.get(question.sound ?? '');
  useEffect(() => {
    if (!address) return;
    let over = false;
    // The chime of a new question is over first
    const timer = window.setTimeout(() => {
      setSilent(!soundReady());
      setPlaying(true);
      playFile(address, () => { if (!over) setPlaying(false); }).then((end) => { if (over) end(); else stop.current = end; }, () => { if (!over) setPlaying(false); });
    }, again ? 0 : 1300);
    return () => { over = true; window.clearTimeout(timer); stop.current(); };
  }, [address, again]);
  return (
    <div class={`listen ${question.options || question.colors ? '' : 'alone'}`}>
      <Speaker playing={playing} />
      {question.options && <div class="tiles">{question.options.map((o) => <b key={o}>{o}</b>)}</div>}
      {question.colors && <FlagColors colors={question.colors} />}
      {silent && <p class="silent">{text.silent}</p>}
    </div>
  );
}

const Tiles = ({ question }: { question: QuestionView }) => <div class="tiles">{question.options?.map((o) => <b key={o}>{o}</b>)}</div>;
/** Something from very near, and what it might be. If it gets wider: what an answer is worth now. */
export const CloseAsk = ({ question }: { question: QuestionView }) => (
  <div class="close"><div><Near question={question} /></div><div class="close-side"><Tiles question={question} />{question.kind === 'zoom' && <Worth question={question} />}</div></div>
);
/** Everybody's guess, then slowly back to the whole picture, and only then which of them is right */
export function CloseReveal(props: RevealProps) {
  const { view, question } = props, late = useRef(view.step > 0), delay = useUnveil(view);
  return <div class="close"><div><Near question={question} unveil={delay} whole={late.current} /></div><ChoiceReveal {...props} /></div>;
}
/** When everybody's guess has appeared */
export const useUnveil = ({ guesses }: Pick<ScreenView, 'guesses'>): number => useRef(TIME.beforeGuesses + guesses.length * TIME.perGuess).current;

/** Names are short. Whatever else somebody has typed is cut off, so that eight of them have room. */
const brief = (typed: string): string => (typed.length > 24 ? `${typed.slice(0, 20).trim()} ...` : typed);
/** Who is this? With four answers beside the photo, or without if everybody types the name */
export const WhoAsk = ({ question }: { question: QuestionView }) => (question.options ? <div class="close"><div><Photo question={question} /></div><Tiles question={question} /></div> : <Photo question={question} />);
export function WhoReveal(props: RevealProps) {
  const { view, question, players } = props, right = view.answer?.value as string | undefined;
  if (question.options) return <div class="close"><div><Photo question={question} /></div><ChoiceReveal {...props} /></div>;
  const all = players.flatMap((p) => view.guesses.filter((g) => g.id === p.id).map((g) => ({ p, ...g })));
  return (
    <div class="close who">
      <div class="who-left"><div><Photo question={question} /></div>{right !== undefined && <strong>{right}</strong>}</div>
      <div class={`who-cards ${all.length > 4 ? 'two' : ''}`}>
        {all.map(({ p, value, points }, i) => (
          <div key={p.id} class={(points ?? 0) >= ALMOST ? 'right' : ''} data-from={p.id} style={{ '--color': COLORS[p.color], '--delay': `${TIME.beforeGuesses + i * TIME.perGuess}ms` }}><b>{p.name}</b><span>{quoted(brief(value as string))}</span></div>
        ))}
      </div>
    </div>
  );
}

export function ChoiceReveal({ view, question, players }: RevealProps) {
  const right = view.answer?.value;
  return (
    <div class="tiles large">
      {question.options?.map((o) => {
        const by = players.filter((p) => view.guesses.some((g) => g.id === p.id && g.value === o));
        return (
          <div key={o} class={right === undefined ? '' : right === o ? 'right' : 'other'}>
            <b>{o}</b>
            <span>{by.map((p, i) => <i key={p.id} data-from={p.id} style={{ '--delay': `${900 + i * 400}ms`, color: COLORS[p.color] }}><Figure look={p.look} color={p.color} mood={right === o ? 'happy' : 'wait'} /></i>)}</span>
          </div>
        );
      })}
    </div>
  );
}

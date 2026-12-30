/** A sound, and four answers to choose from */
import { useEffect, useRef, useState } from 'preact/hooks';
import { COLORS } from '../../../frame/client/parts';
import { Figure } from '../../../frame/client/figures';
import { playFile, soundReady } from '../../../frame/client/sound';
import type { QuestionView } from '../rules';
import { hash } from '../shared';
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

/** Plays by itself when the question appears, and again whenever the host wants to. With the answers beside it, if there are some to choose from. */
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
    <div class={`listen ${question.options ? '' : 'alone'}`}>
      <Speaker playing={playing} />
      {question.options && <div class="tiles">{question.options.map((o) => <b key={o}>{o}</b>)}</div>}
      {silent && <p class="silent">{text.silent}</p>}
    </div>
  );
}

/** Something from very near, and what it might be. Here it stays as near as it was at first, however much the phones show by now. */
export const CloseAsk = ({ question }: { question: QuestionView }) => (
  <div class="close"><div><Photo question={question} /></div><div class="tiles">{question.options?.map((o) => <b key={o}>{o}</b>)}</div></div>
);
export const CloseReveal = (props: RevealProps) => <div class="close"><div><Photo question={props.question} /></div><ChoiceReveal {...props} /></div>;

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

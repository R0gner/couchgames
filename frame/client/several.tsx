/** Where several can be on: a list to switch them on and off, alone or a whole group with one tap. What is in a group is folded out below it. */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { Choice, Option } from '../../games/views';
import { text } from '../texts/index';
import { allOf, type Value } from './chosen';
import { Button } from './parts';

/** on: all of it, some of it, nothing */
const Tick = ({ on }: { on: boolean | 'mixed' }) => (
  <svg class="several-tick" viewBox="0 0 40 40" aria-hidden="true">
    <circle cx="20" cy="20" r="17" fill={on ? '#16834a' : 'none'} stroke={on ? '#16834a' : 'currentColor'} stroke-width="3" />
    {on && <path d={on === 'mixed' ? 'M12 20h16' : 'M11 21l6 6 12-14'} fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />}
  </svg>
);
const Fold = () => <svg class="several-fold" viewBox="0 0 40 24" aria-hidden="true"><path d="M6 5l14 13L34 5" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" /></svg>;

const singles = (o: Option): Value[] => (o.parts ?? [o]).map((p) => p.value);

export function Several({ choice, value, onDone }: { choice: Choice; value: Value[]; onDone(value: Value[]): void }) {
  const [on, setOn] = useState(value), [last, setLast] = useState(false), [open, setOpen] = useState<Value[]>([]), [fade, setFade] = useState('');
  const list = useRef<HTMLDivElement>(null), opened = useRef<HTMLDivElement | null>(null);
  const countOf = (o: Option): number => singles(o).filter((v) => on.includes(v)).length;
  const isOn = (o: Option): boolean | 'mixed' => { const n = countOf(o); return n === singles(o).length ? true : n > 0 && 'mixed'; };

  /** Whatever is not completely on goes on completely, only then off */
  const tap = (o: Option) => {
    const these = singles(o), off = isOn(o) === true;
    const next = allOf(choice).filter((v) => (these.includes(v) ? !off : on.includes(v)));
    // One has to stay
    setLast(!next.length);
    if (next.length) setOn(next);
  };

  /** Where the list goes on it fades away */
  const look = useCallback(() => {
    const el = list.current;
    if (el) setFade(`${el.scrollTop > 2 ? 'more-above' : ''} ${el.scrollTop + el.clientHeight < el.scrollHeight - 2 ? 'more-below' : ''}`);
  }, []);
  // What was folded out is shown, and nothing moves further than it has to
  useLayoutEffect(() => {
    const el = list.current, group = opened.current;
    if (el && group) {
      // So far that its end does not fade away
      const box = el.getBoundingClientRect(), its = group.getBoundingClientRect(), below = its.bottom + 26 - box.bottom;
      if (below > 0) el.scrollTop += Math.min(below, its.top - box.top);
      opened.current = null;
    }
    look();
  }, [open, look]);
  useEffect(() => { window.addEventListener('resize', look); return () => window.removeEventListener('resize', look); }, [look]);

  const row = (o: Option) => (
    <button type="button" class={`several-one ${isOn(o) ? 'on' : ''}`} aria-pressed={isOn(o)} onClick={() => tap(o)}>
      <Tick on={isOn(o)} />{o.picture && <img src={o.picture} alt="" />}<span>{o.name}</span>
    </button>
  );
  return (
    <div class="phone several">
      <h1>{last ? text.oneStays : choice.title}</h1>
      <div class={`several-all ${fade}`} ref={list} onScroll={look}>
        {choice.options.map((o) => {
          const wide = open.includes(o.value), count = o.parts && text.someOf(countOf(o), o.parts.length);
          return (
            <div class={`several-group ${wide ? 'open' : ''}`} key={o.value}>
              <div class="several-head">
                {row(o)}
                {count && <button type="button" class="several-open" aria-expanded={wide} aria-label={`${o.name}: ${count}`} onClick={(e) => {
                  opened.current = wide ? null : e.currentTarget.closest('.several-group');
                  setOpen(wide ? open.filter((v) => v !== o.value) : open.concat(o.value));
                }}><span>{count}</span><Fold /></button>}
              </div>
              {wide && <div class="several-parts">{o.parts!.map((p) => <div key={p.value}>{row(p)}</div>)}</div>}
            </div>
          );
        })}
      </div>
      <Button onClick={() => onDone(on)}>{text.done}</Button>
    </div>
  );
}

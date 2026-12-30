/** One question of one kind, alone on one device: the picture of the TV on top, the phone below. The rules run in the browser, there is no server. */
import { useEffect, useState } from 'preact/hooks';
import type { Context } from '../../../frame/game';
import { Button } from '../../../frame/client/parts';
import { allowSound } from '../../../frame/client/sound';
import type { SessionView } from '../../../frame/protocol';
import { language } from '../../../frame/texts/language';
import { known, remember } from '../../../frame/client/known';
import { load } from '../../../frame/client/store';
import { byHash, hash } from '../../../frame/hash';
import { ids } from '../ids';
import { PLAN, drafted, pilesOf, type Sort } from '../pick';
import { guess, makersFor, only, type State } from '../rules';
import { text } from '../texts/index';
import type { Question } from '../types';
import { views } from './index';
import { viewsOf } from './kinds';

const names = byHash(ids);
/** The same memory as that of the games, so that a real one in this browser does not ask it again. The longest ago first. */
const before = (): Set<string> => new Set(Object.entries(known()).sort(([, a], [, b]) => a - b).flatMap(([name]) => names.get(name) ?? []));

/** Preact wants units */
const box = (all: Record<string, number>) => Object.fromEntries(Object.entries(all).map(([k, v]) => [k, `${v}px`]));
const ME = 'me', TV = { width: 1280, height: 720 };
/** The phone needs this much, the TV gets what is left */
const PHONE_HEIGHT = 520;

export function Trial() {
  const [seen] = useState(before);
  const [sort, setSort] = useState<Sort | null>(null);
  const [state, setState] = useState<State | null>(null);
  const [, draw] = useState(0);
  const [size, setSize] = useState({ width: innerWidth, height: innerHeight });
  const context = (): Context => ({
    now: Date.now(), random: Math.random, host: ME, language: language(), seen, use: (id) => { seen.delete(id); seen.add(id); remember([hash(id)], Math.floor(Date.now() / 86_400_000)); },
    players: [{ id: ME, name: load<string>('name') ?? 'Test', color: 1, look: 'grandpa', here: true }],
  });
  useEffect(() => {
    document.documentElement.classList.add('trial');
    const resized = (): void => setSize({ width: innerWidth, height: innerHeight });
    window.addEventListener('resize', resized);
    return () => { document.documentElement.classList.remove('trial'); window.removeEventListener('resize', resized); };
  }, []);
  useEffect(() => {
    if (!state) return;
    const timer = window.setInterval(() => { guess.tick(state, context()); draw((n) => n + 1); }, 250);
    return () => window.clearInterval(timer);
  }, [state]);

  const play = (which: Sort): void => {
    allowSound();
    const ctx = context(), question: Question | undefined = pilesOf(ctx, 1, makersFor(ctx), drafted(ctx.language)).get(which)?.[0];
    if (!question) return;
    setSort(which);
    setState(only([question], ctx));
  };

  if (!state || !sort) {
    const ctx = context(), piles = pilesOf(ctx, 1, makersFor(ctx), drafted(ctx.language));
    const all = (Object.keys(PLAN) as Sort[]).filter((s) => { const q = piles.get(s)?.[0]; return !!q && !!viewsOf(q.kind); });
    return (
      <div class="trial-list">
        <h1>{text.trial}</h1>
        {all.map((s) => <Button key={s} kind="second" onClick={() => play(s)}>{PLAN[s].on ? text.sorts[s] : text.switchedOff(text.sorts[s])}</Button>)}
      </div>
    );
  }

  const ctx = context(), over = state.phase === 'end', showing = state.phase === 'show';
  // Once it is over the last picture stays until "Nächste"
  const shown: State = over ? { ...state, phase: 'show', step: 2 } : state;
  const wide = size.width > size.height;
  const tvWidth = wide ? size.width * 0.58 : Math.min(size.width, showing || over ? size.width : Math.min(size.width - 104, Math.max(190, ((size.height - PHONE_HEIGHT) * 16) / 9)));
  const tvHeight = (tvWidth * 9) / 16, bar = wide || size.width - tvWidth >= 100 ? 0 : 68;
  const session: SessionView = {
    code: 'TEST', host: ME, game: 'guess', over: false, renewed: false, language: ctx.language, otherwise: [], played: 0, you: ME,
    players: ctx.players.map((p) => ({ ...p, points: 0 })),
  };
  const buttons = (
    <>
      <Button kind="second" onClick={() => play(sort)}>{text.trialNext}</Button>
      <Button kind="second" onClick={() => setState(null)}>{text.trialAll}</Button>
    </>
  );
  const phone = wide ? { left: tvWidth, top: 0, width: size.width - tvWidth, height: size.height } : { left: 0, top: tvHeight + bar, width: size.width, height: size.height - tvHeight - bar };
  return (
    <div class="trial-page">
      <div class="trial-tv" style={box({ width: tvWidth, height: tvHeight })}>
        <div style={{ ...box(TV), transform: `scale(${tvWidth / TV.width})` }}><views.Screen session={{ ...session, you: null }} view={guess.screen(shown, ctx) as never} /></div>
      </div>
      <div class={`trial-buttons ${bar || wide ? 'row-of-two' : ''}`} style={box(wide ? { left: 0, top: tvHeight, width: tvWidth } : bar ? { left: 0, top: tvHeight, width: size.width } : { left: tvWidth, top: 0, width: size.width - tvWidth, height: tvHeight })}>{buttons}</div>
      <div class="trial-phone" style={box(phone)}>
        <views.Phone key={state.questions[0]!.id} session={session} view={guess.phone(shown, ME, ctx) as never} you={ME} isHost move={(m) => {
          // Only one question: going on means another one
          if ((m as { t?: string }).t === 'next') { play(sort); return; }
          guess.move(state, ME, m, context());
          draw((n) => n + 1);
        }} again={() => play(sort)} lobby={() => setState(null)} />
      </div>
    </div>
  );
}

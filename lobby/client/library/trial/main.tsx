/** @jsxImportSource preact */
/** Trial page for the library (#32): every screen with pretended groups, for TV, phone and controllers. Groups that the real lobby cannot have yet are only here (#27). */
import { render } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { useButtons } from '../../../../frame/client/buttons';
import { LanguageButton, change, deviceLanguage, show } from '../../../../frame/client/language';
import { Button } from '../../../../frame/client/parts';
import '../../../../frame/client/style.css';
import { BigLibrary } from '../big';
import type { State, Want } from '../data';
import { Picture, nameOf } from '../parts';
import { PhoneLibrary } from '../phone';
import { COUNTS, GROUPS, stateOf, type GroupId } from './groups';
import { comeBack, reduce } from './reduce';
import { words, type ViewId } from './texts';
import './style.css';

interface Chosen { view?: ViewId; group?: GroupId; games?: number; last?: string }
const VIEWS: readonly ViewId[] = ['tv', 'host', 'guest', 'laptop'];
const GROUPS_FOR: Record<ViewId, readonly GroupId[]> = {
  tv: Object.keys(GROUPS) as GroupId[], host: ['couch', 'phones', 'mixed', 'eight'], guest: ['couch', 'phones', 'mixed', 'eight'], laptop: ['mixed'],
};
/** #view=tv&group=couch&games=4, so that every screen has an address */
function read(): Chosen {
  const p = new URLSearchParams(location.hash.slice(1)), view = VIEWS.find((v) => v === p.get('view')), group = view && GROUPS_FOR[view].find((g) => g === p.get('group')), games = Number(p.get('games'));
  return { view, group, games: group && games >= 1 && games <= 100 ? games : undefined, last: p.get('last') || undefined };
}
const to = (c: Chosen): void => { location.hash = new URLSearchParams(Object.entries(c).filter(([, v]) => v !== undefined).map(([k, v]) => [k, String(v)])).toString(); };

function Choose({ chosen, onLanguage }: { chosen: Chosen; onLanguage(): void }) {
  const t = words(), { view, group } = chosen, back = () => to(group ? { view } : {});
  useButtons('#app', back);
  const list: { name: string; next: Chosen }[] = !view ? VIEWS.map((v) => ({ name: t.views[v], next: { view: v } }))
    : !group ? GROUPS_FOR[view].map((g) => ({ name: t.groups[g], next: { view, group: g } }))
      : COUNTS.map((games) => ({ name: t.games(games), next: { view, group, games } }));
  return (
    <div class="phone centered"><div class="message trial-library"><h1>{view ? (group ? t.howMany : t.who) : t.what}</h1>
      {list.map((o) => <Button key={o.name} kind="second" onClick={() => to(o.next)}>{o.name}</Button>)}
      {view ? <Button kind="quiet" onClick={back}>{t.back}</Button> : <LanguageButton onChange={onLanguage} />}
    </div></div>
  );
}

function Playing({ state, game, onBack }: { state: State; game: string; onBack(): void }) {
  const t = words(), g = state.games.find((x) => x.description.id === game)!;
  useButtons('#app', onBack);
  return <div class="phone centered"><div class="message"><div class="trial-picture"><Picture game={g} /></div><div class="message-words"><h1>{t.begins(nameOf(g))}</h1><Button onClick={onBack}>{t.home}</Button></div></div></div>;
}

function Scene({ view, group, games, last }: { view: ViewId; group: GroupId; games: number; last?: string }) {
  const [state, set] = useState(() => stateOf(group, games, last ?? null)), [playing, play] = useState<string | null>(null);
  const device = view === 'laptop' ? 'laptop' : 'tv';
  const send = (want: Want): void => {
    set((s) => reduce({ ...s, back: false }, want, device, words().guest));
    if (want.t === 'start') play(want.game);
  };
  // Who chooses may have changed, but a phone stays the phone of its owner
  const you = view === 'guest' ? 'dora' : 'ada', big = (view === 'tv' || view === 'laptop') && !playing;
  document.documentElement.classList.toggle('tv', big);
  if (playing) return <Playing state={state} game={playing} onBack={() => { play(null); set((s) => comeBack(s, playing)); }} />;
  return big ? <BigLibrary state={state} device={device} send={send} extras={[{ name: words().other, does: () => { show(change()); set((s) => ({ ...s })); } }, { name: words().back, does: () => to({}) }]} onBack={() => to({})} /> : <PhoneLibrary state={state} you={you} send={send} />;
}

function Trial() {
  const [chosen, set] = useState(read), [, again] = useState(0);
  useEffect(() => { const changed = () => set(read()); window.addEventListener('hashchange', changed); return () => window.removeEventListener('hashchange', changed); }, []);
  const { view, group, games, last } = chosen;
  if (view && group && games) return <Scene key={location.hash} view={view} group={group} games={games} last={last} />;
  document.documentElement.classList.remove('tv');
  return <Choose key={location.hash} chosen={chosen} onLanguage={() => { show(change()); again((n) => n + 1); }} />;
}

show(deviceLanguage());
render(<Trial />, document.getElementById('app')!);

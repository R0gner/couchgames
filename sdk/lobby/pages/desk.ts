/** The desk of the test lobby: all devices next to each other, and everything that can happen to a group */
import type { Mode } from '../../contract';
import type { Action, DeskView } from '../wire';
import { button, el, line } from './dom';
import { pad } from './pad';

type Someone = DeskView['members'][number];
const at = (id: string): HTMLElement => document.getElementById(id)!, refused = at('refused');
let view: DeskView | null = null;
const send = line('', (m) => {
  if (m.t === 'desk') show(m.view);
  if (m.t !== 'refused') return;
  refused.textContent = m.text;
  refused.hidden = false;
  setTimeout(() => { refused.hidden = true; }, 6000);
});
const act = (action: Action): void => send({ t: 'act', action });

/** Only what is different is made anew, so that no open list is closed */
const before = new Map<string, string>();
function part(id: string, of: unknown, make: () => (Node | string | null)[]): void {
  const now = JSON.stringify(of);
  if (before.get(id) === now) return;
  before.set(id, now);
  at(id).replaceChildren(...make().filter((n): n is Node | string => n !== null));
}
const select = (label: string, options: readonly (readonly [value: string, text: string])[], value: string, change: (value: string) => void): HTMLElement => {
  const s = el('select', { 'aria-label': label, onchange: () => change(s.value) }, ...options.map(([v, text]) => el('option', { value: v }, text)));
  s.value = value;
  return s;
};

const MODES: Record<Mode, string> = { couch: 'At one screen (couch)', own: 'Own devices (own)' };
const LANGUAGES = [['en', 'English'], ['de', 'German']] as const;
const languages = (now: string) => [...LANGUAGES, ...(LANGUAGES.some(([l]) => l === now) ? [] : [[now, now] as const])];

/** Real controllers as in Firefox, where the lobby reads them and the game gets messages. Two that say different things about their buttons. */
const PASSED: readonly (readonly [use: string, label: string, padId: string])[] = [['controller xbox', 'Xbox controller in Firefox', '045e-02ea-Microsoft Xbox One S pad'], ['controller switch', 'Switch controller in Firefox', '057e-2009-Pro Controller']];
/** What somebody plays with, as one choice: an input, or `controller 0` for a real one */
const uses = (inputs: readonly string[]): [string, string][] => inputs.flatMap((i): [string, string][] => (i === 'controller' ? [['controller', 'Phone as controller'], ...[0, 1, 2, 3].map((n): [string, string] => [`controller ${n}`, `Real controller ${n}`]), ...PASSED.map(([use, label]): [string, string] => [use, label])] : [[i, { keyboard: 'Keyboard', touch: 'Touch screen', phone: 'Phone' }[i] ?? i]]));
const useOf = (m: Someone): string => (m.pad !== null ? `controller ${m.pad}` : !m.padId ? m.input : PASSED.find(([, , id]) => id === m.padId)?.[0] ?? m.padId);

const pads = new Map<string, HTMLElement>();
function row(v: DeskView, m: Someone): HTMLElement {
  const { id, name, picture, color, here } = m.person, known = uses(v.inputs), use = useOf(m), sharing = v.mode === 'own' && v.members.length > 1;
  const change = (value: string, device?: string): void => { const padId = PASSED.find(([p]) => p === value)?.[2] ?? (value === m.padId ? value : undefined), [input, n] = padId ? ['controller'] : value.split(' '); act({ do: 'change', person: id, input: input!, pad: n === undefined ? null : Number(n), padId, with: device }); };
  const clicks = m.input === 'controller' && m.pad === null;
  if (clicks && m.inside && !pads.has(id)) pads.set(id, pad(name, (held) => act({ do: 'press', person: id, held })));
  if (!clicks || !m.inside) pads.delete(id);
  return el('article', { class: here ? '' : 'away', style: `--color: ${color}` },
    el('div', { class: 'who' }, el('img', { src: picture, alt: '' }), el('b', {}, name), id === v.host ? el('span', { class: 'tag' }, 'Host') : button('Make host', () => act({ do: 'host', person: id }))),
    el('div', { class: 'line' },
      select(`What ${name} plays with`, known.some(([k]) => k === use) ? known : [[use, use], ...known], use, (value) => change(value, sharing && m.device !== id ? m.device : undefined)),
      sharing && select(`Where ${name} sits`, [[id, 'Own device'], ...v.members.filter((x) => x !== m).map((x): [string, string] => [x.person.id, `With ${x.person.name}`])], m.device, (device) => change(use, device === id ? undefined : device))),
    el('div', { class: 'line' },
      v.playing && (m.inside ? button('Leaves', () => act({ do: 'leave', person: id })) : button('Into the game', () => act({ do: 'enter', person: id }))),
      button(here ? 'Falls asleep' : 'Wakes up', () => act({ do: 'here', person: id, here: !here })),
      use === 'controller' && button(m.choosing ? 'Has a figure' : 'Chooses a figure', () => act({ do: 'choosing', person: id, on: !m.choosing })),
      button('Goes home', () => act({ do: 'remove', person: id }))),
    m.why !== '' && el('p', { class: 'why' }, `Not in the game: ${m.why}`),
    pads.get(id) ?? null);
}

// Devices stay where they are, otherwise their games would be loaded again
interface Shown { box: HTMLElement; bar: HTMLElement; frame: HTMLIFrameElement; size: number; key: string }
const devices = new Map<string, Shown>();
const SIZES: Record<string, readonly (readonly [w: number, h: number, name: string])[]> = {
  large: [[1280, 720, 'HD'], [1920, 1080, 'Full HD'], [1024, 768, 'Small laptop']],
  phone: [[360, 640, 'Phone, upright'], [640, 360, 'Phone, lying'], [360, 560, 'Smallest phone']],
};
const sizesOf = (v: DeskView, d: DeskView['devices'][number]) => SIZES[d.role === 'phone' || v.members.some((m) => m.device === d.id && m.input === 'touch') ? 'phone' : 'large']!;

function fit(s: Shown, [w, h]: readonly [number, number, string]): void {
  const most = Math.max(200, at('devices').clientWidth - 32), wide = Math.min(w, most, devices.size > 1 ? Math.max(w > h ? 620 : 0, most * 0.6) : most, (innerHeight - 90) * (w / h)), scale = wide / w;
  Object.assign(s.frame.style, { width: `${w}px`, height: `${h}px`, transform: `scale(${scale})` });
  Object.assign((s.frame.parentElement!).style, { width: `${w * scale}px`, height: `${h * scale}px` });
}

function showDevices(v: DeskView): void {
  for (const [id, s] of devices) if (!v.devices.some((d) => d.id === id)) { s.box.remove(); devices.delete(id); }
  for (const d of v.devices) {
    let s = devices.get(d.id);
    if (!s) {
      const bar = el('div', { class: 'bar' }), frame = el('iframe', { src: `/device/${encodeURIComponent(d.id)}`, title: d.label, allow: document.body.dataset.allow });
      s = { box: el('figure', {}, bar, el('div', { class: 'glass' }, frame)), bar, frame, size: 0, key: '' };
      devices.set(d.id, s);
      at('devices').append(s.box);
    }
    const shown = s, sizes = sizesOf(v, d), key = JSON.stringify([d.label, d.role, d.at, d.stuck, d.paused, d.away, s.size, sizes[0]]);
    if (key !== s.key) {
      s.key = key;
      s.box.classList.toggle('away', d.away);
      const state = d.stuck ? 'says nothing' : d.at === 'ready' ? 'ready' : d.at === 'started' ? 'started, not ready yet' : 'loading';
      s.bar.replaceChildren(el('b', {}, d.label), el('span', {}, `${d.role}, ${state}`),
        select('Size', sizes.map(([,, name], i) => [String(i), name] as const), String(s.size), (i) => { shown.size = Number(i); showDevices(view!); }),
        button('Reload', () => act({ do: 'reload', device: d.id })), button(d.paused ? 'Resume' : 'Pause', () => act({ do: 'pause', device: d.id, on: !d.paused })),
        button('Own window', () => { window.open(`/device/${encodeURIComponent(d.id)}`, `couchgames-${d.id}`, 'popup'); }));
    }
    fit(s, sizes[s.size] ?? sizes[0]!);
  }
}

function show(v: DeskView): void {
  view = v;
  part('head', [v.name, v.game, v.mode, v.modes, v.language, v.shared, v.playing], () => [
    el('h1', {}, v.name), el('p', {}, el('a', { href: v.game, target: '_blank' }, 'The game without a lobby')),
    el('div', { class: 'line' }, select('Mode', v.modes.map((m) => [m, MODES[m]] as const), v.mode, (mode) => act({ do: 'mode', mode: mode as Mode }))),
    el('div', { class: 'line' }, el('label', {}, 'Devices ', select('Language of the devices', languages(v.language), v.language, (language) => act({ do: 'languages', language, shared: v.shared }))),
      el('label', {}, 'Shared ', select('Shared language', languages(v.shared), v.shared, (shared) => act({ do: 'languages', language: v.language, shared })))),
    v.playing ? button('Back to the lobby', () => act({ do: 'end' }), { class: 'main' }) : button('Start the game', () => act({ do: 'begin' }), { class: 'main' }),
  ]);
  part('people', [v.members, v.host, v.playing, v.inputs, v.mode], () => [
    el('h2', {}, `People: ${v.members.filter((m) => m.inside).length} in the game, for ${v.players.min} to ${v.players.max}`), ...v.members.map((m) => row(v, m)),
    button('Somebody comes in', () => act({ do: 'join', name: '' }), { class: 'main' }),
  ]);
  part('problems', v.problems, () => [
    el('h2', { class: v.problems.length ? 'bad' : 'good' }, v.problems.length ? `Problems: ${v.problems.length}` : 'No problems so far'),
    el('ul', {}, ...v.problems.map((p) => el('li', {}, p.device !== '' && el('b', {}, `${v.devices.find((d) => d.id === p.device)?.label ?? p.device}: `), p.text))),
    v.problems.length ? button('Forget them', () => act({ do: 'forget' })) : null,
  ]);
  const name = (id: string): string => v.members.find((m) => m.person.id === id)?.person.name ?? id;
  part('results', [v.results, v.members.map((m) => m.person.name)], () => (v.results.length ? [el('h2', {}, `Results: ${v.results.length}`),
    el('ul', {}, ...v.results.slice(-10).reverse().map((r) => el('li', {}, `${r.winners.length ? `${r.winners.map(name).join(', ')} won` : 'Nobody won'}, ${r.rounds} rounds. ${Object.entries(r.points).map(([p, n]) => `${name(p)} ${n}`).join(', ')}`)))] : []));
  const notes = at('notes').querySelector('ol')!;
  if ((at('notes') as HTMLDetailsElement).open) notes.replaceChildren(...v.notes.slice(-100).reverse().map((n) => el('li', { class: n.from }, `${n.from === 'game' ? 'from' : 'to'} ${n.device}: ${n.text}`)));
  showDevices(v);
}
at('notes').addEventListener('toggle', () => { if (view) show(view); });
addEventListener('resize', () => { if (view) showDevices(view); });

/** @jsxImportSource preact */
/** Trial for #25: does a game in a frame feel the same as on its own page? Goes again once that is known. */
import { render } from 'preact';
import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import './style.css';
import probeScript from './probe.js?url';
import { texts, type Device, type StepId, type Texts } from './texts';
import { Watch, lines, nothing, type Measured } from './watch';

declare const __BUILD__: string;
type Game = 'rotbox' | 'probe';
interface Answer { works: boolean | null; remark: string }
interface Saved { lang: 'en' | 'de'; device: Device; step: number; started: number; answers: Partial<Record<StepId, Answer>>; measured: Measured }

/** The tests put another page there. The Content Security Policy only allows this one anyway. */
const ROTBOX = (/^(localhost|127\.0\.0\.1|.*\.localhost)$/.test(location.hostname) && new URLSearchParams(location.search).get('rotbox')) || 'https://dev.rotbox.maxkroner.de/';
const STEPS: Record<Device, readonly (readonly [StepId, Game])[]> = {
  android: [['sound', 'probe'], ['change', 'rotbox'], ['touch', 'rotbox'], ['smooth', 'rotbox'], ['back', 'rotbox'], ['pads', 'probe'], ['sleep', 'rotbox'], ['awake', 'probe']],
  iphone: [['sound', 'probe'], ['change', 'rotbox'], ['touch', 'rotbox'], ['smooth', 'rotbox'], ['back', 'rotbox'], ['pads', 'probe'], ['sleep', 'rotbox'], ['awake', 'probe']],
  laptop: [['sound', 'probe'], ['change', 'rotbox'], ['keys', 'rotbox'], ['pads', 'probe'], ['padsAgain', 'rotbox'], ['escape', 'rotbox'], ['smooth', 'rotbox'], ['awake', 'probe']],
};
/**
 * No fullscreen in here on purpose: a game that goes full screen by itself takes it along when it is changed (tried out, see
 * #25). Rotbox does that on phones when a round begins, and goes on quietly if it may not.
 */
const ALLOW = ['autoplay', 'gamepad', 'screen-wake-lock', 'clipboard-write'].map((what) => `${what} *`).join('; ');

const KEY = 'couch.trial';
const load = (): Saved | null => { try { return JSON.parse(localStorage.getItem(KEY) ?? 'null') as Saved | null; } catch { return null; } };
const save = (s: Saved): void => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private window */ } };
const guess = (): Device => {
  if (/iPhone|iPad/.test(navigator.userAgent)) return 'iphone';
  return /Android/.test(navigator.userAgent) ? 'android' : 'laptop';
};
const isApp = (): boolean => (navigator as { standalone?: boolean }).standalone === true || (!document.fullscreenElement && window.matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches);
const fresh = (lang: Saved['lang'], device: Device): Saved => ({ lang, device, step: -1, started: Date.now(), answers: {}, measured: nothing() });

const escaped = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
/** The test game as a page without an origin. opened: when it was tapped, so that it can tell how long the first sound took. */
const probePage = (t: Texts, opened: number): string => `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>
html,body{height:100%;margin:0;overflow:hidden;background:#37123f;color:#fff;font:700 20px/1.3 sans-serif;-webkit-user-select:none;user-select:none;touch-action:none}
main{height:100%;box-sizing:border-box;padding:84px 24px 16px;max-width:900px;margin:auto}h1{margin:0 0 10px;font-size:28px;color:#ffc63f}p{margin:0 0 8px;white-space:pre-wrap}b{color:#ffc63f;margin-right:12px}
@media(max-height:480px){h1{display:none}main{padding-top:76px}}</style>
<body data-words="${escaped(JSON.stringify(t.probe))}" data-opened="${opened}"><main id="probe"><h1>${escaped(t.probe.title)}</h1></main><script src="${location.origin}${probeScript}"></script></body>`;

function Frame({ game, opened, t, frame }: { game: Game; opened: number; t: Texts; frame: { current: HTMLIFrameElement | null } }) {
  const [ready, setReady] = useState(false);
  // Once: another text would load it again
  const [page] = useState(() => probePage(t, opened));
  // Keys go where the focus is. The game gets it without anybody clicking into it.
  const loaded = (): void => { setReady(true); frame.current?.focus(); };
  return (
    <>
      {!ready && <p class="opening">{t.opening}</p>}
      {game === 'rotbox'
        ? <iframe ref={frame} title="Rotbox" src={ROTBOX} allow={ALLOW} onLoad={loaded} />
        : <iframe ref={frame} title={t.probe.title} srcdoc={page} sandbox="allow-scripts" allow={ALLOW} onLoad={loaded} />}
    </>
  );
}

async function report(s: Saved, t: Texts): Promise<string> {
  const more = (navigator as { userAgentData?: { getHighEntropyValues(k: string[]): Promise<Record<string, unknown>> } }).userAgentData;
  const about = await more?.getHighEntropyValues(['model', 'platform', 'platformVersion', 'fullVersionList']).catch(() => null);
  const model = about ? [about.model, about.platform, about.platformVersion].filter(Boolean).join(' ') : '';
  const answer = (id: StepId): string => {
    const a = s.answers[id];
    if (!a) return '-';
    const words = a.works === null ? t.report.skipped : a.works ? t.works : t.fails;
    return `${words}${a.remark ? ` (${a.remark})` : ''}`;
  };
  return [
    `${t.report.title}, ${__BUILD__.slice(0, 7)}, ${new Date().toISOString().slice(0, 16)}`,
    `${t.devices[s.device]}, ${isApp() ? t.report.app : t.report.tab}${model ? `, ${model}` : ''}`,
    navigator.userAgent, `${screen.width} x ${screen.height}, ${window.devicePixelRatio}`,
    '', t.report.answers, ...STEPS[s.device].map(([id], i) => `${i + 1}. ${t.steps[id].title}: ${answer(id)}`),
    '', t.report.measured, ...lines(s.measured, t.report), '', t.report.events, ...s.measured.events,
  ].join('\n');
}

function End({ text, t, app }: { text: string; t: Texts; app: boolean }) {
  const area = useRef<HTMLTextAreaElement>(null), [copied, setCopied] = useState(false);
  const copy = (): void => {
    const byHand = (): void => { area.current!.select(); setCopied(document.execCommand('copy')); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => setCopied(true), byHand); else byHand();
  };
  return (
    <main class="card end">
      <h1>{t.done}</h1>
      <p>{t.copyThis}</p>
      <textarea ref={area} readOnly value={text} />
      <button type="button" class="main" onClick={copy}>{copied ? t.copied : t.copy}</button>
      {!app && <p>{t.app}</p>}
    </main>
  );
}

function App() {
  const [old] = useState(load);
  const [s, setS] = useState<Saved>(() => old ?? fresh(/^de/i.test(navigator.language) ? 'de' : 'en', guess()));
  const [running, setRunning] = useState(false);
  const [playing, setPlaying] = useState<{ game: Game; opened: number } | null>(null);
  const [text, setText] = useState('');
  const watch = useRef<Watch | null>(null), frame = useRef<HTMLIFrameElement | null>(null);
  const t = texts[s.lang], steps = STEPS[s.device], step = steps[s.step];
  const put = useCallback((change: Partial<Saved>) => setS((was) => { const next = { ...was, ...change }; save(next); return next; }), []);

  useEffect(() => { document.documentElement.lang = s.lang; }, [s.lang]);
  // One entry of the history belongs to the lobby. Whoever goes back beyond the first page of the game lands on it, and not outside.
  useEffect(() => {
    if (!running) return undefined;
    const back = (): void => { watch.current?.say('back arrived in the lobby'); setPlaying(null); history.pushState({ lobby: true }, ''); };
    if (!(history.state as { lobby?: boolean } | null)?.lobby) history.pushState({ lobby: true }, '');
    const message = (e: MessageEvent): void => {
      if (e.source === frame.current?.contentWindow && (e.data as { trial?: string } | null)?.trial === 'probe') watch.current?.heard(e.data);
    };
    window.addEventListener('popstate', back);
    window.addEventListener('message', message);
    return () => { window.removeEventListener('popstate', back); window.removeEventListener('message', message); };
  }, [running]);

  const measuring = running && s.step >= steps.length && !text;
  useEffect(() => {
    if (!measuring) return;
    const go = async (): Promise<void> => { await watch.current!.compare(() => frame.current); setText(await report(s, t)); };
    void go();
  }, [measuring]);

  const begin = (from: Saved): void => {
    const measured = from.measured;
    save(from);
    setS(from);
    watch.current = new Watch(measured, from.started, () => setS((was) => { save(was); return { ...was }; }));
    watch.current.start(false);
    setRunning(true);
  };
  const open = (game: Game) => (e: { timeStamp: number }): void => {
    watch.current!.say(`opened ${game}`);
    watch.current!.fill(game === 'rotbox');
    watch.current!.turn(game === 'rotbox');
    setPlaying({ game, opened: performance.timeOrigin + e.timeStamp });
  };
  const close = (): void => { watch.current!.say('closed by the button'); watch.current!.turn(false); setPlaying(null); };

  if (!running) {
    return (
      <main class="card">
        <h1>{t.title}</h1>
        <p>{t.intro}</p>
        <h2>{t.device}</h2>
        <div class="devices">{(Object.keys(STEPS) as Device[]).map((d) => <button type="button" key={d} class={d === s.device ? 'chosen' : ''} aria-pressed={d === s.device} onClick={() => setS({ ...s, device: d })}>{t.devices[d]}</button>)}</div>
        {old && old.step >= 0 && old.step < STEPS[old.device].length && s.device === old.device
          ? <><button type="button" class="main" onClick={() => { begin(s); watch.current!.say('page loaded again'); }}>{t.goOn}</button><button type="button" onClick={() => begin({ ...fresh(s.lang, s.device), step: 0 })}>{t.anew}</button></>
          : <button type="button" class="main" onClick={() => begin({ ...fresh(s.lang, s.device), step: 0 })}>{t.begin}</button>}
        <button type="button" class="quiet" onClick={() => put({ lang: s.lang === 'de' ? 'en' : 'de' })}>{t.other}</button>
      </main>
    );
  }
  if (text) return <End text={text} t={t} app={isApp() || s.device === 'laptop'} />;
  if (!step) return <><Frame game="probe" opened={performance.timeOrigin + performance.now()} t={t} frame={frame} /><p class="measuring">{t.measuring}</p></>;
  if (playing) {
    const other: Game = playing.game === 'rotbox' ? 'probe' : 'rotbox';
    return (
      <>
        <Frame key={playing.opened} game={playing.game} opened={playing.opened} t={t} frame={frame} />
        <nav class="bar"><button type="button" onClick={close}>{t.back}</button>{step[0] === 'change' || step[0] === 'padsAgain' ? <button type="button" onClick={open(other)}>{t.change}</button> : null}</nav>
      </>
    );
  }
  const [id, game] = step, a = s.answers[id] ?? { works: null, remark: '' };
  const answer = (change: Partial<Answer>): void => put({ answers: { ...s.answers, [id]: { ...a, ...change } } });
  const next = (skip: boolean): void => { put({ step: s.step + 1, ...(skip ? { answers: { ...s.answers, [id]: { ...a, works: null } } } : {}) }); };
  return (
    <main class="card step">
      <small>{t.of(s.step + 1, steps.length)}</small>
      <h1>{t.steps[id].title}</h1>
      <p>{t.special[s.device][id] ?? t.steps[id].text}</p>
      <button type="button" class="main" onClick={open(game)}>{t.open[game]}</button>
      {id === 'smooth' && <a class="button" href={ROTBOX} target="_blank" rel="noopener">{t.alone}</a>}
      <div class="pair">
        <button type="button" class={a.works === true ? 'chosen' : ''} aria-pressed={a.works === true} onClick={() => answer({ works: true })}>{t.works}</button>
        <button type="button" class={a.works === false ? 'chosen no' : ''} aria-pressed={a.works === false} onClick={() => answer({ works: false })}>{t.fails}</button>
      </div>
      <input value={a.remark} maxLength={300} placeholder={t.remark} aria-label={t.remark} onInput={(e) => answer({ remark: e.currentTarget.value })} />
      {a.works === null ? <button type="button" class="quiet" onClick={() => next(true)}>{t.skip}</button> : <button type="button" class="main" onClick={() => next(false)}>{t.next}</button>}
    </main>
  );
}

// The same file as in the frame, here only for comparing how smooth both are
const script = document.createElement('script');
script.src = probeScript;
document.head.append(script);
render(<App />, document.getElementById('app')!);

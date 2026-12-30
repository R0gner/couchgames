import { beforeEach, expect, test, vi } from 'vitest';
import type { ShowView } from '../rules';

const said: string[] = [];
let ready = true, broken = false, ends: Record<string, () => void> = {};
vi.mock('../../../frame/client/sound', () => ({
  soundReady: () => ready,
  forgetFile: () => undefined,
  loadFile: (a: string) => (broken ? Promise.reject(new Error('404')) : Promise.resolve(a)),
  playFile: (a: string, onEnd: () => void) => {
    if (broken) return Promise.reject(new Error('404'));
    said.push(`+${a}`);
    ends[a] = () => { said.push(`.${a}`); onEnd(); };
    return Promise.resolve((fade: number) => { said.push(`-${a} ${fade}`); });
  },
}));
const { Player } = await import('./show');
const view = (music: string | null, say: string | null = null): ShowView => ({ music, say, soon: [] });
const player = () => new Player((name) => (name && name !== 'missing' ? { address: name } : null));
const pass = (ms: number) => vi.advanceTimersByTimeAsync(ms);

beforeEach(() => { vi.useFakeTimers(); said.length = 0; ready = true; broken = false; ends = {}; return () => { vi.useRealTimers(); }; });

test('the opening: music, then the voice over it, and both end as soon as the host goes on', async () => {
  const p = player();
  p.enter(view('theme', 'hello'), 'intro');
  await pass(1400);
  expect(said).toEqual(['+theme']);
  await pass(200);
  p.enter(view('think', 'question'), 'write');
  expect(said).toEqual(['+theme', '+hello', '-hello 0.4', '-theme 0.8']);
  await pass(1100);
  expect(said.slice(4)).toEqual(['+question']);
  ends.question!();
  await pass(10);
  expect(said.slice(5)).toEqual(['.question', '+think']);
  // Goes on through choosing, and the reveal is silent
  p.enter(view('think', 'choose'), 'choose');
  await pass(1100);
  p.enter(view(null), 'reveal');
  await pass(10_000);
  expect(said.slice(7)).toEqual(['+choose', '-choose 0.4', '-think 0.4']);
});

test('whoever is quicker than the voice does not hear it afterwards', async () => {
  const p = player();
  p.enter(view('think', 'question'), 'write');
  await pass(500);
  p.enter(view('think'), 'choose');
  await pass(10_000);
  expect(said).toEqual(['+think']);
});

test('without the recordings there is silence, and a question that is missing has its music at once', async () => {
  const p = player();
  p.enter(view('think', 'missing'), 'write');
  await pass(10);
  expect(said).toEqual(['+think']);
  broken = true;
  p.enter(view('other', 'question'), 'write');
  await pass(10_000);
  expect(said).toEqual(['+think', '-think 0.8']);
});

test('as long as the browser is silent nothing is said, and later only the music comes', async () => {
  const p = player();
  ready = false;
  p.enter(view('think', 'question'), 'write');
  await pass(6000);
  ready = true;
  await pass(1000);
  expect(said).toEqual(['+think']);
  p.leave();
  expect(said).toEqual(['+think', '-think 0.4']);
});

test('the solution is told after the chord, in silence, and stops if the host goes on', async () => {
  const p = player();
  p.enter(view(null), 'reveal');
  p.enter(view(null, 'told'), 'reveal');
  await pass(1500);
  expect(said).toEqual([]);
  await pass(300);
  expect(said).toEqual(['+told']);
  p.enter(view('think'), 'write');
  await pass(10);
  expect(said).toEqual(['+told', '-told 0.4', '+think']);
});

/** Every rule finds its fault at every picture rate, and leaves alone what only looks similar */
import { expect, test } from 'vitest';
import { pictures } from './check';
import { check, RATES, textOf, type Exception, type Moment, type Report, type Subject, type Thing } from './index';

const STEP = 1 / 60;
/** What is seen at this time, on a screen. step: the last step that was done, for whatever is not blended. */
type Look = (time: number, step: number) => Partial<Thing> | null;
const subjectOf = (look: Look, more: Partial<Subject> = {}, moment: (time: number) => Partial<Moment> = () => ({})): Subject => ({
  name: 'toy', step: 1000 / 60, kinds: { ball: {} }, plays: { one: { game: 'toy', version: '1', seed: 1, steps: 120, inputs: [] } },
  begin() {
    let time = 0;
    return {
      step() {}, state: () => ({}),
      picture(seconds) {
        time += seconds;
        const ball = look(time, Math.floor(time / STEP + 1e-6) * STEP), always: Thing = { id: 'floor', kind: 'floor', at: [0, 0], size: 100 };
        return { things: ball ? [always, { id: 'b', kind: 'ball', at: [0, 0], size: 1, ...ball }] : [always], ...moment(time) };
      },
    };
  },
  ...more,
});
const found = ({ findings }: Report): string[] => findings.map((f) => `${f.rule} ${f.thing}`);
const quat = (angle: number): [number, number, number, number] => [0, Math.sin(angle / 2), 0, Math.cos(angle / 2)];

const FAULTS: Record<string, [string, Look, Partial<Subject>?, ((time: number) => Partial<Moment>)?]> = {
  'a turn that trembles, 3D': ['back-and-forth', (t) => ({ at: [0, 0, 0], turn: quat(0.05 * Math.sin(t * 2 * Math.PI * 18)) })],
  'a turn that trembles, 2D': ['back-and-forth', (t) => ({ turn: 3.1 + 0.05 * Math.sin(t * 2 * Math.PI * 18) })],
  'a size that trembles': ['back-and-forth', (t) => ({ size: 1 + 0.1 * Math.sin(t * 2 * Math.PI * 18) })],
  'somewhere else at once': ['jump', (t) => ({ at: [t < 1 ? t : t + 2, 0] })],
  'turned round at once': ['jump', (t) => ({ turn: t < 1 ? 0 : 2 })],
  'twice as large at once': ['jump', (t) => ({ size: t < 1 ? 1 : 2.5 })],
  'missing for a moment': ['flicker', (t) => (t > 1 && t < 1.04 ? null : {})],
  'light that goes on and off': ['flicker', (t) => ({ opacity: t % 0.2 < 0.1 ? 1 : 0.3 })],
  'a text that goes back': ['flicker', (t) => ({ text: t > 1 && t < 1.05 ? '4' : '3' })],
  'there at once': ['suddenly-there', (t) => (t > 1 ? {} : null)],
  'gone at once': ['suddenly-gone', (t) => (t < 1 ? {} : null)],
  'beside the picture': ['outside', () => ({ screen: [1.1, 0.5] })],
  'no number': ['no-number', (t) => ({ at: [t > 1 ? NaN : 0, 0] })],
};
test.each(Object.entries(FAULTS))('%s is found at every rate, and only that', async (_, [rule, look, more, moment]) => {
  const subject = subjectOf(look, more, moment);
  for (const rate of RATES) expect(found(await check(subject, { rates: [rate] })), `${rate}`).toEqual([`${rule} b`]);
  // The same fault at four rates is one finding
  const report = await check(subject);
  expect(report.findings.map((f) => f.rates)).toEqual([[...RATES]]);
  expect(textOf(report, subject)).toMatch(/Next: /);
});

test('a place that is blended and a lean that is not: seen wherever pictures and steps are not the same', async () => {
  // Whoever leans back as quickly as they walk stands still, but only if both come from the same moment
  const subject = subjectOf((t, step) => ({ at: [2 * t - 2 * step, 0] }));
  for (const rate of [75, 144, 165]) expect(found(await check(subject, { rates: [rate] })), `${rate}`).toEqual(['back-and-forth b']);
  expect(found(await check(subject, { rates: [60] }))).toEqual([]);
});

const FINE: Record<string, [Look, Partial<Subject>?, ((time: number) => Partial<Moment>)?]> = {
  'the same lean, blended': [(t) => ({ at: [t * 0.5 + 0.05 * Math.sin(t * 9), 0] })],
  'somebody who nods quickly': [(t) => ({ at: [0, 0.1 * Math.sin(t * 2 * Math.PI * 4)], turn: 0.3 * Math.sin(t * 2 * Math.PI * 4) })],
  'a blow, a roll and a push one after the other': [(t) => ({ at: [t > 1 && t < 1.2 ? 0.1 * Math.sin((t - 1) * 2 * Math.PI * 14) : 0, 0] })],
  'a tremble that nobody sees': [(t) => ({ at: [0.004 * Math.sin(t * 2 * Math.PI * 18), 0] })],
  'a single blow': [(t) => ({ at: [t < 1 ? 0 : 0.3 * Math.exp(-(t - 1) * 8), 0] })],
  'something quick that goes on': [(t) => ({ at: [t * 60, 0], turn: t * 30 })],
  'something quick that sets off and is stopped': [(t) => ({ at: [Math.min(Math.max(0, t - 0.5), 0.7) * 40, 0] })],
  'around the edge of the arena': [(t) => ({ at: [(t * 8) % 10, 0] }), {}, () => ({ around: [10, 0] })],
  'once around itself': [(t) => ({ turn: Math.atan2(Math.sin(t * 5), Math.cos(t * 5)) })],
  'light that breathes': [(t) => ({ opacity: 0.5 + 0.5 * Math.sin(t * 9) })],
  'a number that counts down': [(t) => ({ text: String(9 - Math.floor(t * 8) % 9) })],
  'fades in and out': [(t) => (t < 0.5 || t > 1.5 ? null : { opacity: Math.min(1, (t - 0.5) * 8, (1.5 - t) * 8) })],
  'grows and shrinks': [(t) => (t < 0.5 || t > 1.5 ? null : { size: Math.max(0.01, Math.min(1, (t - 0.5) * 8, (1.5 - t) * 8)) })],
  'another picture altogether': [(t) => (t < 1 ? { at: [0, 0] } : { at: [50, 0] }), {}, (() => { let last = 0; return (t: number) => { const cut = last < 1 && t >= 1; last = t; return { cut }; }; })()],
  'a moment beside the picture': [(t) => ({ screen: [t > 1 && t < 1.3 ? 1.1 : 0.5, 0.5] })],
  'a little beside, with a limit': [() => ({ screen: [1.02, 0.5] }), { kinds: { ball: { outside: 0.05 } } }],
};
test.each(Object.entries(FINE))('%s is fine', async (_, [look, more, moment]) => {
  const report = await check(subjectOf(look, more, moment));
  expect(found(report)).toEqual([]);
  expect(report.checked.things).toBeGreaterThan(400);
});

/** Where something is that goes at these speeds, one for each step, and is drawn blended between them */
const steps = (speed: (step: number) => number): ((time: number) => number) => {
  const at = [0];
  for (let n = 0; n < 200; n++) at.push(at[n]! + speed(n) * STEP);
  return (time) => { const n = Math.floor(time / STEP); return at[n]! + (at[n + 1]! - at[n]!) * (time / STEP - n); };
};
/** As the tanks of one game were drawn: blended, but from the picture in which a step was handed over and not from when it was due */
const handedOver = (speed: number): Look & { begin(): void } => {
  let done = -1, since = 0;
  return Object.assign(((time, step) => {
    const n = Math.round(step / STEP);
    if (n !== done) { done = n; since = time; }
    return { at: [speed * STEP * (n - 1 + Math.min(1, (time - since) / STEP + 0.06)), 0] };
  }) as Look, { begin() { done = -1; } });
};
const evenly = async (look: Look & { begin?(): void }, rates: readonly number[], more: Partial<Subject> = {}, moment?: (time: number) => Partial<Moment>) => {
  const subject = subjectOf(look, more, moment);
  return found(await check({ ...subject, begin: (start) => { look.begin?.(); return subject.begin(start); } }, { rates }));
};

test('uneven: whole steps, and steps that are blended from the wrong moment, seen wherever pictures and steps are not the same', async () => {
  const whole: Look = (_, step) => ({ at: [3 * step, 0] }), slanted: Look = (_, step) => ({ at: [2 * step, 1 * step, 2 * step] });
  const round: Look = (_, step) => ({ at: [2 * Math.cos(step * 1.5), 2 * Math.sin(step * 1.5)] }), faster: Look = (_, step) => ({ at: [0.4 * step * step + 2 * step, 0] });
  for (const rate of [75, 90, 100, 120, 144, 165, 240]) for (const look of [whole, slanted, round, faster]) expect(await evenly(look, [rate]), `${rate}`).toEqual(['uneven b']);
  // At 75 this goes 1, 1, 1, 0.8, 0.2 steps
  for (const rate of [75, 144, 165]) expect(await evenly(handedOver(3), [rate]), `${rate}`).toEqual(['uneven b']);
  // Four rates, one finding, and it says how far: at 144 nearly the whole way of a step
  const subject = subjectOf(whole), report = await check(subject, { rates: [75, 144, 165] });
  expect(report.findings.map((f) => f.rates)).toEqual([[75, 144, 165]]);
  expect(report.findings[0]!.worst).toBeGreaterThan(3 * STEP * 0.8);
  expect(report.findings[0]!.worst).toBeLessThan(3 * STEP * 1.3);
  expect(textOf(report, subject)).toMatch(/uneven: b goes too far and then not far enough by .*Next: It is drawn/s);
});

const EVEN: Record<string, [Look, Partial<Subject>?, ((time: number) => Partial<Moment>)?]> = {
  'the same speed, blended': [(t) => ({ at: [3 * t, 0] })],
  'one step late, blended': [(t) => ({ at: [3 * (t - STEP), 0] })],
  'speeds up and brakes': [(t) => ({ at: [steps((n) => 4 * Math.max(0, Math.sin(n / 20)))(t), 0] })],
  'sets off at once, stops at once, sets off again': [(t) => ({ at: [steps((n) => (n % 40 < 25 ? 4 : 0))(t), 0] })],
  'turns in a circle': [(t) => ({ at: [2 * Math.cos(3 * t), 2 * Math.sin(3 * t)] })],
  'turns in corners': [(t) => ({ at: [steps((n) => (n % 30 < 15 ? 3 : 0))(t), steps((n) => (n % 30 < 15 ? 0 : 3))(t)] })],
  'is pushed': [(t) => ({ at: [2 * t + 0.4 * (1 - Math.exp(-Math.max(0, t - 0.8) * 9)) - 0.5 * (1 - Math.exp(-Math.max(0, t - 1.3) * 9)), 0] })],
  'is hit and slides back': [(t) => ({ at: [steps((n) => (n < 60 ? 3 : -5 * 0.9 ** (n - 60)))(t), 0] })],
  'bounces off a wall': [(t) => ({ at: [Math.abs(((t * 6) % 4) - 2), 0] })],
  'is pushed about in a crowd': [(t) => ({ at: [steps((n) => 3 + 2 * Math.sin(n * n * 12.9898))(t), steps((n) => 0.2 * Math.sin(n * n * 78.233))(t)] })],
  'is snapped to a grid that is coarser than a step': [(t) => ({ at: [Math.floor(t * 8) * 0.4, 0] }), { kinds: { ball: { jump: 1 } } }],
  'takes a smaller step every fourth time': [(t) => ({ at: [steps((n) => (n % 4 ? 3 : 1))(t), 0] })],
  'takes a smaller step every fifth time': [(t) => ({ at: [steps((n) => (n % 5 ? 3 : 1))(t), 0] })],
  'waits in every third step': [(t) => ({ at: [steps((n) => (n % 3 ? 3 : 0))(t), 0] })],
  'so slow that nobody sees it': [(_, step) => ({ at: [0.4 * step, 0] })],
  'with a limit of its own': [(_, step) => ({ at: [3 * step, 0] }), { kinds: { ball: { uneven: 0.08 } } }],
  'around the edge, blended': [(t) => ({ at: [(t * 8) % 10, 0] }), {}, () => ({ around: [10, 0] })],
};
test.each(Object.entries(EVEN))('not uneven: %s', async (_, [look, more, moment]) => {
  for (const rate of [...RATES, 90, 100, 120]) expect(await evenly(look, [rate], more, moment), `${rate}`).toEqual([]);
});

test('uneven: around the edge, declared as known, and only for whoever does it', async () => {
  const around: Look = (_, step) => ({ at: [(step * 8) % 10, 0] }), known: Exception = { rule: 'uneven', kind: 'ball', from: 0, to: 120, most: 0.2, reason: 'known' };
  expect(await evenly(around, [144], {}, () => ({ around: [10, 0] }))).toEqual(['uneven b']);
  expect(await evenly(around, [...RATES], { exceptions: [known] }, () => ({ around: [10, 0] }))).toEqual([]);
  expect(await evenly(around, [144], { exceptions: [{ ...known, most: 0.05 }] }, () => ({ around: [10, 0] }))).toEqual(['uneven b']);
});

/** Goes on evenly and is so far aside for so many steps, blended or not */
const hopping = (far: number, long: number, speed: number, blended: boolean): Look => (t, step) => {
  const high = (n: number): number => (n >= 60 && n < 60 + long ? far : 0), n = Math.floor(t / STEP + 1e-6), k = t / STEP - n;
  return { at: [speed * (blended ? t : step), blended ? high(n) + (high(n + 1) - high(n)) * k : high(n)] };
};
const HOP = { kinds: { ball: { hop: 0.2, uneven: Infinity } } };
test('a hop: for one step somewhere else, at every rate, blended or not, but only of kinds that are looked at for it', async () => {
  for (const blended of [true, false]) for (const speed of [0, 3]) for (const rate of RATES) {
    const report = await check(subjectOf(hopping(0.5, 1, speed, blended), HOP), { rates: [rate] });
    expect(found(report), `${blended} ${speed} ${rate}`).toEqual(['hop b']);
    expect(Math.abs(report.findings[0]!.step - 60)).toBeLessThan(3);
  }
  const report = await check(subjectOf(hopping(0.5, 1, 1, true), HOP));
  expect(report.findings[0]!.worst).toBeCloseTo(0.5, 1);
  expect(report.findings.map((f) => f.rates)).toEqual([[...RATES]]);
  expect(textOf(report, { step: 1000 / 60 })).toMatch(/hop: b is somewhere else for a moment, by 0\.\d+( and up to 0\.\d+)?, 0\.2 is fine/);
  expect(found(await check(subjectOf(hopping(0.5, 1, 1, true))))).toEqual([]);
  expect(found(await check(subjectOf(hopping(0.1, 1, 1, true), HOP)))).toEqual([]);
});
const NO_HOP: Record<string, Look> = {
  'stays there: a jump': (t) => ({ at: [t < 1 ? 0 : 0.4, 0] }),
  'bounces off a wall': (t) => ({ at: [Math.abs(((t * 12) % 4) - 2), 0] }),
  'is hit and comes back slowly': (t) => ({ at: [t < 1 ? 0 : 0.4 * Math.exp(-(t - 1) * 12), 0] }),
  'sets off and stops': (t) => ({ at: [Math.min(Math.max(0, t - 0.5), 0.7) * 20, 0] }),
  'turns at once': (t) => ({ at: [steps((n) => (n < 60 ? 9 : 0))(t), steps((n) => (n < 60 ? 0 : 9))(t)] }),
  'goes in a quick circle': (t) => ({ at: [Math.cos(10 * t), Math.sin(10 * t)] }),
};
test.each(Object.entries(NO_HOP))('no hop: %s', async (_, look) => {
  for (const rate of RATES) expect(await evenly(look, [rate], HOP), `${rate}`).toEqual([]);
});

test('beyond the edge of the picture nothing is suddenly there or gone, in it everything is', async () => {
  const walks = (from: number, to: number): Look => (t) => { const x = 1.3 - t * 0.5; return x < from && x > to ? { at: [x * 1000, 0], size: 20, screen: [x, 0.5] } : null; }, may = { kinds: { ball: { outside: Infinity } } };
  expect(found(await check(subjectOf(walks(1.1, 0.5), may)))).toEqual(['suddenly-gone b']);
  expect(found(await check(subjectOf(walks(0.9, 0.5), may)))).toEqual(['suddenly-there b', 'suddenly-gone b']);
  expect(found(await check(subjectOf((t) => { const x = 0.5 - t * 0.5; return x > -0.1 ? { at: [x * 1000, 0], size: 20, screen: [x, 0.5] } : null; }, may)))).toEqual([]);
  // Left out for a moment: only seen where it can be seen
  const blinks = (x: number): Look => (t) => (t > 1 && t < 1.05 ? null : { screen: [x, 0.5] });
  expect(found(await check(subjectOf(blinks(1.05), may)))).toEqual([]);
  expect(found(await check(subjectOf(blinks(0.95), may)))).toEqual(['flicker b']);
});

test('counts have limits, and a fault goes on until it ends', async () => {
  const shots = (t: number): Partial<Moment> => ({ counts: { calls: t > 1 && t < 1.5 ? 90 : 10 } });
  const { findings: [f, ...rest], most } = await check(subjectOf(() => ({}), { counts: { calls: 50, things: 2 } }, shots));
  expect(rest).toEqual([]);
  expect(f).toMatchObject({ rule: 'count', thing: 'calls', found: 90, limit: 50, rates: [...RATES] });
  expect([Math.abs(f!.step - 60) < 2, Math.abs(f!.until - 90) < 3]).toEqual([true, true]);
  expect(most).toEqual({ calls: 90, things: 2 });
});

const jumping: Look = (t) => ({ at: [t < 1 ? 0 : 3, 0] }), RULE = { rule: 'jump', reason: 'thrown on purpose' } as const;
const withOne = (e: Exception, events?: Moment['events']) => check(subjectOf(jumping, { exceptions: [e] }, (t) => (events && t >= 1 && t < 1 + 1 / 60 ? { events } : {})));
test('an exception covers one thing or kind, one rule and one stretch, and nothing else', async () => {
  for (const e of [{ ...RULE, kind: 'ball', from: 55, to: 65 }, { ...RULE, id: 'b', from: 55, to: 65, play: 'one', most: 3.1 }, { ...RULE, kind: 'ball', on: 'thrown' }] as Exception[]) {
    const report = await withOne(e, [{ name: 'thrown', of: ['b'] }]);
    expect(found(report)).toEqual([]);
    expect(report.excepted).toEqual([{ reason: RULE.reason, rule: 'jump', thing: 'kind' in e ? 'ball' : 'b', times: 4, most: expect.closeTo(3, 5) }]);
  }
  // An event that comes only after it, for as long as the exception says
  const later = (before?: number) => check(subjectOf(jumping, { exceptions: [{ ...RULE, kind: 'ball', on: 'lands', before }] }, (t) => (t >= 1.1 && t < 1.12 ? { events: [{ name: 'lands' }] } : {})));
  expect([found(await later(0.2)), found(await later()).length]).toEqual([[], 2]);
  // One that is said again and again goes on: this ball blinks for a second, and no single event is that long
  const blinking = (until: number, on: string) => check(subjectOf((t) => ({ opacity: t > 0.5 && t < 1.5 && (t * 8) % 1 < 0.5 ? 0.4 : 1 }), { exceptions: [{ rule: 'flicker', kind: 'ball', on, reason: 'it was hit' }] }, (t) => ({ events: t > 0.5 && t < until ? [{ name: 'is spared', of: ['b'] }] : [] })));
  expect([found(await blinking(1.5, 'is spared')), found(await blinking(0.6, 'is spared')).length]).toEqual([[], 2]);
  const others: [Exception, Moment['events']?][] = [
    [{ ...RULE, kind: 'floor', from: 55, to: 65 }], [{ ...RULE, kind: 'ball', from: 0, to: 40 }], [{ ...RULE, kind: 'ball', from: 55, to: 65, most: 1 }], [{ ...RULE, rule: 'flicker', kind: 'ball', from: 0, to: 120 }],
    [{ ...RULE, kind: 'ball', on: 'thrown' }], [{ ...RULE, kind: 'ball', on: 'thrown' }, [{ name: 'thrown', of: ['floor'] }]],
  ];
  // Found all the same, and the exception itself is reported because nothing needs it
  for (const [e, events] of others) expect(found(await withOne(e, events)).map((f) => f.split(' ')[0])).toEqual(['jump', 'unused-exception']);
  // Whoever plays only a part of it does not know that
  expect(found(await check(subjectOf(() => ({}), { exceptions: [{ ...RULE, kind: 'ball', from: 0, to: 9 }] }), { rates: [60] }))).toEqual([]);
});

test('an exception for turning does not hide a way, and the other way round', async () => {
  const shake = (t: number, far: number): number => (t > 0.5 && t < 1.5 ? far * Math.sin(t * 2 * Math.PI * 18) : 0), at = (far: number): Look => (t) => ({ at: [shake(t, far), 0] }), turn = (degrees: number): Look => (t) => ({ turn: shake(t, degrees / 57.3) });
  const both: Look = (t, step) => ({ ...at(0.15)(t, step), ...turn(2)(t, step) }), first: Look = (t, step) => ({ ...turn(2)(t, step), at: [t > 0.8 ? shake(t, 0.15) : 0, 0] });
  const left = async (look: Look, limits: Pick<Exception, 'most' | 'mostTurn'>) => (await check(subjectOf(look, { exceptions: [{ rule: 'back-and-forth', kind: 'ball', from: 20, to: 100, reason: 'known', ...limits }] }))).findings.map((f) => f.rule === 'unused-exception' ? f.rule : f.unit || f.what);
  // Whoever means 5 degrees does not mean 5 metres
  expect(await left(at(0.15), { mostTurn: 5 })).toEqual(['x', 'unused-exception']);
  expect(await left(turn(2), { most: 5 })).toEqual(['degrees', 'unused-exception']);
  // Each counts for its own unit
  expect(await left(at(0.15), { most: 0.4, mostTurn: 0.01 })).toEqual([]);
  expect(await left(at(0.15), { most: 0.1, mostTurn: 90 })).toEqual(['x', 'unused-exception']);
  expect(await left(turn(2), { most: 0.001, mostTurn: 5 })).toEqual([]);
  expect(await left(turn(2), { most: 90, mostTurn: 0.6 })).toEqual(['degrees', 'unused-exception']);
  // Both at the same time are two findings, also if the turn was first
  for (const look of [both, first]) {
    expect(await left(look, { mostTurn: 5 })).toEqual(['x']);
    expect(await left(look, { most: 0.4 })).toEqual(['degrees']);
    expect(await left(look, { most: 0.4, mostTurn: 5 })).toEqual([]);
    expect(await left(look, {})).toEqual([]);
  }
  // A small way in one direction does not stand for a large one in another
  expect(await left((t) => ({ at: [shake(t, 0.02), t > 0.8 ? shake(t, 0.15) : 0] }), { most: 0.05 })).toEqual(['y', 'unused-exception']);
});

test('how far something shakes is about the same at every rate', async () => {
  const found = await Promise.all(RATES.map(async (rate) => (await check(subjectOf((t) => ({ at: [0.15 * Math.sin(t * 2 * Math.PI * 18), 0] })), { rates: [rate] })).findings[0]!.found));
  for (const far of found) expect(Math.abs(far - 0.3)).toBeLessThan(0.06);    // at 60 the pictures miss the ends a little
  // Nor does it matter how quickly it goes on meanwhile
  const walks = await check(subjectOf((t) => ({ at: [0.05 * Math.sin(t * 2 * Math.PI * 18) + 2 * t, 0] })));
  expect(walks.findings.map((f) => [f.rule, f.found < 0.1])).toEqual([['back-and-forth', true]]);
  // A blow in the middle of a small shaking does not make it a large one
  const blow = await check(subjectOf((t) => ({ at: [0.02 * Math.sin(t * 2 * Math.PI * 18) + (t > 1 ? Math.exp(-(t - 1) * 8) : 0), 0] }), { kinds: { ball: { jump: 5 } } }));
  expect(blow.findings.map((f) => [f.rule, f.found < 0.05])).toEqual([['back-and-forth', true]]);
});

test('a jump and a turn in the same moment are two findings', async () => {
  const look: Look = (t) => ({ at: [t < 1 ? 0 : 3, 0], turn: t < 1 ? 0 : 2 });
  expect((await check(subjectOf(look))).findings.map((f) => [f.unit, f.rates.length])).toEqual([['', 4], ['degrees', 4]]);
  const { findings } = await check(subjectOf(look, { exceptions: [{ ...RULE, kind: 'ball', from: 55, to: 65, most: 3.1 }] }));
  expect(findings.map((f) => f.unit)).toEqual(['degrees']);
});

test('what cannot say anything is broken, not fine', async () => {
  const none = { ...subjectOf(() => ({})), begin: () => ({ step() {}, state: () => ({}), picture: () => ({ things: [] }) }) };
  const twice = { ...none, begin: () => ({ step() {}, state: () => ({}), picture: (): Moment => ({ things: [1, 2].map(() => ({ id: 'x', kind: 'ball', at: [0, 0], size: 1 })) }) }) };
  await expect(check(none)).rejects.toThrow(/Not a single thing/);
  await expect(check(twice)).rejects.toThrow(/id of its own/);
  await expect(check(subjectOf(() => null))).rejects.toThrow(/No ball was seen/);
  expect(found(await check(subjectOf(() => null, { kinds: { ball: { rare: true }, floor: {} } })))).toEqual([]);
  await expect(check(subjectOf(() => ({}), { plays: {} }))).rejects.toThrow(/no plays/);
  await expect(check(subjectOf(() => ({}), { counts: { triangles: 5 } }))).rejects.toThrow(/triangles/);
  await expect(check(subjectOf(() => ({}), { exceptions: [{ rule: 'jump', kind: 'ball', from: 0, to: 1, reason: ' ' }] }))).rejects.toThrow(/no reason/);
  await expect(check(subjectOf(() => ({})), { plays: ['two'] })).rejects.toThrow(/There is no play "two", only one/);
});

test('hundreds of things take no time worth mentioning, and the same play gives the same report', async () => {
  const many = { ...subjectOf(() => ({})), begin: () => { let t = 0; return { step() {}, state: () => ({}), picture: (s: number): Moment => { t += s; return { things: Array.from({ length: 2600 }, (_, i) => ({ id: `${i}`, kind: 'ball', at: [i + t * 3, i], size: 1, turn: t })) }; } }; } };
  const a = await check(many, { rates: [60] }), b = await check(many, { rates: [60] });
  expect(a.checked.things).toBeGreaterThan(300_000);
  expect(b).toEqual(a);
});

/** Breathes with chance and is thrown off by it: how often and how far is something else with every row */
const byChance = (more: Partial<Subject> = {}): Subject => ({
  ...subjectOf(() => ({})), ...more,
  async begin() {
    const some = Math.random(), phase = Math.random(), wide = some < 0.5 ? 0 : 0.03 * some;
    await new Promise((done) => setTimeout(done, 1));
    const late = Math.random();
    let t = 0;
    return { step() {}, state: () => ({}), picture: (s: number): Moment => { t += s; return { things: [{ id: 'b', kind: 'ball', at: [wide * Math.sin((t * 18 + phase + late) * 2 * Math.PI) + 0.0001 * Math.random(), 0], size: 1 }] }; } };
  },
});
test('chance is held still: the same row finds the same, another one something else, and the real one is back afterwards', async () => {
  const own = Math.random, a = await check(byChance()), b = await check(byChance());
  expect(a.findings.length).toBeGreaterThan(0);
  expect(b).toEqual(a);
  expect(Math.random).toBe(own);
  expect((await check(byChance(), { chance: 2 })).findings[0]!.found).not.toBe(a.findings[0]!.found);
  // At the same time, and whoever comes in between has the real one
  const both = [check(byChance()), check(byChance(), { chance: 2 }), check(byChance())];
  const [c, , d] = await Promise.all(both);
  expect([c, d]).toEqual([a, a]);
  expect(Math.random).toBe(own);
  for await (const _ of pictures(byChance(), 'one', 60)) expect(Math.random).toBe(own);
});
test('the real chance is back also after an error, and if a game puts in one of its own', async () => {
  const own = Math.random, toy = byChance(), wrong = (): never => { throw new Error('broken game'); };
  const own2 = (): number => 0.5;
  const games: Partial<Subject>[] = [
    { begin: wrong }, { begin: async () => wrong() }, { begin: async (start) => ({ ...(await toy.begin(start)), picture: wrong }) }, { begin: async (start) => ({ ...(await toy.begin(start)), end: wrong }) },
  ];
  for (const game of games) {
    await expect(check({ ...toy, ...game })).rejects.toThrow(/broken game/);
    expect(Math.random).toBe(own);
  }
  // As Morituri did before the check could do it: one of its own from its beginning to its end
  await check({ ...toy, async begin(start) { const before = Math.random; Math.random = own2; const play = await toy.begin(start); return { ...play, end() { Math.random = before; } }; } });
  expect(Math.random).toBe(own);
  // One that has failed does not hold up the next
  expect(await check(toy)).toEqual(await check(toy));
});
test('many rows in one go: one finding that says with which of them, and the most there was', async () => {
  const chance = Array.from({ length: 12 }, (_, i) => i + 1), subject = byChance(), report = await check(subject, { chance }), [f, ...rest] = report.findings;
  expect(rest).toEqual([]);
  expect(report.checked.chances).toEqual(chance);
  expect(f!.chances.length).toBeGreaterThan(1);
  expect(f!.chances.length).toBeLessThan(12);
  expect(f!.worst).toBeGreaterThan(f!.found);
  expect(textOf(report, subject)).toMatch(/, with chance \d+, .* and \d+ more\n/);
  // A limit for the first row alone does not hold for all of them. What was covered says how much there was.
  const known = (most: number): Subject => ({ ...subject, exceptions: [{ rule: 'back-and-forth', kind: 'ball', from: 0, to: 120, most, reason: 'known' }] }), held = await check(known(f!.worst), { chance });
  expect(held.findings).toEqual([]);
  expect(held.excepted[0]!.most).toBe(f!.worst);
  expect((await check(known(f!.worst * 0.9), { chance })).findings.map((o) => o.rule)).toEqual(['back-and-forth']);
  await expect(check(subject, { chance: [] })).rejects.toThrow(/Chance/);
  await expect(check(subject, { chance: 1.5 })).rejects.toThrow(/Chance/);
});

test('what is recorded counts from the same step on at every rate, also if a picture has two steps', async () => {
  const inputs = Array.from({ length: 119 }, (_, i): [number, number] => [i, i]), ways: string[] = [];
  const subject: Subject<number> = {
    name: 'toy', step: 1000 / 60, kinds: { ball: {} }, plays: { one: { game: 'toy', version: '1', seed: 1, steps: 120, inputs } },
    begin() {
      let rest = 0, held = -1, steps = 0;
      const said: string[] = [];
      return {
        input: (v) => { held = v; }, step() {}, state: () => ({}), end: () => { ways.push(said.join()); },
        picture(seconds) { for (rest += seconds * 60; rest >= 1 - 1e-4; rest--) { said.push(`${steps++}:${held}`); } return { things: [{ id: 'b', kind: 'ball', at: [0, 0], size: 1 }] }; },
      };
    },
  };
  await check(subject);
  expect(ways.length).toBe(4);
  for (const way of ways) expect(way.split(',').slice(0, 119)).toEqual(inputs.map(([i]) => `${i}:${i}`));
});

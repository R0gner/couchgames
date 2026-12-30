/** Every rule finds its fault at every picture rate, and leaves alone what only looks similar */
import { expect, test } from 'vitest';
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
    expect(report.excepted).toEqual([{ reason: RULE.reason, rule: 'jump', thing: 'kind' in e ? 'ball' : 'b', times: 4 }]);
  }
  // An event that comes only after it, for as long as the exception says
  const later = (before?: number) => check(subjectOf(jumping, { exceptions: [{ ...RULE, kind: 'ball', on: 'lands', before }] }, (t) => (t >= 1.1 && t < 1.12 ? { events: [{ name: 'lands' }] } : {})));
  expect([found(await later(0.2)), found(await later()).length]).toEqual([[], 2]);
  const others: [Exception, Moment['events']?][] = [
    [{ ...RULE, kind: 'floor', from: 55, to: 65 }], [{ ...RULE, kind: 'ball', from: 0, to: 40 }], [{ ...RULE, kind: 'ball', from: 55, to: 65, most: 1 }], [{ ...RULE, rule: 'flicker', kind: 'ball', from: 0, to: 120 }],
    [{ ...RULE, kind: 'ball', on: 'thrown' }], [{ ...RULE, kind: 'ball', on: 'thrown' }, [{ name: 'thrown', of: ['floor'] }]],
  ];
  // Found all the same, and the exception itself is reported because nothing needs it
  for (const [e, events] of others) expect(found(await withOne(e, events)).map((f) => f.split(' ')[0])).toEqual(['jump', 'unused-exception']);
  // Whoever plays only a part of it does not know that
  expect(found(await check(subjectOf(() => ({}), { exceptions: [{ ...RULE, kind: 'ball', from: 0, to: 9 }] }), { rates: [60] }))).toEqual([]);
});

test('what cannot say anything is broken, not fine', async () => {
  const none = { ...subjectOf(() => ({})), begin: () => ({ step() {}, state: () => ({}), picture: () => ({ things: [] }) }) };
  const twice = { ...none, begin: () => ({ step() {}, state: () => ({}), picture: (): Moment => ({ things: [1, 2].map(() => ({ id: 'x', kind: 'ball', at: [0, 0], size: 1 })) }) }) };
  await expect(check(none)).rejects.toThrow(/Not a single thing/);
  await expect(check(twice)).rejects.toThrow(/id of its own/);
  await expect(check(subjectOf(() => null))).rejects.toThrow(/No ball was seen/);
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

/** What was found, for people and for agents: which rule, which thing, when, and what to do next */
import type { Finding, Report } from './check';
import { CHANCE } from './chance';
import type { Rule, Subject } from './game';
import { pictures } from './check';
import type { Difference } from './play';

const NEXT: Readonly<Record<Rule, string>> = {
  'back-and-forth': 'Something in it is taken from a step as it is, while the rest is blended between two steps. Blend that as well.',
  jump: 'Look for what is set at once instead of going there. If it has to be there at once, declare it for the event that does it.',
  uneven: 'It is drawn where the last step has put it, or blended from the wrong moment. Blend it between two steps, by the time since the last one was due and not since it was done.',
  hop: 'For one step something else decides where it is. Look for what is set in that step and taken back in the next one. If it is a blow, declare it for that event.',
  flicker: 'It is left out of single pictures, or two places decide whether it is seen. If it blinks on purpose, declare it.',
  'suddenly-there': 'Let it fade in, grow, or come from outside. If something hides the moment, declare it for that event.',
  'suddenly-gone': 'Let it fade out or shrink. If something hides the moment, declare it for that event.',
  outside: 'Keep it in the picture, or give no `screen` for what may leave it.',
  'no-number': 'Something was divided by nothing or read before it was there. Follow it back from this step.',
  count: 'Find out what is made and never taken away, or drawn one by one instead of together.',
  'unused-exception': 'What it was for is repaired or gone: take the exception out.',
};
const num = (n: number): string => (Object.is(n, -0) ? '-0' : Number.isInteger(n) ? String(n) : Math.abs(n) >= 100 ? n.toFixed(0) : Math.abs(n) >= 0.001 ? String(Number(n.toPrecision(3))) : n.toExponential(2));
const SAYS: Readonly<Record<Rule, (f: Finding) => string>> = {
  'back-and-forth': (f) => `goes back and forth in ${f.what} by ${num(f.found)}`, jump: (f) => `jumps in ${f.what} by ${num(f.found)}`,
  uneven: (f) => `goes too far and then not far enough by ${num(f.found)}`, hop: (f) => `is somewhere else for a moment, by ${num(f.found)}`,
  flicker: (f) => (f.unit ? `flickers: ${f.what === 'text' ? 'its text went back to what it was' : 'it was away'} after ${num(f.found)}` : `flickers in ${f.what} by ${num(f.found)}`),
  'suddenly-there': (f) => `is suddenly there with ${num(f.found)}`, 'suddenly-gone': (f) => `is suddenly gone with ${num(f.found)}`,
  outside: (f) => `is outside of the picture by ${num(f.found)}`, 'no-number': (f) => `has a ${f.what} that is no number`, count: (f) => `goes up to ${num(f.found)}`,
  'unused-exception': (f) => `was never needed. Its reason was: ${f.what}`,
};
const unit = (f: Finding): string => (f.unit ? `${f.unit.startsWith('%') ? '' : ' '}${f.unit}` : ''), WITHOUT = new Set<Rule>(['no-number', 'unused-exception']);
/** Only worth a word if it is not the usual row */
const rowsOf = (chances: readonly number[]): string => (chances.length === 1 && chances[0] === CHANCE ? '' : `, with chance ${chances.slice(0, 5).join(', ')}${chances.length > 5 ? ` and ${chances.length - 5} more` : ''}`);
export function line(f: Finding, step: number): string {
  if (f.rule === 'unused-exception') return `${f.rule}: ${f.thing} ${SAYS[f.rule](f)}`;
  const when = f.until > f.step ? `steps ${f.step} to ${f.until}` : `step ${f.step}`;
  return `${f.rule}: ${f.thing} ${SAYS[f.rule](f)}${WITHOUT.has(f.rule) ? '' : `${unit(f)}${f.worst > f.found ? ` and up to ${num(f.worst)}` : ''}, ${num(f.limit)} is fine`}. "${f.play}", ${when} (${((f.step * step) / 1000).toFixed(2)} s), at ${f.rates.join(', ')} pictures per second${rowsOf(f.chances)}`;
}
/** Whatever is suddenly there is always there with nearly everything */
const MEASURED = new Set<Rule>(['back-and-forth', 'jump', 'uneven', 'hop', 'outside', 'count']);
const upTo = ({ most, mostTurn }: Report['excepted'][number]): string => { const all = [...(most === undefined ? [] : [num(most)]), ...(mostTurn === undefined ? [] : [`${num(mostTurn)} degrees`])]; return all.length ? `, up to ${all.join(' and ')}` : ''; };
/** Empty findings: one line that says what was looked at. Otherwise the findings by rule, each rule with what to do next. */
export function textOf(report: Report, { step }: Pick<Subject, 'step'>, most = 10): string {
  const { findings, checked, excepted } = report, rules = [...new Set(findings.map((f) => f.rule))];
  const looked = `${checked.things} things in ${checked.pictures} pictures, ${checked.plays} ${checked.plays === 1 ? 'play' : 'plays'} at ${checked.rates.join(', ')} pictures per second${rowsOf(checked.chances)}. The most there was: ${Object.entries(report.most).map(([k, n]) => `${k} ${num(n)}`).join(', ')}`;
  const known = excepted.map((e) => `  declared: ${e.rule} of ${e.thing}, ${e.times} times${MEASURED.has(e.rule) ? upTo(e) : ''}: ${e.reason}`);
  const found = rules.flatMap((rule) => {
    const all = findings.filter((f) => f.rule === rule);
    return [...all.slice(0, most).map((f) => line(f, step)), ...(all.length > most ? [`  and ${all.length - most} more`] : []), `  Next: ${NEXT[rule]}`];
  });
  const first = findings.find((f) => f.play && f.kind !== f.thing);
  if (first) found.push(`  To see it in numbers: --play "${first.play}" --rate ${first.rates[0]}${first.chances[0] === CHANCE ? '' : ` --chance ${first.chances[0]}`} --thing "${first.thing}" --at ${first.step}`);
  return [...found, `${report.game}: ${findings.length ? `${findings.length} found` : 'nothing found'} in ${looked}`, ...known].join('\n');
}
export function textOfDifference(play: string, d: Difference | null, steps: number, before: string, after: string): string {
  if (!d) return `"${play}": the same in ${before} and ${after}, all ${steps} steps`;
  const show = (v: unknown): string => (Object.is(v, -0) ? '-0' : typeof v === 'number' ? String(v) : v === undefined ? 'nothing' : (JSON.stringify(v) ?? String(v)).slice(0, 80));
  return [`"${play}": the first difference is after step ${d.step}. ${before} -> ${after}`, ...d.changes.map((c) => `  ${c.path}: ${show(c.before)} -> ${show(c.after)}`),
    '  Next: if the rules were meant to change, this is where it begins. If not, look for what writes the first of these fields in this step.'].join('\n');
}

/** One thing around one step, picture by picture: to see what a finding means */
export async function trace<I>(subject: Subject<I>, { play, rate, thing, at, around = 12, chance }: { play: string; rate: number; thing: string; at: number; around?: number; chance?: number }): Promise<string> {
  const rows: string[] = [];
  let last: readonly number[] | null = null;
  for await (const { time, step, moment } of pictures(subject, play, rate, chance)) {
    if (step > at + around) break;
    const t = moment.things.find((o) => o.id === thing), was = last;
    last = t?.at ?? null;
    if (step < at - around) continue;
    const events = (moment.events ?? []).filter((e) => !e.of || e.of.includes(thing)).map((e) => e.name).join(', ');
    rows.push(`${time.toFixed(4)} s  step ${step}  ${t ? `at ${t.at.map((v) => v.toFixed(4)).join(' ')}${was ? `  went ${t.at.map((v, i) => (v - was[i]!).toFixed(4)).join(' ')}` : ''}${t.turn === undefined ? '' : `  turn ${[t.turn].flat().map((v) => (v as number).toFixed(4)).join(' ')}`}  size ${num(t.size)}${t.opacity === undefined ? '' : `  opacity ${num(t.opacity)}`}` : 'not there'}${events && `  [${events}]`}`);
  }
  return rows.join('\n');
}

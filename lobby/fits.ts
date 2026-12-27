/**
 * What fits the group and why the rest does not. One pure function: a description and the people go in, reasons come out as data.
 * What they are called is in texts/. The rules are those of docs/platform.md, "The description".
 */
import type { Description, Input, Mode } from '../sdk/contract';
import { around, placeOf, placesOf, type Company, type Member } from './company';

export type Reason =
  /** Only at one screen, and these are somewhere else */
  | { why: 'apart'; people: string[] }
  /** They have nothing the game can be played with. needs: one of these is enough. */
  | { why: 'input'; people: string[]; needs: Input[] }
  /** Nobody near them has a screen for the picture that all look at */
  | { why: 'screen'; people: string[] }
  /** Too many for the devices there are: so many can share one, these are left over */
  | { why: 'device'; people: string[]; most: number }
  | { why: 'few'; min: number; are: number }
  | { why: 'many'; max: number; are: number };

/** What somebody plays with, and at which device the game is shown for it. A phone that is a controller has `phone` as well. */
export interface Use { input: Input; device: string; phone?: string; /** Everything on one page, while others look at the picture for all */ own?: true }
/**
 * How the host can have it played. With somebody far away and a screen that others sit at there are two more than the game has:
 * tv: everybody on their own device, but whoever is near a screen shares it, with their phones as controllers. For the game it is `own`.
 * near: only those at the screen, without whoever is far away. For the game it is `couch`.
 */
export type Choice = Mode | 'tv' | 'near';
export const CHOICES: readonly Choice[] = ['couch', 'own', 'tv', 'near'];
export const modeFor = (choice: Choice): Mode => ({ couch: 'couch', own: 'own', tv: 'own', near: 'couch' } as const)[choice];

export interface Check { reasons: Reason[]; uses: Record<string, Use> }
export interface Fit {
  /** Only the modes the game has */
  couch?: Check;
  own?: Check;
  /** Only where they can be chosen */
  tv?: Check;
  near?: Check;
  /** What can be played now, the better one first */
  fits: Choice[];
  /** Whoever is so far away that the others cannot simply play at their screen, which they could without them */
  apart: string[];
  /** Empty if it fits. Otherwise those of the mode that is nearer. */
  reasons: Reason[];
}

export interface Rules {
  /** Phones can be controllers */
  phonePads: boolean;
}
/** For the server and for every page */
export const RULES: Rules = { phonePads: true };

/** All the ways somebody can take part, in the order of what they have */
function ways(p: Member, company: Company, mode: Mode, inputs: readonly Input[], rules: Rules): Use[] {
  const devices = new Map(company.devices.map((d) => [d.id, d]));
  return p.inputs.flatMap((h): Use[] => {
    const device = devices.get(h.device);
    if (!device) return [];
    if (h.with !== 'phone') return inputs.includes(h.with) ? [{ input: h.with, device: h.device }] : [];
    const own = mode === 'own' ? 'touch' : 'phone';
    const out: Use[] = inputs.includes(own) ? [{ input: own, device: h.device }] : [];
    if (!rules.phonePads || p.watches || !inputs.includes('controller')) return out;
    // The picture has to be somewhere near them
    return [...out, ...company.devices.filter((d) => d.screen && d.place === device.place).map((d): Use => ({ input: 'controller', device: d.id, phone: h.device }))];
  });
}

/** Without those who only watch: their phone could be a controller here, but they do not want that, and have nothing else */
const playing = (company: Company, mode: Mode, inputs: readonly Input[], rules: Rules): Company => ({
  ...company, people: company.people.filter((p) => !p.watches || ways(p, company, mode, inputs, rules).length || !ways({ ...p, watches: false }, company, mode, inputs, rules).length),
});

const ids = (people: readonly Member[]): string[] => people.map((p) => p.id);

/** Controllers and a keyboard only count at the one screen the game runs on: the one where most people can play */
function mainOf(inputs: Input[], company: Company, rules: Rules): string | null {
  const all = company.devices.filter((d) => d.screen).map((d) => ({ id: d.id, n: company.people.filter((p) => ways(p, company, 'couch', inputs, rules).some((w) => w.input !== 'phone' && w.device === d.id)).length }));
  return all.sort((a, b) => b.n - a.n).find((d) => d.n)?.id ?? null;
}
const couchWays = (p: Member, company: Company, inputs: Input[], rules: Rules, main: string | null): Use[] => ways(p, company, 'couch', inputs, rules).filter((w) => w.input === 'phone' || w.device === main);

type Own = NonNullable<Description['modes']['own']>;
/** Only for a game where some have everything on their own device while the others look at the picture for all */
const mixedOf = ({ modes }: Pick<Description, 'modes'>): Own | null => (modes.couch && modes.own?.mixed ? modes.own : null);
/** Everything on one page. A controller that is a phone needs a picture, so it does not count. */
const ownWays = (p: Member, company: Company, own: Own): Use[] => ways(p, company, 'own', own.inputs, { phonePads: false }).map((w) => ({ ...w, own: true }));

/**
 * Whoever has a picture for all in front of them plays with that. Everybody else gets everything on their own device: phones without
 * a screen near them, and whoever sits at a computer that nobody else has to look at. uses: who has something already, the rest is added.
 */
function mix(people: readonly Member[], company: Company, own: Own, couchOf: (p: Member) => Use[], uses: Record<string, Use>): void {
  const devices = new Map(company.devices.map((d) => [d.id, d])), at = (p: Member): string => placeOf(company, p);
  const count = (device: string): number => Object.values(uses).filter((u) => u.device === device).length;
  /** Screens in this room that still show the picture for all */
  const pictures = (place: string, but?: string): boolean => company.devices.some((d) => d.screen && d.place === place && d.id !== but && !Object.values(uses).some((u) => u.own && u.device === d.id));
  const may = (p: Member, w: Use): boolean => {
    if (count(w.device) >= own.perDevice) return false;
    const { screen, place } = devices.get(w.device)!;
    return !screen || pictures(place, w.device) || !company.people.some((o) => o !== p && at(o) === place && !uses[o.id]?.own);
  };
  // First those who take a screen for themselves, because the phones next to it then have none
  for (const p of people) { const way = !uses[p.id] && !couchOf(p).length && ownWays(p, company, own).find((w) => may(p, w)); if (way) uses[p.id] = way; }
  for (const p of people) {
    if (uses[p.id]) continue;
    const way = couchOf(p).find((w) => w.input !== 'phone' || pictures(at(p))) ?? ownWays(p, company, own).find((w) => may(p, w));
    if (way) uses[p.id] = way;
  }
}

function mixed(inputs: Input[], own: Own, company: Company, rules: Rules): Check {
  const uses: Record<string, Use> = {}, main = mainOf(inputs, company, rules);
  mix(company.people, company, own, (p) => couchWays(p, company, inputs, rules, main), uses);
  const without = company.people.filter((p) => !uses[p.id]);
  return { reasons: without.length ? [{ why: 'input', people: ids(without), needs: inputs }] : [], uses };
}

/** Where most of them are, and if there are several, where the host is */
function largest(company: Company): { place: string; people: Member[] } {
  const places = placesOf(company), host = places.find((r) => r.people.some((p) => p.id === company.host)) ?? places[0]!;
  return places[0]!.people.length > host.people.length ? places[0]! : host;
}

function couch(inputs: Input[], company: Company, rules: Rules): Check {
  const places = placesOf(company), reasons: Reason[] = [], uses: Record<string, Use> = {}, screens = new Set(company.devices.filter((d) => d.screen).map((d) => d.place));
  const several = places.length > 1;
  // A second picture somewhere else only works if everybody has their own view: a game with controllers runs on one device
  if (several && !inputs.includes('phone')) {
    const main = largest(company);
    return { reasons: [{ why: 'apart', people: ids(places.filter((r) => r.place !== main.place).flatMap((r) => r.people)) }], uses };
  }
  const needs: Input[] = several ? ['phone'] : inputs, main = mainOf(inputs, company, rules), without: string[] = [];
  for (const p of company.people) {
    const way = couchWays(p, company, needs, rules, main)[0];
    if (way) uses[p.id] = way; else without.push(p.id);
  }
  const dark = places.filter((r) => !screens.has(r.place)).flatMap((r) => r.people);
  // A phone becomes a controller as soon as there is a screen
  const lacks = without.filter((id) => !(rules.phonePads && needs.includes('controller') && dark.some((p) => p.id === id && !p.watches && p.inputs.some((h) => h.with === 'phone'))));
  if (lacks.length) reasons.push({ why: 'input', people: lacks, needs });
  if (dark.length) reasons.push({ why: 'screen', people: ids(dark) });
  return { reasons, uses };
}

const screensFirst = (list: Use[]): Use[] => [...list.filter((w) => w.input !== 'touch'), ...list.filter((w) => w.input === 'touch')];

/** Everybody gets a device, and nobody has to leave it for somebody who could go somewhere else. shared: rather at a screen near them than on their phone. */
function own(inputs: Input[], most: number, company: Company, rules: Rules, shared = false): Check {
  const waysOf = (p: Member): Use[] => { const list = ways(p, company, 'own', inputs, rules); return shared ? screensFirst(list) : list; };
  const all = new Map(company.people.map((p) => [p.id, waysOf(p)])), uses: Record<string, Use> = {};
  const seat = (id: string, seen: Set<string>): boolean => all.get(id)!.some((way) => {
    if (seen.has(way.device)) return false;
    seen.add(way.device);
    const there = Object.keys(uses).filter((other) => uses[other]!.device === way.device);
    if (there.length >= most && !there.some((other) => { const was = uses[other]!; delete uses[other]; if (seat(other, seen)) return true; uses[other] = was; return false; })) return false;
    uses[id] = way;
    return true;
  });
  const without = company.people.filter((p) => !all.get(p.id)!.length), left = company.people.filter((p) => all.get(p.id)!.length && !seat(p.id, new Set()));
  const reasons: Reason[] = [];
  if (without.length) reasons.push({ why: 'input', people: ids(without), needs: inputs });
  if (left.length) reasons.push({ why: 'device', people: ids(left), most });
  return { reasons, uses };
}

/**
 * In a game that is running: everybody keeps what they play with as long as they have it, whoever is new gets what is free. Who is
 * not in the answer has no place in it. company: only those who are in the game or want to be.
 */
export function assign({ players, modes }: Description, mode: Mode, company: Company, kept: Readonly<Record<string, Use>>, rules: Rules): Record<string, Use> {
  const both = mode === 'couch' ? mixedOf({ modes }) : null, inputs = modes[mode]?.inputs ?? [], most = modes.own?.perDevice ?? 1, uses: Record<string, Use> = {};
  const main = Object.values(kept).find((u) => u.input !== 'phone' && !u.own)?.device ?? mainOf(inputs, company, rules);
  // Some of them share a screen with their phones, so whoever comes later does that as well
  const shared = mode === 'own' && Object.values(kept).some((u) => u.phone);
  const ownWay = (p: Member): Use[] => { const list = ways(p, company, 'own', inputs, rules); return shared ? screensFirst(list) : list; };
  const waysOf = (p: Member): Use[] => (mode === 'own' ? ownWay(p) : couchWays(p, company, inputs, rules, main));
  const same = (a: Use, b: Use): boolean => a.input === b.input && a.device === b.device && a.phone === b.phone && a.own === b.own;
  for (const p of company.people) { const was = kept[p.id], way = was && [...waysOf(p), ...(both ? ownWays(p, company, both) : [])].find((w) => same(w, was)); if (way) uses[p.id] = way; }
  if (both) {
    const room = Math.max(0, players.max - Object.keys(uses).length);
    mix(company.people.filter((p) => !uses[p.id]).slice(0, room), company, both, waysOf, uses);
    return uses;
  }
  for (const p of company.people) {
    if (uses[p.id] || Object.keys(uses).length >= players.max) continue;
    const way = waysOf(p).find((w) => mode === 'couch' || Object.values(uses).filter((u) => u.device === w.device).length < most);
    if (way) uses[p.id] = way;
  }
  return uses;
}

const weight = (reasons: readonly Reason[]): number => reasons.reduce((n, r) => n + ('people' in r ? r.people.length + (r.why === 'apart' ? 100 : 0) : 1), 0);

export function fit({ players, modes }: Description, all: Company, rules: Rules = RULES): Fit {
  const company = around(all);
  const check = (mode: Mode, inputs: Input[], look: (company: Company) => Check, some = company): Check => {
    const who = playing(some, mode, inputs, rules), are = who.people.length, { reasons, uses } = look(who), number: Reason[] = [];
    if (are < players.min) number.push({ why: 'few', min: players.min, are });
    if (are > players.max) number.push({ why: 'many', max: players.max, are });
    return { reasons: [...reasons, ...number], uses };
  };
  const checks: Partial<Record<Mode, Check>> = {}, both = mixedOf({ modes });
  if (modes.couch) { const { inputs } = modes.couch; checks.couch = check('couch', inputs, (who) => (both ? mixed(inputs, both, who, rules) : couch(inputs, who, rules))); }
  // Where both can be mixed there is nothing to choose, everybody gets what they need
  if (modes.own && !both) { const { inputs, perDevice } = modes.own; checks.own = check('own', inputs, (who) => own(inputs, perDevice, who, rules)); }
  // Together in one room there is one picture for all, otherwise everybody has their own
  const order: Mode[] = placesOf(company).length > 1 ? ['own', 'couch'] : ['couch', 'own'];
  const there = order.filter((m) => checks[m]), fits = there.filter((m) => !checks[m]!.reasons.length);
  const near = there.slice().sort((a, b) => weight(checks[a]!.reasons) - weight(checks[b]!.reasons))[0];
  const more = both || !modes.own || !modes.couch || order[0] !== 'own' ? { apart: [] } : apart({ inputs: modes.own.inputs, most: modes.own.perDevice }, modes.couch.inputs, fits, checks.own!, company, check, rules);
  return { ...checks, ...more, fits: [...fits, ...(['tv', 'near'] as const).filter((c) => c in more)], reasons: fits.length || !near ? [] : checks[near]!.reasons };
}

type Look = (mode: Mode, inputs: Input[], look: (company: Company) => Check, some?: Company) => Check;
/** Somebody is far away, so it is proposed that everybody plays on their own device. What else those at the screen can do. */
function apart(own_: { inputs: Input[]; most: number }, couchInputs: Input[], fits: readonly Choice[], usual: Check, company: Company, check: Look, rules: Rules): Pick<Fit, 'apart' | 'tv' | 'near'> {
  const main = largest(company), at = main.people.map((p) => p.id), near = check('couch', couchInputs, (who) => couch(couchInputs, who, rules), { ...company, people: main.people });
  if (fits.includes('couch') || !fits.includes('own') || near.reasons.length) return { apart: [] };
  const out = { apart: company.people.filter((p) => !at.includes(p.id)).map((p) => p.id) };
  const sits = ({ uses }: Check): boolean => at.every((id) => uses[id]?.input !== 'touch' || !near.uses[id]);
  // They all have a real controller or the keyboard, so they are at the screen anyway
  if (sits(usual)) return at.length > 1 ? out : { apart: [] };
  const tv = check('own', own_.inputs, (who) => own(own_.inputs, own_.most, who, rules, true));
  if (!tv.reasons.length && sits(tv)) return { ...out, tv };
  // Too many for one device. Whoever chooses cannot leave themselves out.
  return company.host && at.includes(company.host) ? { ...out, near } : out;
}

/** Whether somebody who is not in the running game could be in it, and what is missing. Only an estimate for the page, the server decides. */
export function entry(description: Description, mode: Mode, company: Company, inside: readonly string[], person: string, rules: Rules): 'yes' | 'full' | 'input' {
  if (inside.length >= description.players.max) return 'full';
  const people = [...company.people.filter((p) => inside.includes(p.id)), ...company.people.filter((p) => p.id === person)];
  if (assign(description, mode, { ...company, people }, {}, rules)[person]) return 'yes';
  return assign(description, mode, { ...company, people: people.slice(-1) }, {}, rules)[person] ? 'full' : 'input';
}

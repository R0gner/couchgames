/** What the games can show at the most: the longest texts, the widest numbers, answers of eight people */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { first } from '../../games/bluff/questions/first';
import { second } from '../../games/bluff/questions/second';
import { third } from '../../games/bluff/questions/third';
import { drawnFor } from '../../games/guess/amounts/scenes';
import { shapeList } from '../../games/guess/draw/shapes';
import { close } from '../../games/guess/questions/examples';
import { hash } from '../../games/guess/shared';
import { words as EN_THINGS } from '../../games/painter/questions/en/things';
import { THINGS } from '../../games/painter/questions/things';
import { gridOf, highOf, wideOf, type Op, type Paper } from '../../games/recall/grid';
import { compared, originalOf, type Packed } from '../../games/recall/original';
import { FIRST as FIRST_SIGNS } from '../../games/recall/questions/first';
import { score } from '../../games/recall/score';
import { layOf, rectOf, type Lay } from '../../games/recall/stage';

// ---- "Schlaumeier"
export interface Q { kind: string; text: string; unit?: string; picture?: string; map?: string; show?: string; sound?: string; options?: string[]; ends?: [string, string]; drawn?: object; shape?: string; crops?: object; wider?: string[]; at?: number; colors?: string[] }
/** The longest there may be (questions/limits.test.ts), and what the eight have answered */
export interface Case { name: string; q: Q; values: unknown[]; answer: { value: unknown; name?: string; fact?: string; shown?: string[] }; off?: boolean; /** Is shown for some seconds before */ first?: boolean }
/** CASE=order,close: only these, for whoever works on them */
const ONLY = process.env.CASE?.split(',') ?? [];
const long = (n: number, end: string, words: string): string => `${words.repeat(4).slice(0, n - end.length)}${end}`;
const DE = 'In welchem Jahrhundert überquerte der Entdecker mit dem Heißluftballon die Alpen und landete dahinter ', EN = 'In which century did the famous explorer fly his hot air balloon across the mountains and land behind ';
export const cases = (english: boolean): Case[] => {
  const ask = (n: number): string => long(n, '?', english ? EN : DE), fact = long(140, '.', english ? EN : DE);
  const spots = [[51, 7], [48, 2], [52, 0], [41, 12], [40, -4], [59, 18], [48, 16], [-33, 151]].map(([lat, lon]) => ({ lat, lon })), square = [[20, 20, 200, 30, 190, 210, 30, 200, 20, 20]];
  const near = { picture: hash('schildkroete-1.webp'), wider: ['schildkroete-2.webp', 'schildkroete-3.webp'].map(hash), crops: close.crops };
  const things = english ? ['Grandmother’s knitting', 'Butterfly wing', 'Ripe strawberries', 'Doormat'] : ['Schmetterlingsflügel', 'Omas Strickjacke', 'Reife Erdbeere', 'Fußmatte'], one = Array.from({ length: 8 }, (_, i) => (i % 3 ? 0 : 1));
  return [
    { name: 'age', q: { kind: 'age', text: ask(64), picture: hash('age-elvis.webp') }, values: [27, 29, 33, 36, 38, 40, 42, 105], answer: { value: 35, fact }, off: true },
    { name: 'number', q: { kind: 'number', text: ask(90), unit: english ? 'kilometers per hour' : 'Kilometer pro Stunde' }, values: [150000, 150000, 150001, 1200000, 999999, 20, 151000, 149000], answer: { value: 150000, fact }, off: true },
    { name: 'year', q: { kind: 'year', text: ask(90), picture: hash('1912-titanic.webp') }, values: [1911, 1912, 1912, 1913, 1914, 1910, 1700, 1990], answer: { value: 1912, fact }, off: true },
    { name: 'amount', q: { kind: 'amount', text: english ? 'How many sheep are there?' : 'Wie viele Schafe sind das?', unit: english ? 'sheep' : 'Schafe', drawn: drawnFor('sheep', 87, 5) }, values: [80, 90, 100, 120, 60, 87, 75, 200], answer: { value: 87, fact }, off: true, first: true },
    { name: 'seconds', q: { kind: 'seconds', text: english ? 'Stop after 12 seconds' : 'Stopp nach 12 Sekunden' }, values: [11, 11.2, 12.1, 13, 9.4, 12, 12.4, 25], answer: { value: 12, fact }, off: true },
    { name: 'photo', q: { kind: 'place', map: 'world', text: ask(90), picture: hash('eiffelturm.webp') }, values: spots, answer: { value: { lat: 48.86, lon: 2.29 }, name: english ? 'Chalk cliffs on the island of Rügen, Germany' : 'Grand Prismatic Spring, Yellowstone, USA', fact }, off: true },
    { name: 'riddle', q: { kind: 'place', map: 'germany', text: ask(140) }, values: spots.map((_, i) => ({ lat: 48 + i * 0.8, lon: 8 + (i % 3) * 2 })), answer: { value: { lat: 51.2, lon: 6.95 }, name: 'Neandertal bei Düsseldorf', fact }, off: true },
    { name: 'country', q: { kind: 'country', text: ask(40), show: 'flag', picture: hash('NP') }, values: ['NP', 'IN', 'CN', 'PG', 'US', 'BT', 'GB', 'NP'], answer: { value: 'NP', name: 'Nepal', fact } },
    { name: 'sound', q: { kind: 'sound', text: ask(40), sound: hash('gefluegel.mp3'), options: english ? ['Ducks, geese and chickens', 'Sheep and goats', 'Frogs at the pond', 'Monkeys at the zoo'] : ['Enten, Gänse und Hühner', 'Schafe und Ziegen im Stall', 'Frösche am Teich', 'Affen im Zoo'] }, values: Array.from({ length: 8 }, (_, i) => (i === 3 ? 1 : 0)), answer: { value: 0, fact } },
    { name: 'outline', q: { kind: 'country', text: ask(40), show: 'outline', picture: hash('CL') }, values: ['AR', 'CL', 'PE', 'NO', 'IT', 'BO', 'VN', 'CL'], answer: { value: 'CL', name: 'Chile', fact }, first: true },
    { name: 'anthem', q: { kind: 'country', text: ask(60), sound: hash('gefluegel.mp3'), colors: ['black', 'blue', 'green', 'lightblue', 'red', 'white'] }, values: ['CF', 'CF', 'PE', 'NO', 'IT', 'BO', 'VN', 'CL'], answer: { value: 'CF', name: english ? 'Central African Republic' : 'Zentralafrikanische Republik', fact } },
    { name: 'music', q: { kind: 'year', text: ask(90), sound: hash('gefluegel.mp3') }, values: [1911, 1912, 1912, 1913, 1914, 1910, 1700, 1990], answer: { value: 1912, fact }, off: true },
    { name: 'clues', q: { kind: 'year', text: ask(140) }, values: [1911, 1912, 1912, 1913, 1914, 1910, 1700, 1990], answer: { value: 1912, fact }, off: true },
    { name: 'close', q: { kind: 'close', text: ask(40), ...near, options: things }, values: one, answer: { value: 0, fact } },
    { name: 'who', q: { kind: 'who', text: ask(40), picture: hash('age-elvis.webp') }, values: Array.from({ length: 8 }, (_, i) => (i % 2 ? long(80, '.', english ? EN : DE) : 'Elvis Presley')), answer: { value: 'Papst Johannes Paul der Zweite', fact } },
    { name: 'who-4', q: { kind: 'who', text: ask(40), picture: hash('age-elvis.webp'), options: ['Wolfgang Amadeus Mozartin', 'Elisabeth von Österreich', 'Fritz Walter', 'Maria Theresia'] }, values: one, answer: { value: 0, fact } },
    { name: 'order', q: { kind: 'order', text: `${english ? 'Sort' : 'Sortiere'} ${ask(60).slice(0, -1)}`, options: ['Washington-Monument'.padEnd(24, 'i'), 'Kölner Dom', 'Freiheitsstatue mit Fuß', 'Eiffelturm'], ends: english ? ['the highest of all', 'the lowest one of all'] : ['am allerhöchsten', 'am allerniedrigsten'] }, values: ['0123', '2103', '2103', '2130', '0321', '3210', '2013', '1230'], answer: { value: '2103', shown: ['330 Meter mit Antenne'.slice(0, 16), '169,05 Meter', '157,4 Meter', '93 Meter'], fact } },
    { name: 'draw', q: { kind: 'draw', text: ask(40), shape: shapeList[0]! }, values: Array.from({ length: 8 }, () => square), answer: { value: shapeList[0], fact }, first: true },
    { name: 'word', q: { kind: 'word', text: `${ask(46)} ...` }, values: Array.from({ length: 8 }, (_, i) => (i % 2 ? long(80, '.', english ? EN : DE) : long(18, '.', english ? EN : DE))), answer: { value: english ? 'than never to have loved at all' : 'aber dürfen hab ich mich nicht getraut', fact } },
  ].map((c) => (c.q.options && c.q.kind !== 'order' ? { ...c, values: c.values.map((v) => c.q.options![v as number]), answer: { ...c.answer, value: c.q.options[0] } } : c)).filter((c) => !ONLY.length || ONLY.includes(c.name)) as Case[];
};
/** What is left of the question when that which was there for some seconds is gone */
export const gone = (q: Q): object => ({ ...q, drawn: undefined, shape: undefined, show: undefined, picture: undefined, visible: false });

/** Under a picture or a sound */
export const credit = (q: Q): object | null => ((q.picture && q.kind !== 'country') || q.sound ? { author: 'Work With Sounds / Museum of Municipal Engineering', license: 'CC BY-SA 3.0 nl' } : null);

// ---- "Wer flunkert?"
/** Every list there is: the tests swap the words of whichever question was drawn */
const QUESTIONS = [...first, ...second, ...third], most = (all: readonly string[]): string => all.slice().sort((a, b) => b.length - a.length || (a < b ? -1 : 1))[0]!;
export const BLUFF = { questions: QUESTIONS, text: most(QUESTIONS.map((q) => q.text)), truth: most(QUESTIONS.map((q) => q.truth)), fact: most(QUESTIONS.map((q) => q.fact)) };
/** Eight of 40 letters that nobody takes for the same one. Some begin with the widest letters. */
export const TYPED = ['Wwww', 'Mmmm', 'Gggg', 'Oooo', 'Qqqq', 'Dddd', 'Hhhh', 'Bbbb'].map((c) => `${c}Siebenundneunzig zerquetschte Zwetschgen`.slice(0, 40));

// ---- "Meisterwerk"
export const thing = (english: boolean): string => most(english ? Object.values(EN_THINGS).map(String) : THINGS.map((t) => t.text));
export const snowman = [{ c: 6, b: 0, p: [500, 100, 620, 200, 500, 320, 380, 200, 500, 100] }, { c: 6, b: 0, p: [500, 330, 760, 600, 500, 900, 240, 600, 500, 330] }, { c: 2, b: 1, p: [380, 330, 620, 330, 680, 480] }, { c: 0, b: 1, p: [460, 180] }, { c: 0, b: 1, p: [540, 180] }];

// ---- "Aus dem Kopf"
interface Sketch { ops: Op[]; points: number; lay: Lay }
export interface Recalled { name: string; text: string; paints: readonly string[]; paper: Paper | null; solution: { svg: string; at: readonly number[]; fact: string; from: object }; drawn: Sketch[] }
const file = (path: string): string => readFileSync(join(import.meta.dirname, '../../games/recall', path), 'utf8');
const round = (x: number, y: number, r: number, n = 28): number[] => Array.from({ length: n + 1 }, (_, i) => [Math.round(x + r * Math.cos((2 * Math.PI * i) / n)), Math.round(y + r * (1 + 0.1 * Math.sin(i)) * Math.sin((2 * Math.PI * i) / n))]).flat();
/** Eight people and the olympic rings: too few, too many, the wrong order, poured paint. Scored as the server does it. */
function rings(): Omit<Recalled, 'name' | 'text'> {
  const sign = FIRST_SIGNS.find((s) => s.id === 'logo-olympia')!, packed = (JSON.parse(file('originals/first.json')) as Record<string, Packed>)[sign.id]!, original = originalOf(sign, packed);
  const at = [[250, 400], [500, 400], [750, 400], [375, 530], [625, 530]] as const, order = [1, 2, 3, 4, 5];
  const drawn = Array.from({ length: 8 }, (_, i): Sketch => {
    const ring = (n: number): Op => ({ c: i === 2 ? order[(n + 2) % 5]! : order[n]!, b: i % 3 ? 1 : 0, p: round(at[n]![0] + 9 * i, at[n]![1] - 14 * i, 118 - 7 * i) });
    const ops: Op[] = [...order.slice(0, i === 4 ? 3 : 5).map((_x, n) => ring(n)), ...(i === 5 ? [{ c: 4, x: 5, y: 5 }] : []), ...(i === 6 ? order.map((c, n) => ({ c, x: at[n]![0] - 40 + 9 * i, y: at[n]![1] - 14 * i })) : [])];
    const grid = compared(sign, gridOf(ops)), { points, place } = score(original, grid);
    return { ops, points, lay: layOf(grid, place) };
  });
  return { paints: sign.paints, paper: null, solution: { svg: file(`signs/${sign.id}.svg`), at: rectOf(original.grid), fact: '', from: {} }, drawn };
}
/** A flag of this shape, with stripes, a bar and a disc */
function flag(paper: Paper): Omit<Recalled, 'name' | 'text'> {
  const [w, h] = [wideOf(paper), highOf(paper)], paints = ['#003082', '#289728', '#ffce00', '#d21034'];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><path fill="#fff" d="M0 0h${w}v${h}H0z"/>${['#003082', '#fff', '#289728', '#ffce00'].map((c, i) => `<path fill="${c}" d="M0 ${(i * h) / 4}h${w}v${h / 4}H0z"/>`).join('')}<path fill="#d21034" d="M${w * 0.42} 0h${w * 0.16}v${h}H${w * 0.42}z"/><circle cx="${w * 0.15}" cy="${h / 8}" r="${h / 11}" fill="#ffce00"/></svg>`;
  const drawn = Array.from({ length: 8 }, (_, i): Sketch => {
    const y = (n: number): number => Math.round((n * h) / 4 + 6 * (i % 4) - 9), lines = [1, 2, 3].map((n): Op => ({ c: 2, b: 0, p: [0, y(n), Math.round(w / 2), y(n) + 12, Math.round(w), y(n) - 5] }));
    const pours: Op[] = [[1, 0.5], [2, 2.5], [3, 3.5]].map(([c, n]) => ({ c: i === 3 ? 4 - c! : c!, x: Math.round(w * 0.3), y: Math.round((n! * h) / 4) }));
    return { ops: [...lines, ...pours.slice(0, i === 5 ? 1 : 3), ...(i === 6 ? [] : [{ c: 4, b: 1, p: [Math.round(w / 2), 0, Math.round(w / 2) + 10 * (i % 3), Math.round(h)] }])], points: 100 - 13 * i, lay: [1 + i / 200, 1, 3 * i, -2 * i] };
  });
  return { paints, paper, solution: { svg, at: [0, 0, w, h], fact: '', from: {} }, drawn };
}
/** The longest there may be (games/recall/signs.test.ts), a square paper with all its paints, and flags of every shape there is */
export const recalled = (english: boolean): Recalled[] => {
  const fact = long(150, '.', english ? EN : DE), from = { page: 'https://commons.wikimedia.org/wiki/File:Zeichen_306_-_Vorfahrtstraße,_StVO_1970.svg', licence: 'public domain', author: 'Bundesanstalt für Straßenwesen' };
  const whole = (name: string, text: string, x: Omit<Recalled, 'name' | 'text'>): Recalled => ({ ...x, name, text, solution: { ...x.solution, fact, from } });
  return [
    whole('rings', english ? 'The sign “No entry for vehicles of every kind xy”' : 'Das Schild „Verbot für Fahrzeuge aller Art, usw“', rings()),
    whole('flag', english ? 'The flag of the Central African Republic and Co' : 'Die Flagge der Zentralafrikanischen Republik ABC', flag([3, 2])),
    whole('wide', english ? 'The flag of Qatar' : 'Die Flagge von Katar', flag([28, 11])),
    whole('high', english ? 'The flag of Nepal' : 'Die Flagge von Nepal', flag([82, 100])),
  ].filter((c) => !ONLY.length || ONLY.includes(c.name));
};

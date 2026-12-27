/** Pretended groups and games for the trial page and the tests. Eight of the games do not exist. */
import type { Description, Input } from '../../../../sdk/contract';
import bluff from '../../../../games/bluff/couchgame.json';
import guess from '../../../../games/guess/couchgame.json';
import painter from '../../../../games/painter/couchgame.json';
import type { Company, Held, LibraryGame, Member, State } from '../data';

const pictures = import.meta.glob<string>('../pictures/*.svg', { query: '?url', import: 'default', eager: true });
const picture = (id: string): string => pictures[`../pictures/${id}.svg`]!;

const rotbox: Description = {
  contract: 1, id: 'rotbox', name: { en: 'Rotbox', de: 'Rotbox' }, about: { en: 'Together against zombies', de: 'Zusammen gegen Zombies' }, icon: 'icon.svg',
  players: { min: 1, max: 4 }, modes: { couch: { inputs: ['controller', 'keyboard'] }, own: { inputs: ['controller', 'keyboard', 'touch'], perDevice: 4 } }, minutes: 15,
};
const COLORS: Readonly<Record<string, string>> = {
  guess: '#ff9d84', bluff: '#9fd8c0', painter: '#f4b6c8', rotbox: '#2f3441', downhill: '#a9dcf5', cakefight: '#8a3fd1', cables: '#0b7f8f', bottle: '#a9dcf5', suitcase: '#ff8a2b', hum: '#cdb6f2', stars: '#2a2560', nightwatch: '#cf2f86',
};
const game = (description: Description): LibraryGame => ({ description, icon: picture(description.id), picture: picture(description.id), color: COLORS[description.id]! });
const invented = (id: string, de: string, en: string, about: { de: string; en: string }, players: [number, number], input: Input, minutes: number): LibraryGame =>
  game({ contract: 1, id, name: { en, de }, about, icon: 'icon.svg', players: { min: players[0], max: players[1] }, modes: { couch: { inputs: input === 'controller' ? ['controller', 'keyboard'] : [input] } }, minutes });

const REAL: readonly LibraryGame[] = [rotbox, guess as Description, bluff as Description, painter as Description].map(game);
const INVENTED: readonly LibraryGame[] = [
  invented('downhill', 'Bergab', 'Downhill', { de: 'Wer ist mit dem Schlitten zuerst im Tal?', en: 'Who is first in the valley with a sledge?' }, [1, 8], 'controller', 5),
  invented('cakefight', 'Tortenschlacht', 'Cake Fight', { de: 'Werfen, ducken, wieder werfen.', en: 'Throw, duck, throw again.' }, [2, 8], 'controller', 5),
  invented('cables', 'Kabelsalat', 'Cable Chaos', { de: 'Zusammen entwirren, bevor der Strom ausgeht.', en: 'Untangle them together before the power is gone.' }, [2, 8], 'controller', 10),
  invented('bottle', 'Flaschenpost', 'Message in a Bottle', { de: 'Eine Botschaft, der die halben Wörter fehlen. Wer versteht sie trotzdem am besten?', en: 'A message with half of its words gone. Who still understands it best of all?' }, [2, 8], 'phone', 10),
  invented('suitcase', 'Kofferpacken', 'Suitcase', { de: 'Ich packe meinen Koffer, nur schlimmer.', en: 'I pack my suitcase, only worse.' }, [2, 8], 'phone', 10),
  invented('hum', 'Summ mal', 'Hum It', { de: 'Eine Person summt, alle raten das Lied.', en: 'One person hums, all others guess the song.' }, [2, 8], 'phone', 10),
  invented('stars', 'Sternbilder für Anfänger', 'Stars for Beginners', { de: 'Aus Punkten wird ein Bild, und keiner sieht dasselbe.', en: 'Dots become a picture, and everybody sees another one.' }, [1, 8], 'phone', 10),
  invented('nightwatch', 'Nachtwache', 'Night Watch', { de: 'Jemand hier ist ein Gespenst.', en: 'Somebody here is a ghost.' }, [5, 8], 'phone', 20),
];
export const COUNTS = [4, 12, 30] as const;
export type Count = (typeof COUNTS)[number];
/** Thirty: the twelve again and again, under names of their own */
export const gamesOf = (count: number): LibraryGame[] => {
  const all = [...REAL, ...INVENTED];
  return Array.from({ length: count }, (_, i) => {
    const g = all[i % all.length]!, n = Math.floor(i / all.length) + 1, d = g.description;
    return n === 1 ? g : { ...g, description: { ...d, id: `${d.id}-${n}`, name: { en: `${d.name.en} ${n}`, de: `${d.name.de} ${n}` } } };
  });
};

const NAMES: readonly (readonly [string, Member['figure'], number])[] = [
  ['Ada', 'cat', 0], ['Ben', 'dog', 1], ['Cem', 'hedgehog', 2], ['Dora', 'lady', 6], ['Emil', 'grandpa', 4], ['Fay', 'girl', 5], ['Maximiliane', 'owl', 3], ['Gustav-Adolf', 'pirate', 7],
];
const member = (i: number, inputs: Held[]): Member => ({ id: NAMES[i]![0].toLowerCase(), name: NAMES[i]![0], figure: NAMES[i]![1], color: NAMES[i]![2], here: true, inputs });
/** No controller is that far back: real ones that are connected can take a seat of their own */
const pad = (n: number, device = 'tv'): Held => ({ with: 'controller', device, pad: 100 + n });
const phone = (i: number): Held => ({ with: 'phone', device: `phone-${i}` });
const phones = (list: readonly number[], place = 'home') => list.map((i) => ({ id: `phone-${i}`, place, screen: false }));
const TV = { id: 'tv', place: 'home', screen: true };

/** The TV or laptop at home always has the id `tv` */
export const GROUPS = {
  nobody: (): Company => ({ people: [], devices: [TV], host: null }),
  couch: (): Company => ({ people: [member(0, [pad(0), phone(0)]), member(1, [pad(1)]), member(2, [pad(2)]), member(3, [phone(3)])], devices: [TV, ...phones([0, 3])], host: 'ada' }),
  phones: (): Company => ({ people: [member(0, [pad(0), phone(0)]), member(1, [pad(1), phone(1)]), member(2, [pad(2), phone(2)]), member(3, [phone(3)])], devices: [TV, ...phones([0, 1, 2, 3])], host: 'ada' }),
  mixed: (): Company => ({
    people: [member(0, [pad(0), phone(0)]), member(1, [pad(1)]), member(2, [{ with: 'keyboard', device: 'laptop' }]), member(3, [phone(3)])],
    devices: [TV, ...phones([0]), { id: 'laptop', place: 'cem', screen: true }, ...phones([3], 'dora')], host: 'ada',
  }),
  eight: (): Company => ({ people: NAMES.map((_, i) => member(i, i % 3 ? [phone(i)] : [pad(i), phone(i)])), devices: [TV, ...phones(NAMES.map((_, i) => i))], host: 'ada' }),
} as const;
export type GroupId = keyof typeof GROUPS;

export const stateOf = (group: GroupId, count: number, last: string | null = null): State => ({
  games: gamesOf(count), company: GROUPS[group](), focus: null, last, back: false, wishes: group === 'nobody' ? {} : { dora: 'guess' }, modes: {}, phonePads: true,
  code: 'KOFA', address: 'couchgames.maxkroner.de', link: 'https://couchgames.maxkroner.de/#KOFA', awayLink: 'https://couchgames.maxkroner.de/#KOFA.away',
});

import type { Input } from '../../../../sdk/contract';
import type { Reason } from '../../../fits';

const and = (list: readonly string[]): string => (list.length < 2 ? list[0] ?? '' : `${list.slice(0, -1).join(', ')} und ${list[list.length - 1]}`);
const or = (list: readonly string[]): string => (list.length < 2 ? list[0] ?? '' : `${list.slice(0, -1).join(', ')} oder ${list[list.length - 1]}`);
const THING: Record<Input, string> = { controller: 'ein Controller', keyboard: 'eine Tastatur', touch: 'ein Handy', phone: 'ein Handy' };
const things = (needs: readonly Input[]): string => or(Array.from(new Set(needs.map((n) => THING[n]))));
/** Names as long as they are short, otherwise how many */
const whom = (names: readonly string[]): string => { const all = and(names); return all.length <= 22 ? all : `${names.length} Leuten`; };
const who = (names: readonly string[]): string => { const all = and(names); return all.length <= 22 ? all : `${names.length} Leute`; };

type Texts<T> = { [W in Reason['why']]: (r: Extract<Reason, { why: W }>, names: string[]) => T };

/** What is missing. shelf: above all games it goes for. tag: a second reason, on the box. full: for the open game, with all names. */
export const reasonText: { shelf: Texts<string>; tag: Texts<string>; full: Texts<string> } = {
  shelf: {
    apart: (_, n) => `${who(n)} ${n.length === 1 ? 'ist' : 'sind'} zu weit weg`,
    input: (r, n) => `${whom(n)} fehlt noch ${things(r.needs)}`,
    screen: (_, n) => `${whom(n)} fehlt noch ein Bildschirm`,
    device: (r) => (r.most === 1 ? 'Jeder braucht ein eigenes Gerät' : `Höchstens ${r.most} an einem Gerät`),
    few: (r) => `Erst ab ${r.min} Leuten`,
    many: (r) => (r.max === 1 ? 'Nur für eine Person' : `Nur bis ${r.max} Leute`),
  },
  tag: {
    apart: () => 'gleiches Zimmer', input: () => 'mehr Geräte', screen: () => 'mehr Bildschirme', device: () => 'mehr Geräte',
    few: (r) => `erst ab ${r.min}`, many: (r) => `nur bis ${r.max}`,
  },
  full: {
    apart: (_, n) => `Nur im selben Zimmer. ${and(n)} ${n.length === 1 ? 'ist' : 'sind'} weit weg.`,
    input: (r, n) => `${and(n)} fehlt noch ${things(r.needs)}`,
    screen: (_, n) => `${and(n)} fehlt noch ein Laptop oder Fernseher für das Bild`,
    device: (r, n) => (r.most === 1 ? `${and(n)} fehlt noch ein eigenes Gerät` : `Höchstens ${r.most} an einem Gerät. ${and(n)} fehlt noch eins.`),
    few: (r) => (r.min - r.are === 1 ? 'Eine Person fehlt noch' : `${r.min - r.are} Leute fehlen noch`),
    many: (r) => (r.max === 1 ? `Nur für eine Person, ihr seid ${r.are}` : `Nur bis ${r.max} Leute, ihr seid ${r.are}`),
  },
};

export const text = {
  fits: 'Passt zu euch',
  people: (min: number, max: number) => (min === max ? `${min}` : `${min} bis ${max}`),
  peopleLong: (min: number, max: number) => (max === 1 ? '1 Person' : `${min === max ? min : `${min} bis ${max}`} Leute`),
  minutes: (n: number) => (n === 1 ? '1 Minute' : `${n} Minuten`),
  inputs: { controller: 'Controller', keyboard: 'Tastatur', phone: 'Handy' },
  onlyPhone: 'Jeder mit seinem Handy',
  /** For a game that everybody has on their own device, or that all look at together */
  modes: { couch: 'An diesem Bildschirm', couchFromPhone: 'Alle am großen Bildschirm', couchApart: 'Alle sehen das gleiche Bild', own: 'Jeder am eigenen Gerät',
    /** Somebody is far away. Names of those. */
    because: (far: string[]) => `${who(far)} ${far.length === 1 ? 'ist' : 'sind'} weit weg, deshalb spielt jeder am eigenen Gerät`,
    tv: (far: string[]) => `Am großen Bildschirm, ${who(far)} am eigenen Gerät`,
    near: (far: string[]) => `Am großen Bildschirm, ohne ${who(far)}`,
  },
  ratherScreen: 'Lieber am Bildschirm',
  onlyThere: 'Das geht nur im selben Zimmer wie die anderen.',
  change: 'ändern',
  go: 'Los geht’s',
  again: 'Noch einmal',
  lastTime: 'Zuletzt gewählt',
  /** For a game that only has a page of its own */
  open: 'Öffnen',
  ownPage: (link: string) => `Hat noch eine eigene Seite: ${link.replace('https://', '')}`,
  settings: 'Einstellungen',
  close: 'Zurück',
  chooses: 'sucht aus',
  wishToo: 'Will ich auch',
  here: 'Hier',
  away: 'Weit weg',
  asleep: 'gerade weg',

  /** Somebody new: with what they have in their hands they choose who they are, right in their seat */
  done: 'Fertig',
  enter: 'Enter',
  aboutMe: 'Über mich',
  changeLook: 'Andere Figur',
  changeName: 'Name ändern',
  addPhone: 'Handy dazunehmen',
  addPhoneHow: 'Kamera vom Handy auf das Muster halten und dort das eigene Bild antippen.',
  putAway: 'Ohne Controller weiter',
  putKeysAway: 'Ohne Tastatur weiter',
  free: 'Platz frei machen',
  isAway: (name: string) => `${name} ist gerade weg`,
  letChoose: (name: string) => `${name} soll aussuchen`,
  withKeyboard: 'Mit der Tastatur mitspielen',
  askName: 'Wie heißt du?',
  letters: ['ABCDEFGHIJ', 'KLMNOPQRST', 'UVWXYZÄÖÜ-'],
  space: 'Leer',
  delete: 'Löschen',

  /** On the key that gives a seat at the keyboard */
  joinKey: 'Leertaste',
  joinHere: 'Mitspielen:',
  scan: 'Kamera hierauf halten',
  orCode: 'Oder Code',
  openThere: 'Dort öffnen:',
  openWithCode: (address: string, code: string) => `Dort öffnen: ${address}, Code\u00a0${code}`,

  no: 'Nein',

  first: {
    title: 'Wer spielt mit?',
    phone: 'Mit dem Handy', phoneHow: 'Kamera auf das Muster halten',
    pad: 'Mit Controller oder Tastatur', padHow: 'Irgendeine Taste drücken',
    away: 'Von weit weg',
    free: 'Hier ist noch alles frei',
  },

  whatToPlay: (name: string) => `Was spielen wir, ${name}?`,
  invite: 'Einladen',
  inviteTitle: 'Wer soll noch mitspielen?',
  showCode: 'Andere halten die Kamera vom Handy auf das Muster.',
  /** On a button */
  sendLink: 'Link an jemand weit weg schicken',
  sendLinkShort: 'Link schicken',
  copied: 'Link ist kopiert',
  /** If the device lets nobody copy anything */
  sayCode: (code: string) => `Sag den Code: ${code}`,
  /** Sent with the link. null: nobody is there yet */
  invitation: (name: string | null) => (name ? `${name} lädt dich zu Couchgames ein. Öffne den Link und spiel mit:` : 'Du bist zu Couchgames eingeladen. Öffne den Link und spiel mit:'),
  toTheShelf: 'Andere Spiele',
  back: 'Zurück',
  /** The way from the round to the start page, on a phone and on a screen */
  leaveRound: 'Runde verlassen',
  leaveAsk: 'Runde verlassen?',
  leaveScreen: 'Das Bild geht hier aus. Alle Handys bleiben in der Runde.',
  stay: 'Hier bleiben',
  yesLeave: 'Ja, verlassen',
  code: 'Code',

  whatWouldYouLike: 'Worauf hast du Lust?',
  tapOne: (host: string) => `Tippe ein Spiel an. ${host} sucht am Ende eins aus.`,
  hostSees: (host: string) => `${host} sieht deinen Wunsch`,
  hostLooks: (host: string, game: string) => `${host} schaut gerade „${game}“ an.`,
  /** On the box, next to the figure of the host: a long name has no room there */
  looks: (host: string) => (host.length > 6 ? 'schaut' : `${host} schaut`),
  yourWish: 'Dein Wunsch',
  myselfShort: 'Über mich',

  /** Who plays, and who sits out for a while */
  whoPlays: 'Wer spielt mit?',
  plays: 'spielt mit',
  pauses: 'macht Pause',
  /** On the sofa, next to a cup */
  pause: 'Pause',
  rest: 'Pause machen',
  comeBack: 'Wieder mitspielen',
  letRest: (name: string) => `${name} macht Pause`,
  playsAgain: (name: string) => `${name} spielt wieder mit`,
  isResting: (name: string) => `${name} macht gerade Pause`,
  youRest: 'Du machst Pause',
  youRestMeans: (host: string) => `Dein Platz bleibt dir. ${host} sucht die Spiele aus.`,
  allRest: 'Dein Platz bleibt dir.',
  remove: 'Entfernen',
  removeAsk: (name: string) => `${name} entfernen?`,
  removeMeans: 'Der Platz wird frei. Später wieder mitspielen geht trotzdem.',
  yesRemove: 'Ja, entfernen',
};

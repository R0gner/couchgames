import type { Input } from '../../../../sdk/contract';
import type * as de from './de';

const and = (list: readonly string[]): string => (list.length < 2 ? list[0] ?? '' : `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`);
const or = (list: readonly string[]): string => (list.length < 2 ? list[0] ?? '' : `${list.slice(0, -1).join(', ')} or ${list[list.length - 1]}`);
const THING: Record<Input, string> = { controller: 'a controller', keyboard: 'a keyboard', touch: 'a phone', phone: 'a phone' };
const things = (needs: readonly Input[]): string => or(Array.from(new Set(needs.map((n) => THING[n]))));
/** Names as long as they are short, otherwise how many */
const who = (names: readonly string[]): string => { const all = and(names); return all.length <= 22 ? all : `${names.length} people`; };
const need = (names: readonly string[]): string => (names.length === 1 ? 'needs' : 'need');
const are = (names: readonly string[]): string => (names.length === 1 ? 'is' : 'are');

export const reasonText: typeof de.reasonText = {
  shelf: {
    apart: (_, n) => `${who(n)} ${are(n)} too far away`,
    input: (r, n) => `${who(n)} ${need(n)} ${things(r.needs)}`,
    screen: (_, n) => `${who(n)} ${need(n)} a screen`,
    device: (r) => (r.most === 1 ? 'Everybody needs their own device' : `At most ${r.most} on one device`),
    few: (r) => `For ${r.min} people or more`,
    many: (r) => (r.max === 1 ? 'For one person only' : `For up to ${r.max} people`),
  },
  tag: {
    apart: () => 'same room', input: () => 'more devices', screen: () => 'more screens', device: () => 'more devices',
    few: (r) => `${r.min} or more`, many: (r) => `up to ${r.max}`,
  },
  full: {
    apart: (_, n) => `Only in one room. ${and(n)} ${are(n)} far away.`,
    input: (r, n) => `${and(n)} ${need(n)} ${things(r.needs)}`,
    screen: (_, n) => `${and(n)} ${need(n)} a laptop or TV for the picture`,
    device: (r, n) => (r.most === 1 ? `${and(n)} ${need(n)} a device of their own` : `At most ${r.most} on one device. ${and(n)} ${need(n)} another one.`),
    few: (r) => (r.min - r.are === 1 ? 'One more person is needed' : `${r.min - r.are} more people are needed`),
    many: (r) => (r.max === 1 ? `For one person only, there are ${r.are} of you` : `For up to ${r.max} people, there are ${r.are} of you`),
  },
};

export const text: typeof de.text = {
  fits: 'Ready for you',
  people: (min, max) => (min === max ? `${min}` : `${min} to ${max}`),
  peopleLong: (min, max) => (max === 1 ? '1 person' : `${min === max ? min : `${min} to ${max}`} people`),
  minutes: (n) => (n === 1 ? '1 minute' : `${n} minutes`),
  inputs: { controller: 'Controller', keyboard: 'keyboard', phone: 'phone' },
  onlyPhone: 'Everybody on their phone',
  modes: { couch: 'All at this screen', couchFromPhone: 'All at the big screen', couchApart: 'All see the same picture', own: 'Each on their own device',
    because: (far) => `${who(far)} ${are(far)} far away, so everybody plays on their own device`,
    tv: (far) => `At the big screen, ${who(far)} on ${far.length === 1 ? 'their own device' : 'their own devices'}`,
    near: (far) => `At the big screen, without ${who(far)}`,
  },
  ratherScreen: 'Rather at the screen',
  onlyThere: 'This only works in the same room as the others.',
  change: 'change',
  go: 'Let’s go',
  again: 'Once more',
  justPlayed: 'Just played',
  open: 'Open',
  ownPage: (link) => `Still has a page of its own: ${link.replace('https://', '')}`,
  settings: 'Settings',
  close: 'Back',
  chooses: 'chooses',
  wishToo: 'I want that too',
  here: 'Here',
  away: 'Far away',
  asleep: 'away for now',

  done: 'Done',
  enter: 'Enter',
  aboutMe: 'About me',
  changeLook: 'Another figure',
  changeName: 'Change name',
  addPhone: 'Add a phone',
  addPhoneHow: 'Point the camera of the phone at the pattern, then tap your own picture there.',
  putAway: 'Go on without controller',
  putKeysAway: 'Go on without keyboard',
  free: 'Free the seat',
  isAway: (name) => `${name} is away for now`,
  letChoose: (name) => `${name} shall choose`,
  withKeyboard: 'Play with the keyboard',
  askName: 'What is your name?',
  letters: ['ABCDEFGHIJ', 'KLMNOPQRST', "UVWXYZ-'.&"],
  space: 'Space',
  delete: 'Delete',

  /** On the key that gives a seat at the keyboard */
  joinKey: 'Space bar',
  joinHere: 'Join in:',
  scan: 'Point your camera here',
  orCode: 'Or code',
  openThere: 'Open there:',
  openWithCode: (address: string, code: string) => `Open there: ${address}, Code\u00a0${code}`,

  previousPage: 'Previous games',
  nextPage: 'More games',
  morePages: (n) => (n === 1 ? '1 more game' : `${n} more games`),
  page: (n, of) => `${n} of ${of}`,

  no: 'No',

  first: {
    title: 'Who is playing?',
    phone: 'With your phone', phoneHow: 'Point the camera at the pattern',
    pad: 'With controller or keyboard', padHow: 'Press any button',
    away: 'From far away',
    free: 'All seats are still free',
  },

  whatToPlay: (name) => `What shall we play, ${name}?`,
  invite: 'Invite',
  inviteTitle: 'Who else is playing?',
  showCode: 'Others point the camera of their phone at this pattern.',
  sendLink: 'Send a link to someone far away',
  sendLinkShort: 'Send the link',
  copied: 'Link copied',
  sayCode: (code) => `Tell them the code: ${code}`,
  invitation: (name) => (name ? `${name} invites you to Couchgames. Open the link and join in:` : 'You are invited to Couchgames. Open the link and join in:'),
  toTheShelf: 'Back to the shelf',
  back: 'Back',
  everybodyBack: 'Everybody is back',
  anotherGame: 'Another game',

  whatWouldYouLike: 'What would you like?',
  tapOne: (host) => `Tap a game. In the end ${host} chooses one.`,
  hostSees: (host) => `${host} sees your wish`,
  hostLooks: (host, game) => `${host} is looking at “${game}”.`,
  looks: (host) => (host.length > 6 ? 'looks' : `${host} looks`),
  yourWish: 'Your wish',
  myselfShort: 'About me',

  whoPlays: 'Who is playing?',
  plays: 'is playing',
  pauses: 'takes a break',
  pause: 'Break',
  rest: 'Take a break',
  comeBack: 'Join in again',
  letRest: (name) => `${name} takes a break`,
  playsAgain: (name) => `${name} joins in again`,
  isResting: (name) => `${name} is taking a break`,
  youRest: 'You are taking a break',
  youRestMeans: (host) => `Your seat stays yours. ${host} chooses the games.`,
  allRest: 'Your seat stays yours.',
  remove: 'Remove',
  removeAsk: (name) => `Remove ${name}?`,
  removeMeans: 'The seat will be free. They can still join in again later.',
  yesRemove: 'Yes, remove',
};

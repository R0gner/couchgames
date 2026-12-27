import type { text as german } from './de';

export const text: typeof german = {
  title: 'Couchgames',
  claim: 'Games for everybody on the couch. The picture is here, you play with your phone.',
  newRound: 'New game',
  photos: 'Photos are scaled down and some are cropped. Names and licenses are shown with every answer.',
  fullscreen: 'Full screen',
  cast: 'Show on the TV',

  scan: 'Point the camera of your phone at the pattern',
  orType: 'Or type this into your phone',
  code: 'Code',
  nobody: 'Who is playing?',
  plug: 'Please plug in the charger, or the screen will turn off.',
  hostStarts: (name: string) => `${name} starts on the phone once everybody is here`,
  joinLate: 'Join in',
  evening: 'Points today',

  enterCode: 'What code is on the TV?',
  codeHint: 'Four letters',
  next: 'Next',
  timeLeft: 'Only',
  secondsLeft: (n: number): string => (n === 1 ? 'second left' : 'seconds left'),
  askName: 'What is your name?',
  nameHint: 'Your name',
  join: 'Join in',
  iAmTv: 'This device should show the picture',
  iAmPhone: 'I want to play with this device',
  guest: 'Guest',
  otherLanguage: 'Deutsch',
  otherShort: 'DE',

  hello: (name: string) => `Nice to have you here, ${name}!`,
  renewed: 'The game has just been updated. Please pick one again.',
  stillGerman: 'The questions are still in German.',
  allHere: 'Is everybody here? Then let’s go.',
  start: 'Let’s go',
  change: 'change',
  back: 'Back',
  done: 'Done',
  oneStays: 'One of them has to stay on',
  needs: (n: number) => `needs ${n} people`,
  waitFor: (name: string) => `${name} is about to start the game.`,
  nothingToDo: 'There is nothing you need to do.',
  changeName: 'Change name',
  changeLook: 'Change figure',
  whoAreYou: 'Who do you want to be?',
  tapFigure: 'Tap a figure.',
  lookTaken: 'Somebody was quicker with that figure. Now you are this one.',
  figures: {
    cat: 'Cat', grandpa: 'Grandpa', dog: 'Dog', lady: 'Lady', bear: 'Bear', pirate: 'Pirate', owl: 'Owl', girl: 'Girl',
    hedgehog: 'Hedgehog', penguin: 'Penguin', frog: 'Frog', snowman: 'Snowman',
  },
  lookAtTv: 'Look at the TV',

  reconnecting: 'One moment, the connection will be right back.',
  again: 'Start over',
  here: 'Go on playing here',
  reload: 'Reload the page',
  errors: {
    notFound: 'There is no game with this code. Take another look at the TV.',
    gone: 'This game has ended. You can start a new one on the TV.',
    goneTv: 'This game has ended.',
    full: 'There are eight people already, and no more fit on the couch. Sorry!',
    busy: 'It is very busy right now. Please try again in a few minutes.',
    version: 'There is a new version. Please reload the page.',
    elsewhere: 'You are playing in another window right now.',
  },
  delete: 'Delete last digit',
  and: 'and',
};

/** "Max, Ute and Papa" */
export const names = (list: readonly string[]): string =>
  list.length < 2 ? list[0] ?? '' : `${list.slice(0, -1).join(', ')} ${text.and} ${list[list.length - 1]}`;

export const formatNumber = (n: number): string => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ',');
export const formatPoints = (n: number): string => (n === 1 ? '1 point' : `${formatNumber(n)} points`);

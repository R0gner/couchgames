import type { text as german } from './de';

export const text: typeof german = {
  choosing: (name) => `${name} is choosing what you play.`,
  soon: 'It starts in a moment.',
  renewed: 'The game has just been updated.',
  needs: (n) => `You need at least ${n} people for this.`,
  out: 'Other games',
  settings: 'Settings',
  again: 'Again',
  hostDecides: (name) => `${name} decides what comes next.`,
  stop: 'Stop playing?',
  goOn: 'Go on playing',
  toMenu: 'Start over',
  allStop: 'We all stop',
  onlyMe: 'Only I stop',
  onlyLobby: 'This game begins on the start page.',
  toStart: 'To the start page',
  picture: 'Picture',
  enlarge: 'Enlarge picture',
  close: 'Close',
  errors: { busy: 'It is very busy right now. Please try again in a few minutes.', refused: 'This game cannot go on here.' },
};

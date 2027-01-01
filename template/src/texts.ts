/** All visible text. Every game has English and German from its first version. */
import { pick } from 'couchgames-sdk';

const TEXTS = {
  title: { en: 'Coins', de: 'Münzen' },
  how: { en: 'Whoever has five coins first wins.', de: 'Wer zuerst fünf Münzen hat, gewinnt.' },
  move: { en: 'Move with the left stick or the arrow keys.', de: 'Bewegen mit dem linken Stick oder den Pfeiltasten.' },
  color: { en: 'Left and right: your colour.', de: 'Links und rechts: deine Farbe.' },
  ready: { en: 'Ready', de: 'Bereit' },
  waits: { en: 'Waiting for {name}', de: 'Wartet auf {name}' },
  and: { en: '{name} and ', de: '{name} und ' },
  allReady: { en: 'Everybody is ready', de: 'Alle sind bereit' },
  hold: { en: 'Hold to begin', de: 'Halten zum Starten' },
  anyway: { en: 'Begin without waiting', de: 'Ohne Warten starten' },
  // What the buttons are called, by what somebody plays with
  takeController: { en: 'Lower button: ready', de: 'Unterer Knopf: bereit' },
  takeKeyboard: { en: 'Enter: ready', de: 'Enter: bereit' },
  takePhone: { en: 'OK: ready', de: 'OK: bereit' },
  changeController: { en: 'Left button: change', de: 'Linker Knopf: ändern' },
  changeKeyboard: { en: 'Esc: change', de: 'Esc: ändern' },
  changePhone: { en: 'Back: change', de: 'Zurück: ändern' },
  again: { en: 'Again', de: 'Noch einmal' },
  back: { en: 'Other games', de: 'Andere Spiele' },
  goOn: { en: 'Keep playing', de: 'Weiterspielen' },
  stop: { en: 'Stop this match', de: 'Diese Partie beenden' },
  few: { en: 'Two people are needed.', de: 'Es braucht zwei Leute.' },
  won: { en: '{name} has won!', de: '{name} hat gewonnen!' },
  alone: { en: 'This game is played with friends.', de: 'Dieses Spiel spielt man mit Freunden.' },
  lobby: { en: 'Into the lobby', de: 'In die Lobby' },
} as const;

export const texts = (language: string) => (key: keyof typeof TEXTS, name = ''): string => pick(TEXTS[key], language).replace('{name}', name);

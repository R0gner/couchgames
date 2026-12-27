/** All visible text. Every game has English and German from its first version. */
import { pick } from 'couchgames-sdk';

const TEXTS = {
  title: { en: 'Coins', de: 'Münzen' },
  how: { en: 'Whoever has five coins first wins.', de: 'Wer zuerst fünf Münzen hat, gewinnt.' },
  move: { en: 'Move with the left stick or the arrow keys.', de: 'Bewegen mit dem linken Stick oder den Pfeiltasten.' },
  go: { en: 'Go', de: 'Los' },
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

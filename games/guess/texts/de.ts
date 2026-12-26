import type { Sort } from '../pick';
import type { Question } from '../types';
import { formatNumber } from '../../../frame/texts/de';

export const decimal = (n: number) => String(Math.round(n * 10) / 10).replace('.', ',');
const years = (n: number) => (n === 1 ? '1 Jahr' : `${formatNumber(n)} Jahre`);

export const text = {
  name: 'Schätz mal',
  intro: ['Hier erscheint eine Frage.', 'Du tippst deine Schätzung ins Handy.', 'Je näher du dran bist, desto mehr Punkte bekommst du.'],
  introPhone: 'Gleich kommt die erste Frage. Sie steht auf dem Fernseher und hier.',
  introNext: 'Verstanden, weiter',
  question: (n: number, of: number) => `Frage ${n} von ${of}`,
  hint: { number: 'Tippe deine Schätzung ins Handy', year: 'Tippe das Jahr ins Handy', place: 'Tippe die Stelle auf der Karte im Handy an', seconds: 'Jeder zählt für sich, auf dem eigenen Handy', amount: 'Schau genau hin, gleich ist das Bild weg' } as Partial<Record<Question['kind'], string>>,
  amountGone: 'Tippe deine Schätzung ins Handy',
  waiting: (who: string) => `Wir warten noch auf ${who}`,
  ready: 'Alle sind fertig',
  typeNumber: 'Tippe deine Schätzung',
  typeYear: 'Tippe ein Jahr, zum Beispiel 1975',
  notYet: 'So weit sind wir noch nicht',
  tooEarly: 'Das ist zu lange her',
  tapMap: 'Tippe auf die Karte',
  send: 'Fertig',
  year: 'Jahr',
  sent: 'Abgeschickt',
  sentPlace: 'Dein Ort ist abgeschickt',
  change: 'Ändern',
  lookNow: 'Schau jetzt auf den Fernseher',
  counting: 'Gleich kannst du hier tippen.',
  skip: (who: string) => `Ohne ${who} weiter`,
  skipSure: (who: string) => `Wirklich nicht mehr auf ${who} warten?`,
  yes: 'Ja, weiter',
  no: 'Nein, warten',
  seconds: (n: number) => `${decimal(n)} Sekunden`,
  exact: 'Genau richtig!',
  off: (kind: string, n: number) => ({ year: `Du lagst ${years(n)} daneben`, place: `Du warst ${formatNumber(n)} km entfernt`, seconds: `Du lagst ${decimal(n)} Sekunden daneben` }[kind] ?? `Du lagst ${formatNumber(n)} daneben`),
  offShort: (kind: string, n: number) => ({ year: years(n), place: `${formatNumber(n)} km` }[kind] ?? formatNumber(n)),
  right: 'Richtig ist',
  noGuess: 'Diesmal ohne dich',
  noGuessMore: 'Bei der nächsten Frage bist du wieder dabei.',
  goesOn: 'Gleich geht es weiter.',
  next: 'Nächste Frage',
  toEnd: 'Zum Ergebnis',
  photo: (author: string, license: string) => `Foto: ${author}, ${license}`,
  result: 'So ist es ausgegangen',
  resultAlone: 'Geschafft!',
  rank: (n: number, of: number) => {
    if (of < 2) return 'Geschafft!';
    if (n === 1) return 'Du hast gewonnen!';
    return `Du bist auf Platz ${n}`;
  },
  again: 'Nochmal',
  other: 'Anderes Spiel',
  trial: 'Ausprobieren',
  trialNext: 'Nächste',
  trialAll: 'Alle Arten',
  switchedOff: (name: string) => `${name} (noch aus)`,
  sorts: {
    number: 'Zahl', photo: 'Ort mit Foto', town: 'Stadt in Deutschland', riddle: 'Ort als Rätsel', year: 'Jahr', country: 'Land', age: 'Alter',
    sound: 'Geräusch', word: 'Sprichwort', draw: 'Zeichnen', seconds: 'Sekunden', amount: 'Zählen',
  } as Record<Sort, string>,
  hostDecides: (name: string) => `${name} entscheidet, wie es weitergeht.`,
};

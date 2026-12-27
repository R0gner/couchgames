import { names } from '../../../frame/texts/de';

export const text = {
  name: 'Wer flunkert?',
  intro: ['Hier erscheint ein Satz mit einer Lücke.', 'Du erfindest etwas Falsches, das echt klingt.', 'Dann suchen alle die Wahrheit.', 'Fallen andere auf dich herein, bekommst du auch Punkte.'],
  introPhone: 'Gleich kommt der erste Satz. Er steht auf dem Fernseher und hier.',
  better: 'Ab drei Leuten macht es noch mehr Spaß.',
  introNext: 'Verstanden, weiter',
  round: (n: number, of: number) => `Runde ${n} von ${of}`,
  /** The gap in the sentence, wide enough to be seen */
  gap: '____',

  writeTv: 'Erfinde im Handy etwas, das andere glauben',
  chooseTv: 'Was stimmt wirklich? Tippe es im Handy an, deins fehlt dort.',
  waiting: (who: string) => `Wir warten noch auf ${who}`,
  ready: 'Alle sind fertig',

  invent: 'Erfinde etwas Falsches:',
  typeHere: 'Hier tippen',
  send: 'Fertig',
  noIdea: 'Mir fällt nichts ein',
  close: 'Oh, das ist zu nah an der Wahrheit! Erfinde etwas anderes.',
  sentLie: 'Deine Flunkerei',
  givenLie: 'Das nehmen wir für dich',
  sentChoice: 'Du glaubst',
  change: 'Ändern',
  skip: (who: string) => `Ohne ${who} weiter`,
  skipSure: (who: string) => `Wirklich nicht mehr auf ${who} warten?`,
  yes: 'Ja, weiter',
  no: 'Nein, warten',
  timeOver: 'Die Zeit ist um',
  lookNow: 'Schau jetzt auf den Fernseher',

  believes: (who: readonly string[]) => `${names(who)} ${who.length > 1 ? 'glauben' : 'glaubt'} das`,
  liar: (who: readonly string[]) => {
    if (!who.length) return 'Geflunkert! Das hat sich das Spiel ausgedacht.';
    return `Geflunkert! Das ${who.length > 1 ? 'waren' : 'war'} ${names(who)}.`;
  },
  game: 'Das Spiel',
  rest: 'Darauf ist niemand hereingefallen',
  drum: (who: readonly string[]) => (who.length ? `Bleibt noch eins, und das ${who.length > 1 ? 'glauben' : 'glaubt'} ${names(who)}` : 'Bleibt noch eins, und das glaubt niemand'),
  truth: 'Stimmt!',

  found: 'Du hast die Wahrheit gefunden!',
  fooledBy: (who: readonly string[]) => (who.length ? `Du bist auf ${names(who)} hereingefallen.` : 'Das hatte sich das Spiel ausgedacht.'),
  fooled: (who: readonly string[]) => {
    if (who.length > 3) return `${who.length} Leute sind auf dich hereingefallen!`;
    return `${names(who)} ${who.length > 1 ? 'sind' : 'ist'} auf dich hereingefallen!`;
  },
  missed: 'Diesmal hast du nichts angetippt.',
  right: 'Richtig ist:',
  goesOn: 'Gleich geht es weiter.',
  next: 'Nächste Runde',
  toEnd: 'Zum Ergebnis',

  /** Everything on one page, for whoever has no TV in front of them */
  own: {
    choose: 'Was stimmt wirklich? Tippe es an.',
    people: (n: number) => `${n} Leute`,
    yours: 'Deins',
    you: 'Du',
    soon: 'Gleich kommt der erste Satz.',
    believes: (others: readonly string[]) => (others.length ? `${names([...others, 'du'])} glaubt das` : 'Das glaubst du'),
    liar: (others: readonly string[]) => (others.length ? `Geflunkert! Das wart ihr: ${names([...others, 'du'])}.` : 'Geflunkert! Das warst du.'),
    drum: (others: readonly string[]) => (others.length ? `Bleibt noch eins, und das glaubt ${names([...others, 'du'])}` : 'Bleibt noch eins, und das glaubst du'),
  },

  result: 'So ist es ausgegangen',
  rank: (n: number, of: number) => {
    if (of < 2) return 'Geschafft!';
    return n === 1 ? 'Du hast gewonnen!' : `Du bist auf Platz ${n}`;
  },
  again: 'Nochmal',
  other: 'Anderes Spiel',
  hostDecides: (name: string) => `${name} entscheidet, wie es weitergeht.`,
};

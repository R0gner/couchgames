export const text = {
  title: 'Couchgames',
  claim: 'Spiele für alle auf dem Sofa. Das Bild ist hier, gespielt wird mit dem Handy.',
  newRound: 'Neue Runde',
  photos: 'Fotos sind verkleinert und zum Teil zugeschnitten. Namen und Lizenzen stehen bei jeder Auflösung.',
  fullscreen: 'Ganzer Bildschirm',
  cast: 'Auf den Fernseher',

  scan: 'Kamera vom Handy auf das Muster halten',
  orType: 'Oder im Handy eintippen',
  code: 'Code',
  nobody: 'Wer spielt mit?',
  plug: 'Bitte das Ladekabel anschließen, sonst geht der Bildschirm aus.',
  hostStarts: (name: string) => `${name} startet am Handy, sobald alle da sind`,
  joinLate: 'Mitspielen',
  evening: 'Punkte heute',

  enterCode: 'Welcher Code steht auf dem Fernseher?',
  codeHint: 'Vier Buchstaben',
  next: 'Weiter',
  timeLeft: 'Noch',
  secondsLeft: (n: number): string => (n === 1 ? 'Sekunde' : 'Sekunden'),
  askName: 'Wie heißt du?',
  nameHint: 'Dein Name',
  join: 'Mitspielen',
  iAmTv: 'Dieses Gerät soll das Bild zeigen',
  guest: 'Gast',
  /** The language that can be changed to, in its own words */
  otherLanguage: 'English',
  otherShort: 'EN',
  iAmPhone: 'Ich möchte mit diesem Gerät mitspielen',

  hello: (name: string) => `Schön, dass du da bist, ${name}!`,
  renewed: 'Das Spiel ist gerade neu geworden, sucht euch bitte noch einmal eins aus.',
  /** Only shown in other languages, as long as a game has no questions in them */
  stillGerman: 'Die Fragen sind noch auf Deutsch.',
  allHere: 'Sind alle da? Dann kann es losgehen.',
  start: 'Los geht’s',
  change: 'ändern',
  back: 'Zurück',
  done: 'Fertig',
  oneStays: 'Etwas muss an bleiben',
  needs: (n: number) => `erst ab ${n} Personen`,
  waitFor: (name: string) => `${name} startet gleich das Spiel.`,
  nothingToDo: 'Du musst gerade nichts tun.',
  changeName: 'Name ändern',
  changeLook: 'Figur ändern',
  whoAreYou: 'Wer willst du sein?',
  tapFigure: 'Tippe auf eine Figur.',
  lookTaken: 'Diese Figur war gerade schon weg. Jetzt bist du die hier.',
  figures: {
    cat: 'Katze', grandpa: 'Opa', dog: 'Hund', lady: 'Dame', bear: 'Bär', pirate: 'Pirat', owl: 'Eule', girl: 'Mädchen',
    hedgehog: 'Igel', penguin: 'Pinguin', frog: 'Frosch', snowman: 'Schneemann',
  },
  lookAtTv: 'Schau auf den Fernseher',

  reconnecting: 'Einen Moment, die Verbindung kommt gleich wieder.',
  again: 'Neu anfangen',
  here: 'Hier weiterspielen',
  reload: 'Seite neu laden',
  errors: {
    notFound: 'Diese Runde gibt es nicht. Schau noch einmal auf den Code am Fernseher.',
    gone: 'Diese Runde ist zu Ende gegangen. Auf dem Fernseher beginnt ihr eine neue.',
    goneTv: 'Diese Runde ist zu Ende gegangen.',
    full: 'Es sind schon acht Leute dabei, mehr passen leider nicht auf das Sofa.',
    busy: 'Gerade ist sehr viel los. Versuch es in ein paar Minuten noch einmal.',
    version: 'Es gibt eine neue Version. Bitte lade die Seite neu.',
    elsewhere: 'Du spielst gerade in einem anderen Fenster weiter.',
  },
  delete: 'Letzte Ziffer löschen',
  and: 'und',
};

/** "Max, Ute und Papa" */
export const names = (list: readonly string[]): string =>
  list.length < 2 ? list[0] ?? '' : `${list.slice(0, -1).join(', ')} ${text.and} ${list[list.length - 1]}`;

export const formatNumber = (n: number): string => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.');
export const formatPoints = (n: number): string => (n === 1 ? '1 Punkt' : `${formatNumber(n)} Punkte`);

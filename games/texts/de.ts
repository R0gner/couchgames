export const gameTexts = {
  guess: { name: 'Schlaumeier', about: 'Fragen, die keiner genau weiß. Wer am besten schätzt, gewinnt.' },
  bluff: { name: 'Wer flunkert?', about: 'Alle erfinden etwas Falsches. Wer findet die Wahrheit?' },
  painter: { name: 'Meisterwerk', about: 'Alle malen dasselbe, dann gibt es Noten. Ab drei Personen.' },
  recall: { name: 'Aus dem Kopf', about: 'Das Logo von Nike, das Stoppschild: Kennt jeder. Aber wer kann es zeichnen?' },
};

export const timeLimit = {
  title: 'Wie viel Zeit für jede Frage?',
  options: [
    { value: 0, name: 'So viel jeder braucht', short: 'Ohne Zeitlimit', usual: true },
    { value: 90, name: '90 Sekunden', short: '90 Sekunden Zeit' },
    { value: 60, name: '60 Sekunden', short: '60 Sekunden Zeit' },
    { value: 30, name: '30 Sekunden', short: '30 Sekunden Zeit' },
  ],
};

export const bluffLength = {
  title: 'Wie lange wollt ihr spielen?',
  options: [
    { value: 5, name: 'Kurz: 5 Runden', short: '5 Runden' },
    { value: 8, name: 'Mittel: 8 Runden', short: '8 Runden', usual: true },
    { value: 12, name: 'Lang: 12 Runden', short: '12 Runden' },
  ],
};

/** A trial (#93). The presenter only speaks German, so the other languages do not offer one. */
export const bluffShow = {
  title: 'Zum Ausprobieren: Musik und Moderator?',
  options: [
    { value: 'off', name: 'Ohne, wie immer', short: 'Ohne Musik', usual: true },
    { value: 'music', name: 'Musik', short: 'Mit Musik' },
    { value: 'presenter', name: 'Musik und Moderator', short: 'Mit Moderator' },
  ],
};

export const guessLength = {
  title: 'Wie lange wollt ihr spielen?',
  options: [
    { value: 10, name: 'Kurz: 10 Fragen', short: '10 Fragen' },
    { value: 15, name: 'Mittel: 15 Fragen', short: '15 Fragen', usual: true },
    { value: 20, name: 'Lang: 20 Fragen', short: '20 Fragen' },
  ],
};

export const painterRounds = {
  title: 'Wie lange wollt ihr spielen?',
  options: [
    { value: 3, name: 'Kurz: 3 Runden', short: '3 Runden', usual: true },
    { value: 5, name: 'Mittel: 5 Runden', short: '5 Runden' },
    { value: 8, name: 'Lang: 8 Runden', short: '8 Runden' },
  ],
};
export const painterLimit = {
  title: 'Wie viel Zeit für jedes Bild?',
  options: [
    { value: 0, name: 'So viel jeder braucht', short: 'Ohne Zeitlimit', usual: true },
    { value: 180, name: '3 Minuten', short: '3 Minuten Zeit' },
    { value: 120, name: '2 Minuten', short: '2 Minuten Zeit' },
    { value: 60, name: '1 Minute', short: '1 Minute Zeit' },
  ],
};

export const guessKinds = {
  title: 'Was soll drankommen?',
  several: (on: number, of: number) => (on === of ? 'Alle Arten' : on === 1 ? 'Nur eine Art' : `${on} von ${of} Arten`),
  options: [
    { value: 'numbers', name: 'Zahlen und Jahre' },
    { value: 'places', name: 'Orte und Länder' },
    { value: 'sounds', name: 'Alles zum Hören' },
    { value: 'people', name: 'Wer oder was ist das?' },
    { value: 'words', name: 'Sprüche und Filme' },
    { value: 'extras', name: 'Zeichnen und Zählen' },
  ],
};

export const recallRounds = {
  title: 'Wie lange wollt ihr spielen?',
  options: [
    { value: 3, name: 'Kurz: 3 Runden', short: '3 Runden' },
    { value: 5, name: 'Mittel: 5 Runden', short: '5 Runden', usual: true },
    { value: 8, name: 'Lang: 8 Runden', short: '8 Runden' },
  ],
};
export const recallLimit = {
  title: 'Wie viel Zeit für jede Zeichnung?',
  options: [
    { value: 0, name: 'So viel jeder braucht', short: 'Ohne Zeitlimit', usual: true },
    { value: 180, name: '3 Minuten', short: '3 Minuten Zeit' },
    { value: 120, name: '2 Minuten', short: '2 Minuten Zeit' },
    { value: 60, name: '1 Minute', short: '1 Minute Zeit' },
  ],
};
export const recallKinds = {
  title: 'Was soll drankommen?',
  several: (on: number, of: number) => (on === of ? 'Alle Arten' : on === 1 ? 'Nur eine Art' : `${on} von ${of} Arten`),
  options: [
    { value: 'logo', name: 'Logos' },
    { value: 'road', name: 'Verkehrsschilder' },
    { value: 'flag', name: 'Flaggen' },
    { value: 'symbol', name: 'Andere Zeichen' },
  ],
};

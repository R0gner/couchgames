export const gameTexts = {
  guess: { name: 'Schätz mal', about: 'Fragen, die keiner genau weiß. Wer am besten schätzt, gewinnt.' },
  bluff: { name: 'Wer flunkert?', about: 'Alle erfinden etwas Falsches. Wer findet die Wahrheit?' },
  painter: { name: 'Meisterwerk', about: 'Alle malen dasselbe, dann gibt es Noten. Ab drei Personen.' },
  rotbox: { name: 'Rotbox', about: 'Zusammen gegen Zombies. Für Leute, die gern mit dem Controller spielen.' },
};

export const timeLimit = {
  title: 'Wie viel Zeit für jede Frage?',
  options: [
    { value: 0, name: 'So viel jeder braucht', usual: true },
    { value: 90, name: '90 Sekunden' },
    { value: 60, name: '60 Sekunden' },
    { value: 30, name: '30 Sekunden' },
  ],
};

export const bluffLength = {
  title: 'Wie lange wollt ihr spielen?',
  options: [
    { value: 5, name: 'Kurz: 5 Runden' },
    { value: 8, name: 'Mittel: 8 Runden', usual: true },
    { value: 12, name: 'Lang: 12 Runden' },
  ],
};

export const guessLength = {
  title: 'Wie lange wollt ihr spielen?',
  options: [
    { value: 10, name: 'Kurz: 10 Fragen' },
    { value: 15, name: 'Mittel: 15 Fragen', usual: true },
    { value: 20, name: 'Lang: 20 Fragen' },
  ],
};

export const painterRounds = {
  title: 'Wie lange wollt ihr spielen?',
  options: [
    { value: 3, name: 'Kurz: 3 Runden', usual: true },
    { value: 5, name: 'Mittel: 5 Runden' },
    { value: 8, name: 'Lang: 8 Runden' },
  ],
};
export const painterLimit = {
  title: 'Wie viel Zeit für jedes Bild?',
  options: [
    { value: 0, name: 'So viel jeder braucht', usual: true },
    { value: 180, name: '3 Minuten' },
    { value: 120, name: '2 Minuten' },
    { value: 60, name: '1 Minute' },
  ],
};

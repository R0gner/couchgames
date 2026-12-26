export const gameTexts = {
  guess: { name: 'Schätz mal', about: 'Fragen, die keiner genau weiß. Wer am besten schätzt, gewinnt.' },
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

export const guessLength = {
  title: 'Wie lange wollt ihr spielen?',
  options: [
    { value: 10, name: 'Kurz: 10 Fragen' },
    { value: 15, name: 'Mittel: 15 Fragen', usual: true },
    { value: 20, name: 'Lang: 20 Fragen' },
  ],
};

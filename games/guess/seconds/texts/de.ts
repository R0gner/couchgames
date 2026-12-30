export const secondsText = {
  question: (n: number) => `Drück auf Stopp, wenn ${n} Sekunden um sind.`,
  /** 11.7 becomes "11,7" */
  value: (seconds: number) => seconds.toFixed(1).replace('.', ','),
  unit: 'Sekunden',
  start: 'Los',
  stop: 'Stopp',
  before: 'Zähl im Kopf mit. Los geht es, wenn du drückst.',
  running: 'Deine Zeit läuft …',
  /** Never the time itself: whoever knows it could do it again and better */
  sent: 'Deine Zeit ist gestoppt',
};

/** One of them is shown with the answer: how people feel time, at most 140 characters, each with its source. English in the same order. */
export const secondsFacts: readonly string[] = [
  // https://de.wikipedia.org/wiki/Zeitwahrnehmung
  'Mit Fieber zählt man zu schnell: Je wärmer der Körper ist, desto schneller läuft die innere Uhr.',
  // https://www.cabinetmagazine.org/issues/30/foer.php
  '1962 lebte ein Forscher zwei Monate ohne Uhr in einer Höhle. Am Ende glaubte er, es sei 25 Tage früher, als es war.',
  // https://de.wikipedia.org/wiki/Zeitwahrnehmung
  'Der Rückweg kommt einem oft kürzer vor als der Hinweg: Was man schon kennt, braucht weniger Aufmerksamkeit.',
  // https://en.wikipedia.org/wiki/Time_perception
  'Ein Schreck scheint ewig zu dauern, aber erst hinterher: Vermutlich merkt man sich in dem Moment viel mehr als sonst.',
  // https://de.wikipedia.org/wiki/Sekunde
  'Eine Sekunde ist genau festgelegt: In dieser Zeit schwingt die Strahlung von Caesium 9.192.631.770 Mal.',
];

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

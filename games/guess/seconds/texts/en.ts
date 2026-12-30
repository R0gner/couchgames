export const secondsText = {
  question: (n: number) => `Press stop when ${n} seconds are up.`,
  value: (seconds: number) => seconds.toFixed(1),
  unit: 'seconds',
  start: 'Start',
  stop: 'Stop',
  before: 'Count in your head. It begins when you press.',
  running: 'Your time is running …',
  sent: 'Your time has been stopped',
};

export const secondsFacts: readonly string[] = [
  'With a fever, people count too fast. The warmer the body is, the faster its inner clock runs.',
  'In 1962 a scientist lived in a cave without a clock for two months. At the end he was 25 days behind.',
  'The way back often feels shorter than the way there. What you already know takes less attention.',
  'A moment of fear seems to last forever, but only afterwards. We probably remember much more of it than usual.',
  'A second is defined exactly: it is the time in which the radiation of cesium swings 9,192,631,770 times.',
];

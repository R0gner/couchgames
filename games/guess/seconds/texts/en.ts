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

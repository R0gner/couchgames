export const gameTexts = {
  guess: { name: 'Take a Guess', about: 'Questions nobody knows exactly. The closest guess wins.' },
  bluff: { name: 'Who’s Fibbing?', about: 'Everybody makes something up. Who can find the truth?' },
  painter: { name: 'Masterpiece', about: 'Everybody paints the same thing, then come the grades. For three or more.' },
  rotbox: { name: 'Rotbox', about: 'Together against zombies. For people who like to play with a controller.' },
};

export const timeLimit = {
  title: 'How much time for each question?',
  options: [
    { value: 0, name: 'As long as you need', short: 'No time limit', usual: true },
    { value: 90, name: '90 seconds', short: '90 seconds each' },
    { value: 60, name: '60 seconds', short: '60 seconds each' },
    { value: 30, name: '30 seconds', short: '30 seconds each' },
  ],
};

export const bluffLength = {
  title: 'How long do you want to play?',
  options: [
    { value: 5, name: 'Short: 5 rounds', short: '5 rounds' },
    { value: 8, name: 'Medium: 8 rounds', short: '8 rounds', usual: true },
    { value: 12, name: 'Long: 12 rounds', short: '12 rounds' },
  ],
};

export const guessLength = {
  title: 'How long do you want to play?',
  options: [
    { value: 10, name: 'Short: 10 questions', short: '10 questions' },
    { value: 15, name: 'Medium: 15 questions', short: '15 questions', usual: true },
    { value: 20, name: 'Long: 20 questions', short: '20 questions' },
  ],
};

export const painterRounds = {
  title: 'How long do you want to play?',
  options: [
    { value: 3, name: 'Short: 3 rounds', short: '3 rounds', usual: true },
    { value: 5, name: 'Medium: 5 rounds', short: '5 rounds' },
    { value: 8, name: 'Long: 8 rounds', short: '8 rounds' },
  ],
};
export const painterLimit = {
  title: 'How much time for each picture?',
  options: [
    { value: 0, name: 'As long as you need', short: 'No time limit', usual: true },
    { value: 180, name: '3 minutes', short: '3 minutes each' },
    { value: 120, name: '2 minutes', short: '2 minutes each' },
    { value: 60, name: '1 minute', short: '1 minute each' },
  ],
};

export const guessKinds = {
  title: 'What should come up?',
  several: (on: number, of: number) => (on === of ? 'All kinds' : on === 1 ? 'Only one kind' : `${on} of ${of} kinds`),
  options: [
    { value: 'number', name: 'Numbers' },
    { value: 'year', name: 'Years' },
    { value: 'place', name: 'Places' },
    { value: 'country', name: 'Countries and flags' },
    { value: 'age', name: 'How old?' },
    { value: 'sound', name: 'Sounds' },
    { value: 'word', name: 'Sayings' },
    { value: 'draw', name: 'Drawing' },
    { value: 'seconds', name: 'Seconds' },
    { value: 'amount', name: 'Counting' },
  ],
};

export const gameTexts = {
  guess: { name: 'Know-It-Alls', about: 'Questions nobody knows exactly. The closest guess wins.' },
  bluff: { name: 'Who’s Fibbing?', about: 'Everybody makes something up. Who can find the truth?' },
  painter: { name: 'Masterpiece', about: 'Everybody paints the same thing, then come the grades. For three or more.' },
  recall: { name: 'From Memory', about: 'The Nike logo, a stop sign: you know them all. But can you draw them?' },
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

export const bluffShow = {
  title: 'With music?',
  options: [
    { value: 'music', name: 'With music', usual: true },
    { value: 'off', name: 'Without', short: 'No music' },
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
    { value: 'numbers', name: 'Numbers and years', parts: [
      { value: 'number', name: 'Guess the number' }, { value: 'year', name: 'What year was it?' }, { value: 'then', name: 'The year of a photo' },
      { value: 'clues', name: 'A year from three clues' }, { value: 'order', name: 'Sorting' },
    ] },
    { value: 'places', name: 'Places and countries', parts: [
      { value: 'photo', name: 'Photos of places' }, { value: 'town', name: 'Places on the map' }, { value: 'riddle', name: 'Places as riddles' }, { value: 'country', name: 'Flags and outlines' },
    ] },
    { value: 'sounds', name: 'Things to hear', parts: [
      { value: 'sound', name: 'Sounds' }, { value: 'music', name: 'Music' }, { value: 'speech', name: 'Languages' }, { value: 'anthem', name: 'Anthems' },
    ] },
    { value: 'people', name: 'Who or what is this?', parts: [
      { value: 'who', name: 'Who is this?' }, { value: 'age', name: 'How old in the photo?' }, { value: 'close', name: 'Close up' },
    ] },
    { value: 'word', name: 'Sayings and movies' },
    { value: 'extras', name: 'Drawing and counting', parts: [
      { value: 'draw', name: 'Drawing shapes' }, { value: 'amount', name: 'Guessing how many' }, { value: 'seconds', name: 'Counting seconds' },
    ] },
  ],
};

export const recallRounds = {
  title: 'How long do you want to play?',
  options: [
    { value: 3, name: 'Short: 3 rounds', short: '3 rounds' },
    { value: 5, name: 'Medium: 5 rounds', short: '5 rounds', usual: true },
    { value: 8, name: 'Long: 8 rounds', short: '8 rounds' },
  ],
};
export const recallLimit = {
  title: 'How much time for each drawing?',
  options: [
    { value: 0, name: 'As long as you need', short: 'No time limit', usual: true },
    { value: 180, name: '3 minutes', short: '3 minutes each' },
    { value: 120, name: '2 minutes', short: '2 minutes each' },
    { value: 60, name: '1 minute', short: '1 minute each' },
  ],
};
export const recallKinds = {
  title: 'What should come up?',
  several: (on: number, of: number) => (on === of ? 'All kinds' : on === 1 ? 'Only one kind' : `${on} of ${of} kinds`),
  options: [
    { value: 'logo', name: 'Logos' },
    { value: 'road', name: 'Traffic signs' },
    { value: 'flag', name: 'Flags' },
    { value: 'symbol', name: 'Other signs' },
  ],
};

export const drawText = {
  question: (what: string) => `Draw from memory: ${what}`,
  empty: 'Draw here with your finger',
  again: 'Again',
  back: 'Bring it back',
  send: 'Done',
  look: 'Take a good look!',
  now: 'Now everybody draws it from memory',
  sent: 'Your drawing has been sent',
};

export const shapeNames = {
  circle: 'a circle',
  heart: 'a heart',
  star: 'a star',
  house: 'the house in one line',
  fish: 'this fish',
  boat: 'the sailboat',
  tree: 'the fir tree',
  umbrella: 'the umbrella',
  mushroom: 'the mushroom',
  cup: 'the coffee cup',
  bulb: 'the light bulb',
  cat: 'the cat',
  snail: 'the snail',
  glasses: 'the glasses',
  germany: 'Germany',
  italy: 'Italy',
};

export const shapeFacts: Partial<Record<keyof typeof shapeNames, string>> = {
  circle: 'Asked for a sample of his work, the painter Giotto is said to have sent the pope just a circle, drawn perfectly by hand.',
  heart: 'It was not modeled on a real heart but on a leaf. Thousands of years ago people drew fig leaves like this, and later ivy.',
  star: 'Venus draws a star like this too. Seen from the Earth, it takes her eight years to make all five points.',
  house: 'If you start in a bottom corner, there are 44 ways to finish the house, and only 10 ways to get stuck.',
  fish: 'Two curved lines make a fish. The first Christians are said to have used it as a secret sign.',
  germany: 'Everybody forgot one little piece: Büsingen belongs to Germany, but it has Switzerland all around it.',
  italy: 'The boot even has a spur. That is what people call the Gargano peninsula, at the back above the heel.',
};

import { names } from '../../../frame/texts/en';
import type { text as german } from './de';

export const text: typeof german = {
  name: 'Who’s Fibbing?',
  intro: ['A sentence with a gap appears here.', 'You make up something false that sounds true.', 'Then everybody looks for the truth.', 'If others fall for yours, you get points too.'],
  introPhone: 'The first sentence is coming up. You will see it on the TV and here.',
  better: 'It is even more fun with three or more.',
  introNext: 'Got it, go on',
  round: (n: number, of: number) => `Round ${n} of ${of}`,
  gap: '____',

  writeTv: 'On your phone, make up something others will believe',
  chooseTv: 'What is really true? Tap it on your phone, yours is not there.',
  waiting: (who: string) => `Still waiting for ${who}`,
  ready: 'Everybody is done',

  invent: 'Make up something false:',
  typeHere: 'Type here',
  send: 'Done',
  noIdea: 'I can’t think of anything',
  close: 'Oh, that is too close to the truth! Make up something else.',
  sentLie: 'Your fib',
  givenLie: 'We will use this for you',
  sentChoice: 'You believe',
  change: 'Change',
  skip: (who: string) => `Go on without ${who}`,
  skipSure: (who: string) => `Really stop waiting for ${who}?`,
  yes: 'Yes, go on',
  no: 'No, wait',
  timeOver: 'Time is up',
  lookNow: 'Now look at the TV',

  believes: (who: readonly string[]) => `${names(who)} ${who.length > 1 ? 'believe' : 'believes'} this`,
  liar: (who: readonly string[]) => {
    if (!who.length) return 'A fib! The game made that up.';
    return `A fib! That was ${names(who)}.`;
  },
  game: 'The game',
  rest: 'Nobody fell for these',
  drum: (who: readonly string[]) => (who.length ? `One is left, and ${names(who)} ${who.length > 1 ? 'believe' : 'believes'} it` : 'One is left, and nobody believes it'),
  truth: 'True!',

  found: 'You found the truth!',
  fooledBy: (who: readonly string[]) => (who.length ? `You fell for the fib by ${names(who)}.` : 'The game made that up.'),
  fooled: (who: readonly string[]) => {
    if (who.length > 3) return `${who.length} people fell for your fib!`;
    return `${names(who)} fell for your fib!`;
  },
  missed: 'You did not tap anything this time.',
  right: 'The answer is:',
  goesOn: 'It goes on in a moment.',
  next: 'Next round',
  toEnd: 'See the result',

  own: {
    choose: 'What is really true? Tap it.',
    people: (n: number) => `${n} people`,
    yours: 'Yours',
    you: 'You',
    soon: 'The first sentence is coming up.',
    believes: (others: readonly string[]) => `${others.length ? names([...others, 'you']) : 'You'} believe this`,
    liar: (others: readonly string[]) => `A fib! That was ${names([...others, 'you'])}.`,
    drum: (others: readonly string[]) => `One is left, and ${names([...others, 'you'])} believe it`,
  },

  result: 'This is how it ended',
  rank: (n: number, of: number) => {
    if (of < 2) return 'You did it!';
    return n === 1 ? 'You won!' : `You came in number ${n}`;
  },
  again: 'Again',
  other: 'Another game',
  hostDecides: (name: string) => `${name} decides what comes next.`,
};

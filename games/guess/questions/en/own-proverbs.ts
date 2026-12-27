import type { WordQuestion } from '../../types';

/** The two collections of proverbs that prove how they go on. Most are in the first one. */
const PROVERBS = 'https://en.wikipedia.org/wiki/List_of_proverbial_phrases';
const MORE = 'https://en.wikiquote.org/wiki/English_proverbs';
/** Those that are only in the second one */
const only = new Set(['mice', 'chickens', 'horse-water', 'glass-houses', 'beggars', 'glitters']);

type Row = [id: string, text: string, answer: string, fact: string, also?: string[]];

/** Proverbs that only English has. Only those with one ending that everybody knows. The facts are jokes and need no proof. Ids stay as they are for ever, and begin with en-. */
const rows: Row[] = [
  // Animals
  ['feather', 'Birds of a feather ...', 'flock together', 'Which explains why you are all sitting in the same living room.'],
  ['chickens', 'Don’t count your chickens ...', 'before they’re hatched', 'The same goes for your points in this game.', ['before they hatch', 'before they have hatched', 'before they are hatched']],
  ['stone', 'A rolling stone ...', 'gathers no moss', 'And yet the Rolling Stones have been around for a very long time.'],
  ['mice', 'When the cat’s away, ...', 'the mice will play', 'Nobody has ever asked the cat what it does in the meantime.', ['the mice play']],
  ['bird-hand', 'A bird in the hand is worth ...', 'two in the bush', 'The bird in the hand would like a word about this.'],
  ['gift-horse', 'Never look a gift horse ...', 'in the mouth', 'A horse’s teeth tell you its age. With presents, it is kinder not to ask.'],
  ['horse-water', 'You can lead a horse to water, but ...', 'you can’t make it drink', 'With a birthday cake there has never been any trouble.', ['you can’t make him drink', 'you cannot make it drink', 'you can’t force it to drink']],
  ['old-dog', 'You can’t teach an old dog ...', 'new tricks', 'Says who? You are typing proverbs into a phone.'],
  ['early-bird', 'The early bird ...', 'catches the worm', 'A good reason for the worm to stay in bed.', ['gets the worm']],
  ['sleeping-dogs', 'Let sleeping ...', 'dogs lie', 'The same goes for grandfathers in armchairs.'],
  ['gander', 'What’s sauce for the goose is ...', 'sauce for the gander', 'Neither of them was ever asked about the sauce.', ['good for the gander']],
  ['curiosity', 'Curiosity ...', 'killed the cat', 'Luckily it had eight more lives.'],
  ['swallow', 'One swallow does not ...', 'make a summer', 'With an ice cream it is not so clear.', ['a summer make', 'make a spring']],
  ['silk-purse', 'You can’t make a silk purse ...', 'out of a sow’s ear', 'The sow is quite happy with this rule.', ['from a sow’s ear']],

  // Kitchen and table
  ['cooks', 'Too many cooks ...', 'spoil the broth', 'And not one of them wants to do the dishes.', ['spoil the soup', 'spoil the stew']],
  ['omelet', 'You can’t make an omelet without ...', 'breaking eggs', 'Doing it without breaking the plate is the real art.', ['breaking a few eggs', 'breaking some eggs']],
  ['pudding', 'The proof of the pudding is ...', 'in the eating', 'So a second helping is simply good science.'],
  ['spilt-milk', 'It’s no use crying ...', 'over spilt milk', 'With spilt red wine, a short cry is allowed.', ['over spilled milk']],
  ['apple', 'An apple a day ...', 'keeps the doctor away', 'Apple pie should count too. Somebody ought to ask the doctor.'],
  ['kettle', 'That’s the pot calling ...', 'the kettle black', 'The dishwasher stayed out of the argument.'],
  ['eggs-basket', 'Don’t put all your eggs ...', 'in one basket', 'The rabbit at Easter has never listened.'],

  // Work, money and good advice
  ['stitch', 'A stitch in time ...', 'saves nine', 'Nine stitches, that is. Most people now have to look for the needle first.'],
  ['invention', 'Necessity is the mother ...', 'of invention', 'The father is probably a man with a roll of duct tape.'],
  ['fool-money', 'A fool and his money ...', 'are soon parted', 'It goes even faster on the internet.'],
  ['jack', 'All work and no play makes ...', 'Jack a dull boy', 'So tonight you are doing exactly the right thing.'],
  ['piper', 'He who pays the piper ...', 'calls the tune', 'Everybody else gets whatever is on the radio.', ['may call the tune', 'can call the tune']],
  ['hands-work', 'Many hands ...', 'make light work', 'Remember that when the game is over and the glasses are still on the table.'],
  ['hay', 'Make hay while ...', 'the sun shines', 'Those without a meadow may simply sit in the sun.', ['the sun is shining']],
  ['meat', 'One man’s meat is ...', 'another man’s poison', 'This is why there are always two kinds of pizza.'],
  ['look-leap', 'Look before ...', 'you leap', 'But he who hesitates is lost. Proverbs should really talk to each other.'],

  // People and how they get along
  ['absence', 'Absence makes the heart ...', 'grow fonder', 'It also makes the houseplants thirsty.'],
  ['glass-houses', 'People who live in glass houses ...', 'shouldn’t throw stones', 'They should not walk around in their pajamas either.', ['should not throw stones', 'should never throw stones']],
  ['marry-haste', 'Marry in haste, ...', 'repent at leisure', 'Marry slowly, and at least the cake is ready.'],
  ['beggars', 'Beggars can’t ...', 'be choosers', 'Remember this when only the coconut chocolates are left.'],
  ['baby-bath', 'Don’t throw the baby out ...', 'with the bathwater', 'It is such a strange thing to need a reminder for.'],
  ['nose-face', 'Don’t cut off your nose ...', 'to spite your face', 'Among other things, your glasses would have nothing to sit on.'],
  ['jest', 'Many a true word is ...', 'spoken in jest', 'So listen closely to what is said at this table.', ['said in jest']],
  ['leopard', 'A leopard cannot change ...', 'its spots', 'It has never seen a reason to.', ['his spots']],
  ['glitters', 'All that glitters ...', 'is not gold', 'Sometimes it is only what is left of the Christmas decorations.', ['isn’t gold']],
  ['still-waters', 'Still waters ...', 'run deep', 'Said about quiet people. The loud ones are only surprised.'],
  ['good-intentions', 'The road to hell is paved ...', 'with good intentions', 'At least somebody looks after that road.'],
  ['silver-lining', 'Every cloud has ...', 'a silver lining', 'It is hard to see from under the umbrella.'],
  ['grass', 'The grass is always greener ...', 'on the other side of the fence', 'Over there, somebody has to mow it too.', ['on the other side', 'on the other side of the hill']],
  ['wishes', 'If wishes were horses, ...', 'beggars would ride', 'And there would be nowhere left to park.'],
];

export const ownProverbs: WordQuestion[] = rows.map(([id, text, answer, fact, also]) => ({
  kind: 'word', id: `word-en-${id}`, text, answer, fact, source: only.has(id) ? MORE : PROVERBS, ...(also ? { also } : {}),
}));

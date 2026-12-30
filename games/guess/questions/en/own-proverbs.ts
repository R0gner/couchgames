import type { WordQuestion } from '../../types';

/** The two collections of proverbs that prove how they go on. Most are in the first one. */
const PROVERBS = 'https://en.wikipedia.org/wiki/List_of_proverbial_phrases';
const MORE = 'https://en.wikiquote.org/wiki/English_proverbs';
/** Those that are only in the second one */
const only = new Set(['mice', 'chickens', 'horse-water', 'glass-houses', 'beggars', 'glitters']);

const english = (title: string) => `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`;
const wiktionary = (title: string) => `https://en.wiktionary.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`;

/** The source is where the story in the fact can be read. Without one the fact is only a joke, and the collection proves the proverb. */
type Row = [id: string, text: string, answer: string, fact: string, also?: string[], source?: string];

/** Proverbs that only English has. Only those with one ending that everybody knows. Ids stay as they are for ever, and begin with en-. */
const rows: Row[] = [
  // Animals
  ['feather', 'Birds of a feather ...', 'flock together', 'It is over 2,000 years old. A Jewish teacher already wrote in the second century BC that birds seek out their own kind.', [], english('Birds of a feather flock together')],
  ['chickens', 'Don’t count your chickens ...', 'before they’re hatched', 'The poet Thomas Howell gave this advice to a friend in the 1500s. He was not talking about farming.', ['before they hatch', 'before they have hatched', 'before they are hatched'], english('Don\'t count your chickens before they hatch')],
  ['stone', 'A rolling stone ...', 'gathers no moss', 'It was a warning: Keep moving and you will end up with nothing. The Rolling Stones made it sound like fun.', [], english('A rolling stone gathers no moss')],
  ['mice', 'When the cat’s away, ...', 'the mice will play', 'Nobody has ever asked the cat what it does in the meantime.', ['the mice play']],
  ['bird-hand', 'A bird in the hand is worth ...', 'two in the bush', 'It may come from hunting with falcons. The bird on your fist was worth far more than anything still in the bushes.', [], 'https://www.phrases.org.uk/meanings/a-bird-in-the-hand-is-worth-two-in-the-bush.html'],
  ['gift-horse', 'Never look a gift horse ...', 'in the mouth', 'A horse’s teeth show its age. Even Saint Jerome, around the year 400, called this a common saying.', [], wiktionary('don\'t look a gift horse in the mouth')],
  ['horse-water', 'You can lead a horse to water, but ...', 'you can’t make it drink', 'It may be the oldest English proverb still in daily use. It was written down around 1175.', ['you can’t make him drink', 'you cannot make it drink', 'you can’t force it to drink'], 'https://www.phrases.org.uk/meanings/you-can-lead-a-horse-to-water.html'],
  ['old-dog', 'You can’t teach an old dog ...', 'new tricks', 'It began as real advice. A farming book from the 1530s tells shepherds to train their dogs while they are puppies.', [], 'https://www.phrases.org.uk/meanings/you-cant-teach-an-old-dog-new-tricks.html'],
  ['early-bird', 'The early bird ...', 'catches the worm', 'A good reason for the worm to stay in bed.', ['gets the worm']],
  ['sleeping-dogs', 'Let sleeping ...', 'dogs lie', 'Chaucer already used it in the 1300s. He was talking about ladies asleep outside a bedroom door.', [], english('Let sleeping dogs lie')],
  ['gander', 'What’s sauce for the goose is ...', 'sauce for the gander', 'It was about men and women. The same rules should apply to both, people were already saying in the 1670s.', ['good for the gander'], wiktionary('what\'s sauce for the goose is sauce for the gander')],
  ['curiosity', 'Curiosity ...', 'killed the cat', 'For centuries it was “Care killed the cat”, and care meant worry. The poor animal was simply too anxious.', [], english('Curiosity killed the cat')],
  ['swallow', 'One swallow does not ...', 'make a summer', 'In an old Greek fable, a young man sees the first swallow and sells his coat. Then the frost comes back.', ['a summer make', 'make a spring'], english('The Young Man and the Swallow')],
  ['silk-purse', 'You can’t make a silk purse ...', 'out of a sow’s ear', 'The sow is quite happy with this rule.', ['from a sow’s ear']],

  // Kitchen and table
  ['cooks', 'Too many cooks ...', 'spoil the broth', 'Around 1575 it was “the more cooks, the worse potage”. The dish has changed, the kitchen has not.', ['spoil the soup', 'spoil the stew'], 'https://www.phrases.org.uk/meanings/too-many-cooks-spoil-the-broth.html'],
  ['omelet', 'You can’t make an omelet without ...', 'breaking eggs', 'It comes from France, of course. A general is said to have used it as his excuse in the French Revolution.', ['breaking a few eggs', 'breaking some eggs'], 'https://www.phrases.org.uk/meanings/you-cant-make-an-omelette-without-breaking-eggs.html'],
  ['pudding', 'The proof of the pudding is ...', 'in the eating', 'Proof used to mean a test. And the pudding was a kind of sausage, so it was wise to test it first.', [], 'https://www.phrases.org.uk/meanings/proof-of-the-pudding.html'],
  ['spilt-milk', 'It’s no use crying ...', 'over spilt milk', 'With spilt red wine, a short cry is allowed.', ['over spilled milk']],
  ['apple', 'An apple a day ...', 'keeps the doctor away', 'It began in Wales as a rhyme: “Eat an apple on going to bed, and you’ll keep the doctor from earning his bread”.', [], english('An apple a day keeps the doctor away')],
  ['kettle', 'That’s the pot calling ...', 'the kettle black', 'It came to English in 1620 with “Don Quixote”. Both hung over the same fire, so both were black with soot.', [], english('The pot calling the kettle black')],
  ['eggs-basket', 'Don’t put all your eggs ...', 'in one basket', 'It probably came from Italy. An English collection of Italian sayings had it in 1662.', [], MORE],

  // Work, money and good advice
  ['stitch', 'A stitch in time ...', 'saves nine', 'It started out less sure of itself. In a collection from 1732 a stitch in time only “may save nine”.', [], MORE],
  ['invention', 'Necessity is the mother ...', 'of invention', 'Aesop told it as a fable: A thirsty crow drops stones into a jug until the water rises high enough to drink.', [], english('Necessity is the mother of invention')],
  ['fool-money', 'A fool and his money ...', 'are soon parted', 'One early version, from 1573, says a fool and his money are “soon at debate”. The money always won.', [], wiktionary('a fool and his money are soon parted')],
  ['jack', 'All work and no play makes ...', 'Jack a dull boy', 'A Welsh writer had it in a book in 1659. In “The Shining”, Jack Nicholson types it over and over again.', [], english('All work and no play makes Jack a dull boy')],
  ['piper', 'He who pays the piper ...', 'calls the tune', 'Everybody else gets whatever is on the radio.', ['may call the tune', 'can call the tune']],
  ['hands-work', 'Many hands ...', 'make light work', 'Remember that when the game is over and the glasses are still on the table.'],
  ['hay', 'Make hay while ...', 'the sun shines', 'In Tudor times it took days to cut and dry the hay, and nobody could tell you if it would rain tomorrow.', ['the sun is shining'], 'https://www.phrases.org.uk/meanings/make-hay-while-the-sun-shines.html'],
  ['meat', 'One man’s meat is ...', 'another man’s poison', 'Meat used to mean any kind of food. In 1604, somebody was already calling it a moth-eaten old proverb.', [], 'https://www.phrases.org.uk/meanings/one-mans-meat-is-another-mans-poison.html'],
  ['look-leap', 'Look before ...', 'you leap', 'It was first written down in 1546, as advice about weddings. The leap was getting married.', [], 'https://www.phrases.org.uk/meanings/look-before-you-leap.html'],

  // People and how they get along
  ['absence', 'Absence makes the heart ...', 'grow fonder', 'The Roman poet Propertius wrote much the same thing to his love 2,000 years ago.', [], 'https://www.phrases.org.uk/meanings/absence-makes-the-heart-grow-fonder.html'],
  ['glass-houses', 'People who live in glass houses ...', 'shouldn’t throw stones', 'Thomas Paine used it in 1778 and called it a Spanish proverb. In another early version, it is your head that is glass.', ['should not throw stones', 'should never throw stones'], 'https://www.phrases.org.uk/meanings/people-who-live-in-glass-houses-shouldnt-throw-stones.html'],
  ['marry-haste', 'Marry in haste, ...', 'repent at leisure', 'It is from a comedy of 1693, “The Old Bachelor”. The full line says: “Married in haste, we may repent at leisure”.', [], 'https://en.wikiquote.org/wiki/William_Congreve'],
  ['beggars', 'Beggars can’t ...', 'be choosers', 'It was first “Beggars should be no choosers”. So it was not a sad fact but a lecture on good manners.', [], 'https://www.phrases.org.uk/meanings/beggars-cant-be-choosers.html'],
  ['baby-bath', 'Don’t throw the baby out ...', 'with the bathwater', 'It comes from Germany. A book from 1512 even has a picture of a woman tipping out the tub, baby and all.', [], english('Don\'t throw the baby out with the bathwater')],
  ['nose-face', 'Don’t cut off your nose ...', 'to spite your face', 'In the 1100s a French writer already called it a common saying: Whoever cuts off his own nose takes poor revenge.', [], english('Cutting off one\'s nose to spite one\'s face')],
  ['jest', 'Many a true word is ...', 'spoken in jest', 'So listen closely to what is said at this table.', ['said in jest']],
  ['leopard', 'A leopard cannot change ...', 'its spots', 'It is from the Bible. The prophet Jeremiah asks if a leopard can change its spots, and he expects a no.', ['his spots'], wiktionary('a leopard cannot change its spots')],
  ['glitters', 'All that glitters ...', 'is not gold', 'Shakespeare wrote “glisters”. A prince picks the golden box to win a rich bride, and finds only this note inside.', ['isn’t gold'], english('All that glitters is not gold')],
  ['still-waters', 'Still waters ...', 'run deep', 'It was once a warning: Look out for quiet people, they are up to something. Shakespeare used it that way.', [], english('Still waters run deep')],
  ['good-intentions', 'The road to hell is paved ...', 'with good intentions', 'The Roman poet Virgil already said that the way down to hell is easy. The paving came much later.', [], english('The road to hell is paved with good intentions')],
  ['silver-lining', 'Every cloud has ...', 'a silver lining', 'The poet John Milton came up with it in 1634. He was describing a dark cloud with the moon behind it.', [], english('Silver lining (idiom)')],
  ['grass', 'The grass is always greener ...', 'on the other side of the fence', 'A farming paper in Kansas printed it in 1917. It was about people who are never satisfied anywhere.', ['on the other side', 'on the other side of the hill'], 'https://www.phrases.org.uk/meanings/the-grass-is-always-greener-on-the-other-side-of-the-fence.html'],
  ['wishes', 'If wishes were horses, ...', 'beggars would ride', 'In 1605 it was birds, not horses: “If wishes were thrushes, beggars would eat birds”. At least that one rhymed.', [], english('If wishes were horses, beggars would ride')],
];

export const ownProverbs: WordQuestion[] = rows.map(([id, text, answer, fact, also, source]) => ({
  kind: 'word', id: `word-en-${id}`, text, answer, fact, source: source ?? (only.has(id) ? MORE : PROVERBS), ...(also?.length ? { also } : {}),
}));

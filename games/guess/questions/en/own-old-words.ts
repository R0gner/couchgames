/** Famous words, rhymes, songs, films and advertising from before 1950. Every ending and every year was read on the page named with it, in December 2026. Jokes need no proof. Ids stay as they are for ever. */
import type { WordQuestion } from '../../types';

const page = (title: string) => (title.startsWith('https:') ? title : `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`);

type Row = [id: string, era: number, text: string, answer: string, fact: string, title: string, also?: string[]];

const longAgo: Row[] = [
  ['rose-name', 1597, 'Juliet: A rose by any other name ...', 'would smell as sweet', 'Romeo had the wrong last name. Today they could simply use both.', 'A rose by any other name would smell as sweet'],
  ['countrymen', 1599, 'Mark Antony: Friends, Romans, countrymen, ...', 'lend me your ears', 'So far, nobody has ever asked for them back.', 'Friends, Romans, countrymen, lend me your ears'],
  ['to-be', 1601, 'Hamlet: To be, or not to be, ...', 'that is the question', 'In the first printed version he says: “To be, or not to be, ay, there’s the point”. Today that one is called the Bad Quarto.', 'To be, or not to be'],
  ['music-love', 1602, 'Twelfth Night: If music be the food of love, ...', 'play on', 'It is the very first line of the play. The duke is not even in love with the right woman.', 'Twelfth Night'],
  ['cauldron', 1606, 'Witches in Macbeth: Double, double toil ...', 'and trouble', 'You will not find most of the other ingredients at the supermarket.', 'Three Witches'],
  ['err', 1711, 'Alexander Pope: To err is human; ...', 'to forgive, divine', 'To err and blame the phone is human too.', 'An Essay on Criticism', ['to forgive is divine']],
  ['angels', 1711, 'Alexander Pope: Fools rush in where ...', 'angels fear to tread', 'Pope was only in his twenties when this came out.', 'An Essay on Criticism'],
  ['jack-jill', 1765, 'Rhyme: Jack and Jill went up the hill ...', 'to fetch a pail of water', 'Jack fell down and broke his crown. Water from a tap is much safer.', 'Jack and Jill'],
  ['liberty', 1775, 'Patrick Henry: Give me liberty, or ...', 'give me death', 'The speech was only written down many years later, when he was already dead.', 'Give me liberty or give me death!'],
  ['partridge', 1780, 'The Twelve Days of Christmas: A partridge ...', 'in a pear tree', 'Count all the presents from all twelve days, and there are 364 of them.', 'The Twelve Days of Christmas (song)'],
  ['taxes', 1789, 'Ben Franklin: Nothing is certain except ...', 'death and taxes', 'He wrote it in a letter about the new American constitution. Others had made the joke before him.', 'Death and taxes (idiom)'],
  ['humpty', 1797, 'Humpty Dumpty: All the king’s horses and ...', 'all the king’s men', 'The rhyme never says that he is an egg.', 'Humpty Dumpty'],
  ['mariner', 1798, 'The Ancient Mariner: Water, water, everywhere, ...', 'nor any drop to drink', 'Most people say “and not a drop to drink”. That counts too.', 'The Rime of the Ancient Mariner', ['and not a drop to drink', 'but not a drop to drink', 'not a drop to drink', 'not any drop to drink']],
  ['nelson', 1805, 'Nelson: England expects that every man ...', 'will do his duty', 'He sent it with flags, just before the Battle of Trafalgar.', 'England expects that every man will do his duty', ['do his duty']],
  ['twinkle', 1806, 'Rhyme: Twinkle, twinkle, little star, ...', 'how I wonder what you are', 'The tune is an old French song. The ABC song and “Baa, Baa, Black Sheep” use the very same one.', 'Twinkle, Twinkle, Little Star'],
  ['wordsworth', 1807, 'Wordsworth: I wandered lonely ...', 'as a cloud', 'He was not alone at all. He was out walking with his sister Dorothy.', 'I Wandered Lonely as a Cloud'],
  ['pride', 1813, 'Jane Austen: Pride and ...', 'Prejudice', 'She first called the book “First Impressions”.', 'Pride and Prejudice'],
  ['keats', 1818, 'Keats: A thing of beauty is ...', 'a joy for ever', 'The poem about the shepherd Endymion begins like this. It goes on for about 4,000 lines.', 'Endymion (poem)', ['a joy forever']],
  ['st-nick', 1823, '’Twas the night before Christmas, ...', 'when all through the house', 'Not a creature was stirring. Obviously there were no small children in that house.', 'A Visit from St. Nicholas'],
  ['lamb', 1830, 'Rhyme: Mary had a little lamb, its fleece was ...', 'white as snow', 'Edison used this rhyme to try out his phonograph.', 'Mary Had a Little Lamb'],
  ['oliver', 1838, 'Oliver Twist: Please, sir, I want ...', 'some more', 'He was asking for more gruel. He must have been very hungry.', 'https://en.wikiquote.org/wiki/Oliver_Twist'],
  ['tennyson', 1850, 'Tennyson: ’Tis better to have loved and lost ...', 'than never to have loved at all', 'He wrote it for a friend who had died. The poem took him 17 years.', 'In Memoriam A.H.H.', ['than never have loved at all']],
  ['jingle', 1857, 'Jingle Bells: Oh what fun it is to ride ...', 'in a one-horse open sleigh', 'The song was first called “One Horse Open Sleigh”.', 'Jingle Bells', ['on a one-horse open sleigh']],
  ['two-cities', 1859, 'Dickens: It was the best of times, ...', 'it was the worst of times', 'That is how “A Tale of Two Cities” begins. The cities are London and Paris.', 'A Tale of Two Cities'],
  ['gettysburg', 1863, 'Abraham Lincoln: Four score and ...', 'seven years ago', 'A score is twenty, so that makes 87 years. He was talking about 1776.', 'Gettysburg Address'],
  ['off-heads', 1865, 'The Queen of Hearts: Off with ...', 'their heads', 'It is her answer to every problem. Hardly anybody really gets executed.', 'Queen of Hearts (Alice\'s Adventures in Wonderland)', ['her head', 'his head', 'your head', 'the head']],
  ['livingstone', 1871, 'Henry Stanley: Dr. Livingstone, ...', 'I presume', 'Stanley had looked for him in Africa for months. The page with the great moment is missing from his diary.', 'Henry Morton Stanley'],
  ['dead-man', 1883, 'Treasure Island: Fifteen men on ...', 'the dead man’s chest', 'Yo-ho-ho, and a bottle of rum! That is how pirates have sung ever since.', 'Dead Man\'s Chest', ['a dead man’s chest']],
  ['jekyll', 1886, 'Book: Strange Case of Dr Jekyll ...', 'and Mr Hyde', 'It began as a nightmare. His wife woke him up, and Stevenson complained: He had been dreaming such a good story.', 'Strange Case of Dr Jekyll and Mr Hyde', ['and Mister Hyde']],
  ['stronger', 1888, 'Nietzsche: What does not kill me ...', 'makes me stronger', 'It is not known whether he ever tried a second helping of plum pudding.', 'What does not kill me makes me stronger', ['makes you stronger', 'only makes me stronger']],
  ['temptation', 1892, 'Oscar Wilde: I can resist everything except ...', 'temptation', 'The line is from a play. In real life, a box of chocolates proves it.', 'https://en.wikiquote.org/wiki/Oscar_Wilde'],
  ['daisy', 1892, 'Song: Daisy, Daisy, give me ...', 'your answer, do', 'At the start of the 1960s, this was the first song that a computer ever sang.', 'Daisy Bell', ['your answer', 'your answer do']],
];

const early: Row[] = [
  ['stick', 1901, 'Theodore Roosevelt: Speak softly and carry ...', 'a big stick', 'He said it was an old proverb from West Africa.', 'Big stick ideology'],
  ['neverland', 1904, 'Peter Pan: Second to the right, and straight ...', 'on till morning', 'There is no star in it. Walt Disney added the word in 1953, and now everybody says “second star to the right”.', 'Neverland', ['on ’til morning', 'on until morning']],
  ['ball-game', 1908, 'Song: Take me out ...', 'to the ball game', 'The man who wrote the words had never been to a baseball game.', 'Take Me Out to the Ball Game', ['to the ball park']],
  ['tipperary', 1912, 'Song: It’s a long way ...', 'to Tipperary', 'It is a town in Ireland. Soldiers sang it in the First World War.', 'It\'s a Long Way to Tipperary'],
  ['kit-bag', 1915, 'Song: Pack up your troubles in your ...', 'old kit-bag', 'And smile, smile, smile. It won a competition for a marching song.', 'Pack Up Your Troubles in Your Old Kit-Bag', ['old kit bag and smile']],
  ['last-drop', 1915, 'Ad: Maxwell House coffee. Good to ...', 'the last drop', 'The company used to say that President Roosevelt came up with it.', 'Maxwell House'],
  ['jolson', 1927, 'Al Jolson: Wait a minute, you ain’t heard ...', 'nothin’ yet', 'He said it in “The Jazz Singer”, the film that made movies talk.', 'The Jazz Singer', ['nothing yet', 'anything yet']],
  ['happy-days', 1929, 'Song: Happy days are ...', 'here again', 'It came out in 1929, of all years, when the stock market crashed.', 'Happy Days Are Here Again'],
  ['guinness', 1929, 'Ad: Guinness is ...', 'good for you', 'They had asked people how they felt after a pint. People felt good.', 'Guinness'],
  ['fear', 1933, 'Roosevelt: The only thing we have to fear ...', 'is fear itself', 'He said it on his first day as president. Spiders were not mentioned.', 'https://en.wikiquote.org/wiki/Franklin_D._Roosevelt'],
  ['cereal-pop', 1933, 'Rice Krispies: Snap! Crackle! ...', 'Pop', 'They began as three old gnomes with big noses. Today they are elves, and much prettier.', 'Snap, Crackle and Pop'],
  ['champions', 1933, 'Ad: Wheaties. The breakfast ...', 'of champions', 'It is a box of cereal with athletes on the front.', 'Wheaties'],
  ['summertime', 1935, 'Gershwin: Summertime, and the livin’ ...', 'is easy', 'It is from the opera “Porgy and Bess”. There, it is a lullaby.', 'Summertime (George Gershwin song)'],
  ['mirror', 1937, 'Magic Mirror on the wall, who is the ...', 'fairest one of all', 'Most people say “Mirror, mirror”. In Disney’s film it is “Magic Mirror”.', 'Snow White and the Seven Dwarfs (1937 film)', ['fairest of them all', 'fairest of all']],
  ['steinbeck', 1937, 'Steinbeck: Of Mice ...', 'and Men', 'His dog ate half of the manuscript. He had to ask for more time, like any schoolboy.', 'The dog ate my homework'],
  ['kansas', 1939, 'Dorothy: Toto, I’ve a feeling we’re not ...', 'in Kansas anymore', 'Toto was played by a dog named Terry.', 'AFI\'s 100 Years...100 Movie Quotes', ['in Kansas any more']],
  ['damn', 1939, 'Rhett Butler: Frankly, my dear, I don’t ...', 'give a damn', 'He says it as he walks out of the door. She had asked him where she should go.', 'Frankly, my dear, I don\'t give a damn'],
  ['carry-on', 1939, 'British poster: Keep calm ...', 'and carry on', 'It was hardly ever shown in the war. A bookshop found one in 2000, and then it was on every mug.', 'Keep Calm and Carry On'],
  ['meet-again', 1939, 'Vera Lynn: We’ll ...', 'meet again', 'She sang it for the soldiers in the Second World War.', 'We\'ll Meet Again'],
  ['superman', 1940, 'Superman: It’s a bird! It’s ...', 'a plane', 'That is how his radio show began. Nobody ever guessed right the first time.', 'The Adventures of Superman (radio series)', ['a plane, it’s Superman']],
  ['so-few', 1940, 'Churchill: Never was so much owed by so many ...', 'to so few', 'He was talking about the pilots in the Battle of Britain.', 'Never was so much owed by so many to so few'],
  ['bell-tolls', 1940, 'Hemingway: For Whom ...', 'the Bell Tolls', 'The title comes from John Donne, who wrote it more than 300 years earlier.', 'For Whom the Bell Tolls'],
  ['kid', 1942, 'Casablanca: Here’s looking ...', 'at you, kid', 'Humphrey Bogart says it to Ingrid Bergman. It is really just a toast.', 'AFI\'s 100 Years...100 Movie Quotes'],
  ['bluebirds', 1942, 'Vera Lynn: There’ll be bluebirds over ...', 'the white cliffs of Dover', 'It was written by two Americans. The cliffs are English all the same.', '(There\'ll Be Bluebirds Over) The White Cliffs of Dover'],
  ['loose-lips', 1942, 'Wartime poster: Loose lips ...', 'sink ships', 'Today it is what you say before a surprise party.', 'Loose lips sink ships', ['might sink ships', 'may sink ships']],
  ['white-christmas', 1942, 'Bing Crosby: I’m dreaming of ...', 'a white Christmas', 'No other single in the world has sold more copies.', 'White Christmas (song)'],
  ['equal', 1945, 'All animals are equal, but some animals are ...', 'more equal than others', 'It is the last rule left on the farm. You can guess who wrote it: the pigs.', 'Animal Farm'],
  ['diamond', 1947, 'Ad: A diamond ...', 'is forever', 'The words were written for De Beers by Frances Gerety. Sometimes the payments are forever, too.', 'De Beers', ['is for ever']],
  ['big-brother', 1949, 'George Orwell: Big Brother ...', 'is watching you', 'He meant it as a warning. Then somebody made it a TV show.', 'Big Brother (Nineteen Eighty-Four)'],
  ['rudolph', 1949, 'Song: Rudolph the Red-Nosed ...', 'Reindeer', 'A department store had invented him ten years earlier, for a Christmas booklet.', 'Rudolph the Red-Nosed Reindeer'],
];

const make = (rows: Row[]): WordQuestion[] => rows.map(([id, era, text, answer, fact, title, also]) => ({
  kind: 'word', id: `word-en-${id}`, era, text, answer, fact, source: page(title), ...(also ? { also } : {}),
}));

export const ownOldWords: WordQuestion[] = [...make(longAgo), ...make(early)];

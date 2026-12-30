/** Famous words, songs, films, television and advertising from 1950 to 1989. Every ending and every year was read on the page named with it, in December 2026. Jokes need no proof. Ids stay as they are for ever. */
import type { WordQuestion } from '../../types';

const page = (title: string) => `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`;

type Row = [id: string, era: number, text: string, answer: string, fact: string, title: string, also?: string[]];

const fiftiesSixties: Row[] = [
  ['wardrobe', 1950, 'Narnia: The Lion, the Witch ...', 'and the Wardrobe', 'C. S. Lewis was 16 when he first pictured a faun in the snow with an umbrella. He was about 40 when he wrote it down.', 'The Lion, the Witch and the Wardrobe'],
  ['soldiers', 1951, 'MacArthur: Old soldiers never die; they ...', 'just fade away', 'He said it to Congress, after President Truman had sent him home from Korea.', 'Old soldiers never die', ['simply fade away', 'only fade away']],
  ['melts', 1949, 'M&M’s: The milk chocolate melts in your mouth, ...', 'not in your hand', 'Mr. Mars had seen soldiers in Spain eat candy with a hard shell. In the heat, plain chocolate was hopeless.', 'M&M\'s', ['not in your hands']],
  ['james-dean', 1955, 'Movie: Rebel Without ...', 'a Cause', 'James Dean played the rebel. The movie came out a month after his death.', 'Rebel Without a Cause'],
  ['hound-dog', 1956, 'Elvis: You ain’t nothin’ but ...', 'a hound dog', 'On TV he once had to sing it to a real dog, a basset hound in a top hat.', 'Hound Dog (song)'],
  ['suede', 1956, 'Song: Don’t you step on my ...', 'blue suede shoes', 'Carl Perkins had heard a boy at a dance tell his girl to keep off his shoes.', 'Blue Suede Shoes'],
  ['eighty-days', 1956, 'Movie: Around the World ...', 'in 80 Days', 'It won five Oscars, one of them for the best picture.', 'Around the World in 80 Days (1956 film)', ['in eighty days']],
  ['grinch', 1957, 'Dr. Seuss: How the Grinch ...', 'Stole Christmas', 'His heart was two sizes too small. By the end it had grown three sizes.', 'How the Grinch Stole Christmas!'],
  ['river-kwai', 1957, 'Movie: The Bridge ...', 'on the River Kwai', 'The whistled march is from 1914. British soldiers sang it with very rude words about Hitler.', 'Colonel Bogey March', ['over the River Kwai']],
  ['so-good', 1957, 'Macmillan, 1957: Most of our people have never ...', 'had it so good', 'He was the British prime minister, and people never let him forget it.', 'Harold Macmillan', ['had it this good']],
  ['kit-kat', 1958, 'Ad: Have a break, ...', 'have a Kit Kat', 'In Japan people give them for good luck. The name sounds like “kitto katsu”, which means “you will surely win”.', 'Kit Kat', ['have a KitKat']],
  ['marilyn', 1959, 'Movie: Some Like ...', 'It Hot', 'Marilyn Monroe needed 47 takes to say “It’s me, Sugar”. She kept getting the three words in the wrong order.', 'Some Like It Hot'],
  ['flintstone', 1960, 'Fred Flintstone: Yabba dabba ...', 'doo', 'It is the official cheer of his club, the Loyal Order of Water Buffaloes.', 'The Flintstones', ['do']],
  ['green-eggs', 1960, 'Dr. Seuss: Green Eggs ...', 'and Ham', 'The whole book uses only 50 different words. It was a bet.', 'Green Eggs and Ham'],
  ['tiffany', 1961, 'Movie: Breakfast ...', 'at Tiffany’s', 'The studio had other stars in mind before Audrey Hepburn. Marilyn Monroe was one of them.', 'Breakfast at Tiffany\'s (film)'],
  ['moon-speech', 1962, 'Kennedy: We choose to go ...', 'to the Moon', 'He spoke in the football stadium of Rice University. He had added a joke by hand: Why does Rice play Texas? They were rivals.', 'We choose to go to the Moon'],
  ['dylan', 1963, 'Bob Dylan: The answer, my friend, is ...', 'blowin’ in the wind', 'He took the tune from an old spiritual.', 'Blowin\' in the Wind', ['blowing in the wind']],
  ['butterfly', 1964, 'Muhammad Ali: Float like a butterfly, ...', 'sting like a bee', 'He was still called Cassius Clay at the time, and he won.', 'Muhammad Ali'],
  ['martini', 1964, 'James Bond wants his martini shaken, ...', 'not stirred', 'He said it himself for the first time in “Goldfinger”.', 'Shaken, not stirred', ['but not stirred']],
  ['hard-day', 1964, 'The Beatles: A Hard ...', 'Day’s Night', 'It was a slip of the tongue by Ringo after a long day. It became a song and a movie.', 'A Hard Day\'s Night (song)'],
  ['spoonful', 1964, 'Mary Poppins: A spoonful of sugar helps ...', 'the medicine go down', 'The songwriter’s son had been given his polio vaccine on a lump of sugar.', 'A Spoonful of Sugar'],
  ['supremes', 1965, 'The Supremes: Stop! In the ...', 'Name of Love', 'Everybody who sings it puts out one hand like a traffic policeman.', 'Stop! In the Name of Love'],
  ['boots', 1966, 'Nancy Sinatra: These boots are made ...', 'for walkin’', 'The idea came from a line that her father Frank had said in a western.', 'These Boots Are Made for Walkin\'', ['for walking']],
  ['boldly', 1966, 'Star Trek: To boldly go where ...', 'no man has gone before', 'Later it became “no one has gone before”. That counts too.', 'Where no man has gone before', ['no one has gone before', 'nobody has gone before']],
  ['ugly', 1966, 'Movie: The Good, the Bad ...', 'and the Ugly', 'It is a western, set in America, made by Italians and filmed in Spain.', 'The Good, the Bad and the Ugly'],
  ['bat-channel', 1966, 'Batman: Tune in tomorrow! Same Bat-time, ...', 'same Bat-channel', 'By then he and Robin were usually tied to something nasty.', 'Batman (TV series)'],
  ['beanz', 1967, 'British ad: Beanz ...', 'Meanz Heinz', 'It was written over two beers in a London pub. No teachers were present.', 'Heinz Baked Beans', ['means Heinz']],
  ['pepper-band', 1967, 'The Beatles: Sgt. Pepper’s Lonely ...', 'Hearts Club Band', 'On the cover the four of them stand in a crowd of famous faces.', 'Sgt. Pepper\'s Lonely Hearts Club Band'],
  ['dinner-guess', 1967, 'Movie: Guess Who’s ...', 'Coming to Dinner', 'It was the last film Spencer Tracy made. Katharine Hepburn won an Oscar for it.', 'Guess Who\'s Coming to Dinner'],
  ['grapevine', 1968, 'Marvin Gaye: I heard it ...', 'through the grapevine', 'The Miracles had recorded it before him. His is the one that nobody forgot.', 'I Heard It Through the Grapevine'],
  ['small-step', 1969, 'Armstrong: One small step for man, one ...', 'giant leap for mankind', 'He always said he had meant “for a man”.', 'Neil Armstrong'],
];

const seventiesEighties: Row[] = [
  ['bridge', 1970, 'Simon & Garfunkel: Like a bridge ...', 'over troubled water', 'It was the last album the two of them made together.', 'Bridge over Troubled Water (song)', ['over troubled waters']],
  ['houston', 1970, 'Apollo 13: Houston, we’ve had ...', 'a problem', 'In the movie it is “we have a problem”. All three came home safely.', 'Houston, we have a problem', ['a problem here']],
  ['love-means', 1970, 'Love Story: Love means never having to ...', 'say you’re sorry', 'Two years later, Ryan O’Neal hears the line again in a comedy. He calls it the dumbest thing he ever heard.', 'Love means never having to say you\'re sorry', ['say you are sorry', 'say sorry']],
  ['coke', 1971, 'Ad: I’d like to buy the world ...', 'a Coke', 'Young people from all over the world sang it on a hill in Italy.', 'I\'d Like to Teach the World to Sing (In Perfect Harmony)', ['a Coca-Cola']],
  ['godfather', 1972, 'The Godfather: I’m gonna make him an offer he ...', 'can’t refuse', 'The horse’s head in the bed was real. It came from a dog food company.', 'The Godfather', ['cannot refuse', 'won’t refuse']],
  ['nixon', 1973, 'Richard Nixon: I am not ...', 'a crook', 'He said it at Disney World. Less than a year later he resigned.', 'Richard Nixon'],
  ['prairie', 1974, 'TV: Little House ...', 'on the Prairie', 'It is based on the books by Laura Ingalls Wilder, who really grew up like that.', 'Little House on the Prairie (1974 TV series)'],
  ['jaws', 1975, 'Jaws: You’re gonna need ...', 'a bigger boat', 'At the test screenings, people screamed so loudly that nobody heard the line. It had to be made louder.', 'Jaws (film)'],
  ['fandango', 1975, 'Queen: Scaramouche, Scaramouche, will you do ...', 'the fandango', 'A fandango is a Spanish dance. Nobody has ever quite explained the rest of the song.', 'Bohemian Rhapsody'],
  ['the-war', 1975, 'Fawlty Towers: Don’t mention ...', 'the war', 'Basil then mentions it about once a minute, to his German guests.', 'The Germans'],
  ['cuckoo', 1975, 'Movie: One Flew Over ...', 'the Cuckoo’s Nest', 'The title is a line from a nursery rhyme. The film won all of the five biggest Oscars.', 'One Flew Over the Cuckoo\'s Nest (novel)'],
  ['amex', 1975, 'American Express: Don’t leave home ...', 'without it', 'It was about a card. Today people say it about the phone.', 'American Express', ['without them', 'without one']],
  ['abba-know', 1977, 'ABBA: Knowing me, ...', 'knowing you', 'Aha! That is not a comment, it is the next line.', 'Knowing Me, Knowing You', ['knowing you, aha']],
  ['galaxy-far', 1977, 'Star Wars: A long time ago in a galaxy ...', 'far, far away', 'The yellow writing that comes after it was filmed from real models of the text.', 'Star Wars opening crawl', ['far away', 'far, far, far away']],
  ['close-encounters', 1977, 'Movie: Close Encounters ...', 'of the Third Kind', 'The aliens say hello with five notes. You can probably hum them.', 'Close Encounters of the Third Kind'],
  ['survive', 1978, 'Gloria Gaynor: Oh no, not I! I ...', 'will survive', 'It was only meant for the back of the record. Then the disc jockeys turned it over.', 'I Will Survive'],
  ['floyd', 1979, 'Pink Floyd: We don’t need no ...', 'education', 'The children who sang it came from a school close to the band’s studio.', 'Another Brick in the Wall'],
  ['hitchhiker', 1979, 'Book: The Hitchhiker’s Guide ...', 'to the Galaxy', 'It has “Don’t Panic” on its cover, in large, friendly letters.', 'The Hitchhiker\'s Guide to the Galaxy (novel)'],
  ['thatcher', 1980, 'Thatcher: You turn if you want to. The lady’s ...', 'not for turning', 'It is a pun on the play “The Lady’s Not for Burning”. It was her speechwriter’s idea. She did not notice.', 'The lady\'s not for turning'],
  ['winner', 1980, 'ABBA: The winner ...', 'takes it all', 'Björn wrote it in an hour, helped by whiskey. When his ex-wife Agnetha read the words, she had tears in her eyes.', 'The Winner Takes It All'],
  ['cheers', 1982, 'Cheers: You wanna go where everybody ...', 'knows your name', 'In Norm’s case, they also knew the size of his bill.', 'Where Everybody Knows Your Name'],
  ['my-day', 1983, 'Dirty Harry: Go ahead, ...', 'make my day', 'President Reagan borrowed it two years later. He said it to everybody who wanted to raise taxes.', 'Go ahead, make my day'],
  ['a-team', 1983, 'The A-Team: I love it when a plan ...', 'comes together', 'The plan usually needed a van, a welding torch and a good deal of luck.', 'The A-Team'],
  ['cyndi', 1983, 'Cyndi Lauper: Girls just want ...', 'to have fun', 'A man wrote it, and at first he sang it himself. She changed the words.', 'Girls Just Want to Have Fun', ['to have some fun']],
  ['beef', 1984, 'Wendy’s ad: Where’s ...', 'the beef', 'The question came from Clara Peller, a tiny old lady with a very big voice.', 'Where\'s the beef?'],
  ['wham', 1984, 'Wham!: Wake me up ...', 'before you go-go', 'George Michael got it from a note his friend Andrew had left for his parents.', 'Wake Me Up Before You Go-Go'],
  ['just-called', 1984, 'Stevie Wonder: I just called ...', 'to say I love you', 'Mothers have been waiting for that call ever since.', 'I Just Called to Say I Love You'],
  ['this-wall', 1987, 'Ronald Reagan: Mr. Gorbachev, tear ...', 'down this wall', 'His own advisers had tried to take the line out of the speech.', 'Tear down this wall!', ['down that wall', 'this wall down']],
  ['baby-corner', 1987, 'Dirty Dancing: Nobody puts Baby ...', 'in a corner', 'Patrick Swayze says it, and then comes the dance with the famous lift.', 'Dirty Dancing', ['in the corner']],
  ['build-it', 1989, 'Field of Dreams: If you build it, ...', 'he will come', 'Most people remember it as “they will come”. That counts too.', 'Field of Dreams', ['they will come']],
];

/** Others ask about the same piece of music */
const abouts: Readonly<Record<string, string>> = { 'river-kwai': 'music-bogey' };

const make = (rows: Row[]): WordQuestion[] => rows.map(([id, era, text, answer, fact, title, also]) => ({
  kind: 'word', id: `word-en-${id}`, about: abouts[id], era, text, answer, fact, source: page(title), ...(also ? { also } : {}),
}));

export const ownClassicWords: WordQuestion[] = [...make(fiftiesSixties), ...make(seventiesEighties)];

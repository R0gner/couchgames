/** Famous words, songs, films, television and advertising since 1990. Every ending and every year was read on the page named with it, in December 2026. Jokes need no proof. Ids stay as they are for ever. */
import type { WordQuestion } from '../../types';

const page = (title: string) => `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`;

type Row = [id: string, era: number, text: string, answer: string, fact: string, title: string, also?: string[], about?: string];

const ninetiesTwoThousands: Row[] = [
  ['bel-air', 1990, 'TV: The Fresh Prince ...', 'of Bel-Air', 'Will Smith was already a rapper when he got the part. He played a boy named Will Smith.', 'The Fresh Prince of Bel-Air'],
  ['religion', 1991, 'R.E.M.: Losing ...', 'My Religion', 'In the South of the United States, it means losing your temper.', 'Losing My Religion'],
  ['lambs', 1991, 'Movie: The Silence ...', 'of the Lambs', 'Sean Connery turned the part down. Anthony Hopkins heard the title and asked: “Is it a children’s story?” Then he read it.', 'The Silence of the Lambs (film)'],
  ['truth-handle', 1992, 'A Few Good Men: You can’t handle ...', 'the truth', 'The author was a bartender in a theater. He wrote much of the story on cocktail napkins during the first act.', 'A Few Good Men'],
  ['economy', 1992, 'Clinton’s campaign: It’s the economy, ...', 'stupid', 'It was written on a sign for the people who worked for him.', 'It\'s the economy, stupid'],
  ['horribilis', 1992, 'The Queen on the year 1992: an annus ...', 'horribilis', 'It is Latin for a horrible year. Three marriages broke down, and Windsor Castle burned.', 'Annus horribilis'],
  ['mars-venus', 1992, 'Book: Men Are from Mars, ...', 'Women Are from Venus', 'It does not say which planet does the dishes.', 'Men Are from Mars, Women Are from Venus'],
  ['got-milk', 1993, 'Ad: Got ...', 'milk', 'Half of Hollywood posed for it with a white mustache.', 'Got Milk?'],
  ['seattle', 1993, 'Movie: Sleepless ...', 'in Seattle', 'Tom Hanks and Meg Ryan hardly ever meet in it. They have about two minutes together.', 'Sleepless in Seattle'],
  ['out-there', 1993, 'The X-Files: The truth ...', 'is out there', 'After more than 200 episodes they were still looking for it.', 'The X-Files'],
  ['tin', 1994, 'British ad: It does exactly what it says ...', 'on the tin', 'It was for wood stain. Now people say it about everything, even husbands.', 'Does exactly what it says on the tin', ['on the can', 'on the box', 'on the label']],
  ['chocolates', 1994, 'Forrest Gump: Life was like ...', 'a box of chocolates', 'You never know what you’re gonna get. Mostly it is the coconut one.', 'Forrest Gump'],
  ['funeral', 1994, 'Movie: Four Weddings ...', 'and a Funeral', 'The writer had been to 65 weddings in 11 years. There was so little money that the extras wore their own good clothes.', 'Four Weddings and a Funeral'],
  ['mandela', 1994, 'Nelson Mandela: Long Walk ...', 'to Freedom', 'It is the story of his life. He spent 27 years of it in prison.', 'Long Walk to Freedom'],
  ['beyond', 1995, 'Buzz Lightyear: To infinity ...', 'and beyond', 'He is a toy and cannot fly. He calls it falling with style.', 'Buzz Lightyear'],
  ['oasis', 1995, 'Oasis: Don’t look back ...', 'in anger', 'Noel Gallagher sings it himself. Usually his brother Liam did the singing.', 'Don\'t Look Back in Anger'],
  ['money-show', 1996, 'Jerry Maguire: Show me ...', 'the money', 'The agent was a real person. He helped with the film, and the football player who inspired it can be seen in it.', 'Jerry Maguire'],
  ['celine', 1997, 'Céline Dion: My heart ...', 'will go on', 'It is the song from “Titanic”. The director did not want a song at first.', 'My Heart Will Go On'],
  ['world-king', 1997, 'Titanic: I’m the king ...', 'of the world', 'He had won his ticket at cards, just before the ship left.', 'Titanic (1997 film)'],
  ['shania', 1997, 'Shania Twain: Man! I feel ...', 'like a woman', 'The song begins with three words: Let’s go, girls!', 'Man! I Feel Like a Woman!'],
  ['priceless', 1997, 'Ad: There are some things money ...', 'can’t buy', 'For everything else, there’s MasterCard. The bill comes at the end of the month.', 'Mastercard', ['cannot buy']],
  ['final-answer', 1998, 'Who Wants to Be a Millionaire: Is that your ...', 'final answer', 'The show was first going to be called “Cash Mountain”. The title they took is from a song by Cole Porter.', 'Who Wants to Be a Millionaire?'],
  ['britney', 1998, 'Britney Spears: Hit me, baby, ...', 'one more time', 'She was 16, and it was her very first single.', '...Baby One More Time'],
  ['dead-people', 1999, 'The Sixth Sense: I see ...', 'dead people', 'If you still do not know the ending, do not ask the others.', 'The Sixth Sense'],
  ['dogs-out', 2000, 'Baha Men: Who let ...', 'the dogs out', 'It is not about dogs at all. It is a woman’s answer to men who shout rude things at girls.', 'Who Let the Dogs Out'],
  ['celebrity', 2002, 'TV: I’m a Celebrity ...', 'Get Me Out of Here', 'Famous people sit in the jungle and eat things that nobody should eat.', 'I\'m a Celebrity...Get Me Out of Here! (British TV series)', ['Get Me Outta Here']],
  ['night-time', 2003, 'Book: The Curious Incident of the Dog ...', 'in the Night-Time', 'The title is borrowed from a Sherlock Holmes story.', 'The Curious Incident of the Dog in the Night-Time'],
  ['vegas', 2003, 'What happens in Vegas, ...', 'stays in Vegas', 'The city’s own slogan is “What happens here, stays here”. It does not apply to photos.', 'What Happens Here, Stays Here'],
  ['housewives', 2004, 'TV: Desperate ...', 'Housewives', 'They live on Wisteria Lane, where hardly anybody dies of old age.', 'Desperate Housewives'],
  ['ring', 2008, 'Beyoncé: If you liked it, you should have put ...', 'a ring on it', 'Jewelers have never had a better song.', 'Single Ladies (Put a Ring on It)'],
  ['yes-we', 2008, 'Barack Obama: Yes ...', 'we can', 'The farm workers in California had said it long before him.', 'Barack Obama 2008 presidential campaign'],
];

const since2010: Row[] = [
  ['adele', 2010, 'Adele: Rolling ...', 'in the Deep', 'She wrote it right after a breakup. It turned out well for one of them.', 'Rolling in the Deep'],
  ['dragon', 2010, 'Movie: How to Train ...', 'Your Dragon', 'The dragon is called Toothless and behaves a lot like a cat.', 'How to Train Your Dragon (2010 film)'],
  ['snickers', 2010, 'Ad: Snickers. You’re not you when ...', 'you’re hungry', 'The first one had Betty White playing football in the mud, at 88.', 'Snickers', ['you are hungry']],
  ['bake-off', 2010, 'TV: The Great British ...', 'Bake Off', 'In America it is called a “Baking Show”, because somebody there owned the word “Bake-Off”.', 'The Great British Bake Off', ['Baking Show']],
  ['winter', 2011, 'Game of Thrones: Winter ...', 'is coming', 'Also a good thing to say when somebody leaves the door open.', 'Winter Is Coming'],
  ['gotye', 2011, 'Gotye: Now you’re just somebody ...', 'that I used to know', 'His real first name is Wouter. He was born in Belgium.', 'Somebody That I Used to Know', ['I used to know']],
  ['call-me', 2011, 'Carly Rae Jepsen: Here’s my number, so ...', 'call me maybe', 'It began as a quiet folk song. Then Justin Bieber heard it on the radio in Canada and told all his fans.', 'Call Me Maybe'],
  ['marigold', 2011, 'Movie: The Best Exotic ...', 'Marigold Hotel', 'Judi Dench and Maggie Smith retire to India. The hotel is not quite like the brochure.', 'The Best Exotic Marigold Hotel'],
  ['grey', 2011, 'Book: Fifty Shades ...', 'of Grey', 'It began as a story about the vampires from “Twilight”. Grandma has read it too.', 'Fifty Shades of Grey', ['of Gray']],
  ['midwife', 2012, 'TV: Call ...', 'the Midwife', 'It is about nurses on bicycles in the poor East End of London.', 'Call the Midwife'],
  ['gangnam', 2012, 'Psy: Gangnam ...', 'Style', 'Gangnam is a rich part of Seoul. The dance is riding a horse without the horse.', 'Gangnam Style', undefined, 'gangnam-style'],
  ['never-ever', 2012, 'Taylor Swift: We are never ever ever getting ...', 'back together', 'It was her first number one in America. The gentleman has not commented.', 'We Are Never Ever Getting Back Together'],
  ['new-black', 2013, 'TV: Orange Is ...', 'the New Black', 'It is about a women’s prison. Orange is the color of the clothes.', 'Orange Is the New Black'],
  ['wall-street', 2013, 'Movie: The Wolf ...', 'of Wall Street', 'Leonardo DiCaprio plays a real person, who really did sink a yacht.', 'The Wolf of Wall Street (2013 film)'],
  ['matter', 2013, 'Protest movement: Black Lives ...', 'Matter', 'It began with three women and a few words on the internet.', 'Black Lives Matter'],
  ['budapest', 2014, 'Movie: The Grand ...', 'Budapest Hotel', 'It was filmed in Germany. An old department store in Görlitz played the hotel.', 'The Grand Budapest Hotel'],
  ['shake', 2014, 'Taylor Swift: Shake ...', 'it off', 'Wet dogs have always done it this way.', 'Shake It Off'],
  ['bass', 2014, 'Meghan Trainor: I’m all about ...', 'that bass', 'No treble! The song is a compliment to everybody who is not a size zero.', 'All About That Bass', ['the bass']],
  ['go-high', 2016, 'Michelle Obama: When they go low, ...', 'we go high', 'It works in politics. In limbo it is a bad idea.', 'When they go low, we go high'],
  ['brexit', 2016, 'Theresa May: Brexit means ...', 'Brexit', 'That was the whole explanation.', 'Theresa May'],
  ['beasts', 2016, 'Movie: Fantastic Beasts and Where ...', 'to Find Them', 'In the Harry Potter books it is one of the schoolbooks.', 'Fantastic Beasts and Where to Find Them (film)'],
  ['billboards', 2017, 'Movie: Three Billboards Outside ...', 'Ebbing, Missouri', 'You will not find the town on any map. It was made up.', 'Three Billboards Outside Ebbing, Missouri', ['Ebbing']],
  ['wakanda', 2018, 'Black Panther: Wakanda ...', 'forever', 'You say it with your arms crossed over your chest.', 'Black Panther (film)'],
  ['crawdads', 2018, 'Book: Where the Crawdads ...', 'Sing', 'It was Delia Owens’s first novel. She was about 70, so there is hope for all of us.', 'Where the Crawdads Sing'],
  ['old-town', 2019, 'Lil Nas X: I’m gonna take my horse to the ...', 'old town road', 'He had bought the music for it on the internet, for 30 dollars.', 'Old Town Road'],
  ['hollywood-time', 2019, 'Movie: Once Upon a Time ...', 'in Hollywood', 'Brad Pitt won his first Oscar as an actor for it.', 'Once Upon a Time in Hollywood'],
  ['save-lives', 2020, 'Britain in 2020: Stay home, protect the NHS, ...', 'save lives', 'And everybody baked bread and wore the same sweater all week.', 'British government response to the COVID-19 pandemic'],
  ['gambit', 2020, 'TV: The Queen’s ...', 'Gambit', 'It is an opening in chess. After the series, the stores ran out of chess sets.', 'The Queen\'s Gambit (miniseries)'],
  ['time-to-die', 2021, 'James Bond: No Time ...', 'to Die', 'It was Daniel Craig’s fifth and last film as Bond.', 'No Time to Die'],
  ['all-at-once', 2022, 'Movie: Everything Everywhere ...', 'All at Once', 'It won seven Oscars. It is about taxes, more or less.', 'Everything Everywhere All at Once'],
  ['flowers', 2023, 'Miley Cyrus: I can buy myself ...', 'flowers', 'People heard an answer to Bruno Mars. In “When I Was Your Man” he is sorry that he never bought any.', 'Flowers (Miley Cyrus song)'],
  ['espresso', 2024, 'Sabrina Carpenter: That’s that me, ...', 'espresso', 'Nobody knows exactly what the sentence means. That did not hurt it at all.', 'Espresso (song)'],
];

const make = (rows: Row[]): WordQuestion[] => rows.map(([id, era, text, answer, fact, title, also, about]) => ({
  kind: 'word', id: `word-en-${id}`, era, text, answer, fact, source: page(title), ...(also ? { also } : {}), ...(about ? { about } : {}),
}));

export const ownNewWords: WordQuestion[] = [...make(ninetiesTwoThousands), ...make(since2010)];

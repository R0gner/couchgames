/** Years from America and Britain, only in English. Every year was read on the page named with it, in December 2026. Ids stay as they are for ever. */
import type { YearQuestion } from '../../types';

type Row = [id: string, text: string, year: number, fact: string, title: string, about?: string];

const rows: Row[] = [
  // Before 1900
  ['football-association', 'What year was the Football Association founded in a London tavern?', 1863, 'It is the soccer association of England, and the oldest in the world.', 'The Football Association'],
  ['transcontinental', 'What year was the first railroad across America finished?', 1869, 'The last spike was made of gold. It was tapped in with a silver hammer.', 'First transcontinental railroad'],
  ['yellowstone', 'What year did Yellowstone become a national park, the first of all?', 1872, 'President Ulysses S. Grant signed the law.', 'Yellowstone National Park'],
  ['dr-pepper', 'What year did people in Waco, Texas get the first Dr Pepper?', 1885, 'A pharmacist invented it. The dot after “Dr” got lost over the years.', 'Dr Pepper'],
  ['sherlock', 'What year did the first story with Sherlock Holmes come out?', 1887, 'Arthur Conan Doyle got 25 pounds for all the rights to it.', 'A Study in Scarlet'],
  ['boston-subway', 'What year did the first subway in America open, in Boston?', 1897, 'The tunnel is still in use today.', 'Tremont Street subway'],

  // 1900 to 1949
  ['life-savers', 'What year did Life Savers come out, the candy with the hole?', 1912, 'They were meant for the summer, when chocolate melts.', 'Life Savers'],
  ['women-vote', 'What year did women all over the United States get the right to vote?', 1920, 'Tennessee decided it. One young politician there got a note from his mother: vote yes!', 'Nineteenth Amendment to the United States Constitution'],
  ['bbc', 'What year was the BBC founded?', 1922, 'The British also call it “Auntie” or “the Beeb”.', 'BBC'],
  ['sliced-bread', 'What year could you buy sliced bread from a machine for the first time?', 1928, 'It was even banned for a short time in 1943, because of the war.', 'Sliced bread'],
  ['penguin-books', 'What year did the first Penguin paperbacks come out?', 1935, 'They cost sixpence, as much as a pack of cigarettes. A secretary suggested the penguin.', 'Penguin Books'],
  ['nhs', 'What year did Britain’s National Health Service begin?', 1948, 'The idea: the doctor is free for everybody.', 'National Health Service'],

  // The 1950s and 1960s
  ['potato-head', 'What year did Mr. Potato Head come out?', 1952, 'At first you had to bring your own potato. It was the first toy advertised on TV.', 'Mr. Potato Head'],
  ['four-minutes', 'What year did somebody first run a mile in less than four minutes?', 1954, 'It was Roger Bannister in Oxford, with less than a second to spare.', 'Four-minute mile'],
  ['disneyland', 'What year did the first Disneyland open in California?', 1955, 'Many guests at the opening had fake tickets or had climbed over the fence.', 'Disneyland'],
  ['paddington', 'What year did the first book about Paddington Bear come out?', 1958, 'It began with a lonely teddy bear that the author bought for his wife on Christmas Eve.', 'Paddington Bear', 'paddington-bear'],
  ['coronation-street', 'What year did “Coronation Street” start on British television?', 1960, 'No other TV soap opera in the world has been running for so long.', 'Coronation Street'],
  ['doctor-who', 'What year did “Doctor Who” start on British television?', 1963, 'The Doctor travels through time in a police box.', 'Doctor Who'],

  // The 1970s and 1980s
  ['starbucks', 'What year did the first Starbucks open in Seattle?', 1971, 'At first it only sold the beans. The name comes from the book “Moby-Dick”.', 'Starbucks', 'first-starbucks'],
  ['thatcher', 'What year did Margaret Thatcher become prime minister?', 1979, 'She was the first woman in the job. Before politics, she had worked as a chemist.', 'Margaret Thatcher'],
  ['post-it', 'What year did Post-it notes come out all over the United States?', 1980, 'The inventor had wanted a bookmark for his hymn book.', 'Post-it note'],
  ['mtv', 'What year did MTV go on the air in America?', 1981, 'The very first video was “Video Killed the Radio Star”.', 'MTV'],
  ['seat-belt-uk', 'What year did British drivers have to start wearing a seat belt?', 1983, 'New cars had come with belts since the 1960s. In the back seat it took until 1991.', 'Seat belt legislation'],
  ['simpsons', 'What year did “The Simpsons” get its own TV show?', 1989, 'Their creator named them after his own family. Only Bart’s name is made up.', 'The Simpsons'],

  // The 1990s and 2000s
  ['hubble', 'What year was the Hubble Space Telescope launched?', 1990, 'Its mirror had been ground wrong. Astronauts had to go up and fix its eyesight.', 'Hubble Space Telescope'],
  ['lottery-uk', 'What year was the first draw of Britain’s National Lottery?', 1994, 'The numbers were 30, 3, 5, 44, 14 and 22. Seven people had them all.', 'National Lottery (United Kingdom)'],
  ['viagra', 'What year did Viagra come out?', 1998, 'It was first tested as a medicine for the heart. The men noticed something else.', 'Sildenafil'],
  ['american-idol', 'What year did “American Idol” start on TV?', 2002, 'Kelly Clarkson was the first to win it.', 'American Idol'],
  ['smoking-england', 'What year was smoking banned in the pubs of England?', 2007, 'Scotland had already done it the year before.', 'Smoking ban in England'],

  // Since 2010
  ['downton', 'What year did “Downton Abbey” start on television?', 2010, 'The house is real. It is called Highclere Castle.', 'Downton Abbey', 'downton-abbey'],
  ['william-kate', 'What year did Prince William marry Kate Middleton?', 2011, 'There was a second cake, made of chocolate cookies. The groom had asked for it.', 'Wedding of Prince William and Catherine Middleton'],
  ['ice-bucket', 'What year did half the world pour ice water over their heads for charity?', 2014, 'It raised more than 115 million dollars to fight the disease ALS. George W. Bush got wet too.', 'Ice Bucket Challenge'],
  ['pokemon-go', 'What year did people run through the streets to play “Pokémon Go”?', 2016, 'It was downloaded more than 500 million times that year.', 'Pokémon Go'],
  ['wordle', 'What year did everybody get to play the word game “Wordle”?', 2021, 'Josh Wardle had made it for himself and his partner. The name is a play on his own.', 'Wordle'],
  ['charles-crowned', 'What year was King Charles III crowned?', 2023, 'The official dish of the day was a quiche.', 'Coronation of Charles III and Camilla'],
];

export const ownYears: YearQuestion[] = rows.map(([id, text, year, fact, title, about]) => ({
  kind: 'year', id: `year-en-${id}`, text, year, fact,
  source: `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`, ...(about ? { about } : {}),
}));

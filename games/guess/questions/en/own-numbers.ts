/** Numbers from America and Britain, only in English. Every answer was read on the page named with it, in December 2026. Ids stay as they are for ever. */
import type { NumberQuestion } from '../../types';

/** span: how far away is a quarter of the points, only for percentages */
type Row = [id: string, era: number, text: string, answer: number, unit: string, fact: string, title: string, span?: number];

const rows: Row[] = [
  // Before 1900
  ['louisiana', 1803, 'How much did the United States pay France for Louisiana?', 15, 'million dollars', 'It nearly doubled the size of the country. The seller was Napoleon.', 'Louisiana Purchase'],
  ['pony-express', 1860, 'How many days did the Pony Express need to get a letter across to California?', 10, 'days', 'It only lasted 18 months. Then the telegraph was faster.', 'Pony Express'],
  ['gettysburg', 1863, 'How many words long was Lincoln’s Gettysburg Address?', 271, 'words', 'It took him less than two minutes. The speaker before him went on for much longer.', 'Gettysburg Address'],
  ['kodak', 1888, 'What did the first Kodak camera cost in 1888?', 25, 'dollars', 'You mailed in the whole camera. It came back with your pictures and a new roll of film.', 'Kodak'],
  ['victoria', 1837, 'How many years was Queen Victoria on the throne?', 63, 'years', 'She became queen at 18, and she had nine children along the way.', 'Queen Victoria'],

  // 1900 to 1949
  ['prohibition', 1920, 'For how many years was alcohol banned in the United States?', 13, 'years', 'Wine in church was still allowed. Al Capone took care of the rest.', 'Prohibition in the United States'],
  ['route-sixty-six', 1926, 'How long was the old Route 66?', 3940, 'kilometers', 'It ran from Chicago to Santa Monica. It has not been an official highway since 1985.', 'U.S. Route 66'],
  ['babe-ruth', 1935, 'How many home runs did Babe Ruth hit in his career?', 714, 'home runs', 'He was a pitcher too. When he once fell ill, a reporter blamed hot dogs and soda.', 'Babe Ruth'],
  ['superman', 1938, 'What did the first comic book with Superman cost in 1938?', 10, 'cents', 'One of them was later sold for more than 3 million dollars.', 'Action Comics 1'],
  ['wage-us', 1938, 'What was the minimum wage per hour in the United States in 1938?', 25, 'cents', 'It was the same law that put an end to a lot of child labor.', 'Minimum wage in the United States'],

  // The 1950s and 1960s
  ['lucy', 1951, 'How many episodes of “I Love Lucy” are there?', 180, 'episodes', 'When Lucille Ball had her baby, Lucy had hers on television too.', 'I Love Lucy'],
  ['coronation-tv', 1953, 'How many people in Britain watched the Queen’s coronation live on TV in 1953?', 27, 'million people', 'Many had bought or rented a television just for that day.', 'Coronation of Elizabeth II'],
  ['chamberlain', 1962, 'How many points did Wilt Chamberlain score in one basketball game in 1962?', 100, 'points', 'It is still the record. There is no film of it, only sound.', 'Wilt Chamberlain\'s 100-point game'],
  ['beatles-sullivan', 1964, 'How many Americans saw the Beatles on “The Ed Sullivan Show” in 1964?', 73, 'million people', '50,000 people had asked for tickets. The theater had 728 seats.', 'The Beatles on The Ed Sullivan Show'],
  ['super-bowl', 1967, 'What did the most expensive ticket for the very first Super Bowl cost?', 12, 'dollars', 'Even so, 33,000 seats stayed empty.', 'Super Bowl I'],

  // The 1970s and 1980s
  ['old-pence', 1971, 'How many old pence made a British pound, until 1971?', 240, 'pence', 'Twelve pence were a shilling, and 20 shillings were a pound. Now it is simply 100.', 'Decimal Day'],
  ['mash', 1972, 'How many episodes does the TV show “M*A*S*H” have?', 256, 'episodes', 'It ran for 11 seasons. The Korean War itself was over after three years.', 'M*A*S*H (TV series)'],
  ['pet-rock', 1975, 'What did a “Pet Rock” cost in 1975, a stone in a box?', 4, 'dollars', 'It came with instructions for its care. Nearly 1.5 million were sold.', 'Pet Rock'],
  ['fawlty', 1975, 'How many episodes of “Fawlty Towers” with John Cleese are there?', 12, 'episodes', 'The idea came from a real hotel in Torquay and its eccentric owner.', 'Fawlty Towers'],
  ['new-coke', 1985, 'Coca-Cola changed its recipe in 1985. How many angry calls and letters came in?', 40000, 'calls and letters', 'Within three months, the old recipe was back.', 'New Coke'],

  // The 1990s and 2000s
  ['friends', 1994, 'How many episodes of “Friends” are there?', 236, 'episodes', 'By the end, the stars were getting a million dollars each for every one of them.', 'Friends'],
  ['wage-uk', 1999, 'What was the minimum wage per hour in Britain in 1999?', 360, 'pence', 'That is 3 pounds 60. For the youngest it was only 3 pounds.', 'National Minimum Wage Act 1998'],
  ['london-eye', 2000, 'How many capsules does the London Eye have, the giant wheel on the Thames?', 32, 'capsules', 'It was only meant to stay for five years.', 'London Eye'],
  ['oprah-cars', 2004, 'How many cars did Oprah Winfrey give to her audience in one show in 2004?', 276, 'cars', '“You get a car! You get a car! Everybody gets a car!”', 'Pontiac G6'],
  ['tweet', 2006, 'How many characters could a tweet have at first?', 140, 'characters', 'In 2017 it was doubled. That did not make the arguments any shorter.', 'Twitter'],
  ['iphone-price', 2007, 'What did the cheapest iPhone cost in America when it first came out?', 499, 'dollars', 'You also had to sign a phone contract for two years.', 'IPhone (1st generation)'],

  // Since 2010
  ['thrones', 2011, 'How many episodes does “Game of Thrones” have?', 73, 'episodes', 'It won 59 Emmys, more than any other drama series.', 'Game of Thrones'],
  ['leicester', 2015, 'What odds did you get on Leicester City winning the English league in 2015?', 5000, 'to 1', 'They won it, and lost only three games all season.', '2015–16 Leicester City F.C. season'],
  ['plastic-bag', 2015, 'What did a plastic bag have to cost in English stores from 2015 on?', 5, 'pence', 'In 2021 the price was doubled.', 'Phase-out of lightweight plastic bags'],
  ['cubs', 2016, 'The Chicago Cubs won the World Series in 2016. How long had they waited?', 108, 'years', 'And then it started to rain, just before the last inning.', '2016 World Series'],
  ['brexit', 2016, 'What share of the voters in Britain wanted to leave the European Union in 2016?', 52, 'percent', 'It was 51.9, to be exact. Most people in Scotland and London wanted to stay.', '2016 United Kingdom European Union membership referendum', 15],
  ['eras-tour', 2023, 'How many concerts did Taylor Swift give on her “Eras Tour”?', 149, 'concerts', 'Each one lasted more than three hours. Ten million people came.', 'The Eras Tour'],
];

export const ownNumbers: NumberQuestion[] = rows.map(([id, era, text, answer, unit, fact, title, span]) => ({
  kind: 'number', id: `number-en-${id}`, era, text, answer, unit, scale: span ? { span } : 'ratio', fact,
  source: `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`,
}));

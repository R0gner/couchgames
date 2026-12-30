# A cookbook for questions

For whoever writes new questions for "Schlaumeier", people and agents. What a question looks like in the code is in `games/guess/types.ts`, how it gets its English words in `docs/translating.md`, what the game makes of it in `docs/guess.md`.

## What makes a good one

Read it aloud and ask all five. One "no" and it goes.

1. **Has everybody a feeling for it?** Somebody who is 75 and somebody who is 20 can both make a sensible guess, without having learned it at school. "How heavy is an elephant's heart?" yes, "How many members has the parliament of Malta?" no.
2. **Does the answer surprise?** The best moment is when it appears and somebody says "No! Really?". If everybody guesses right, or nobody cares, it is a bad one.
3. **Is there something to talk about?** The fact is one more thing worth telling at the next dinner. Not a repetition of the answer.
4. **Can one be nearly right?** Points come from how close somebody is. Where it is only right or wrong, the wrong answers have to be so good that a table argues about them.
5. **Is it different from the last ten?** Not twice the same pattern with another name in it. Change the subject, the size, the time, the tone.

**A riddle beats a plain question.** "Crates of tea fly into the harbor, and in the end there is a new country. Where was that?" is better than "Where was the Boston Tea Party?". First one has to find out what it is about, then where it is.

## The sentence afterwards

When the answer is there, everybody looks at the screen once more and wants to know more. This sentence (`fact`) is what they take home, so it belongs to **what they have just seen or heard**, and only then to the subject in general. At most 140 characters, no joke instead of something to know.

| Kind | What it says first |
|---|---|
| A photo of a person (`age`, `who`) | What is going on in it: when, where, on what occasion, how old. "Munich, 1882: he is three here." Then one more thing about the person, if there is room. For `age` the age is already there, so where and why. |
| Any other photo (`then`, places) | What one does not see at first sight, or did not know about this very moment |
| `speech` | What the person was talking about, in one sentence, or what a word in it means |
| `music`, `anthem` | What it is and by whom, if that was not the question. Then the story behind it. |
| `sound` | What it was recorded from, or why it sounds like that |
| Sayings, songs, films (`word`) | Where it comes from: what it once meant, who said it, what happened to it |
| `order` | The one thing that was not where everybody had thought it would be, and why |
| `close` | Why it looks like that from near, or something about the thing |
| `draw`, `seconds` | About the shape or the task itself: how many ways there are to draw the house, what makes time go faster. In the language files of the kind (`texts/de.ts`), the source as a comment beside the German one. |
| `amount`, and shapes with nothing to say | Nothing. |

Nothing is made up for it: if nobody knows when or where a photo was taken, the sentence says something else. And it is not a must: under a picture that the game has drawn itself, a sentence about shepherds in England looks random. Whatever has nothing to do with what was just played stays away.

## Never

- What gives itself away: the answer in the question, in a sign in the photo, in the name of a file, by grammar, or because three of four answers are silly.
- What changes every year, without the year in the question. Records that fall, prices of today, people who may die.
- Disputed numbers, legends told as facts, "up to", "about" where sources are far apart.
- Death, illness, war crimes and politics of today as entertainment. An evening with the family.
- Anything one has to be German to know, unless it is about Germany on purpose. Those get `null` in English.

## Sources

- **Open the page.** The answer and the fact are both to be read there. Never from memory, never from the short text of a search. If two good sources are far apart, take another question.
- Museums, authorities, encyclopedias, the makers themselves. No lists of "fun facts", no forums, no texts written by a machine.
- Photos and sounds only with a free licence: public domain, CC0, CC BY, CC BY-SA. Author, licence and origin next to the question. Read the licence on the page of the file, and for music that of the work and that of the recording: both have to be free in Germany and in the USA. Work of the US government, like the recordings of its military bands, counts as public domain, as on Wikimedia Commons.

## Variety: from every field, and never the same comparison again

A list that one person writes in one go is about animals, planets and towers. So plan first: draw the table, fields down, comparisons or sorts of facts across, and fill it evenly before anything is written.

| Field | Orders, numbers, clues that could come from it |
|---|---|
| Sport | goals of famous footballers, titles, speeds of balls, what a stadium holds, how far somebody runs in a match, weight of a medal |
| Music, film, television | weeks at number one, tickets sold, length of songs, number of episodes, what a film cost, age of a singer at the first hit |
| Politics and history | years in office, how long a war or a wall lasted, height of statesmen, how many were at a coronation |
| Science and technology | speed, memory of old computers, what a phone cost, how long until 50 million people had it, weight of machines |
| Nature and animals | heartbeats a minute, sleep a day, jump, eggs, speed, teeth, how long they carry their young |
| The body | bones, liters, meters, how fast something travels in it |
| Geography | population, area, islands, coast, height of a capital, distance from Hamburg or another town that everybody knows |
| Food and drink | sugar, caffeine, how much of it a person eats in a year, how old a recipe is, how hot a chili is |
| Everyday life, house and money | price then and now, watts, how often one does it, how long it lasts, weight |
| Traffic and travel | speed, length of a journey, passengers, stations, steps |
| Language, books, games | letters, pages, copies sold, how many languages it was translated into, pieces in a box |
| Weather and the earth | temperature, rain, depth, how fast it moves |

- No field has more than a fifth of a batch, no comparison comes more than twice in it.
- Something old and something of the last thirty years, something from here and something from far away, something to laugh at and something to marvel at.

## The same thing asked in several ways

Whoever has found a good photo, recording or fact asks: what else can one ask with it? The year of a piece of music, but also what it is called, who wrote it, which film everybody knows it from. How old somebody is on a photo, but also who that is. Each is a question of its own, with its own text and its own fact, and all of them have the same `about` (`music-aida`). The game then never asks two of them in one evening as long as there is something else, and what is entirely new comes first. Only what is good by itself: a variant that everybody knows, or nobody, stays away.

## The kinds

| Kind | What it needs |
|---|---|
| `order`: four things in order | The text begins with "Sortiere", in English with "Sort", and says by what: "Sortiere nach dem Gewicht". What it asks for is on top: the heaviest, the fastest, the most. All four known to everybody, neighbours at least a quarter apart, and one that is not where one would expect it. The names stay plain things ("Skifliegen", not "Mensch auf Skiern"): nobody shall have to puzzle over what is meant. At most every tenth one is about time. |
| `close`: seen from very near | Something from everyday life. The nearest picture is a puzzle but not hopeless, the next one helps, the third shows all of it. The other three answers could look the same from so near. How hard it is has to be measured, not felt: somebody who has not seen the name, the file or the other pictures gets the nearest one and the four answers. Right at once and without a doubt: too easy, cut it nearer. Pure guessing: too hard, show an edge or take other wrong answers. `tools/closeup.py` cuts the three pictures out of a photo. |
| `clues`: a year from three things | One from politics or history, one from everyday life, one from music, film or sport. Each alone is hard, together they are enough. All three in the same calendar year, for sure. |
| `music` | Known to nearly everybody in the first five seconds. The year it was first played, and only if that is certain. Or four answers: what is it called, who wrote it, where does everybody know it from. Pop songs, title tunes of series and music of computer games are protected, and playing the melody anew does not change that: both the work and the recording have to be free. But a lot that everybody knows from films, series, sport and games is older than they are, like Korobeiniki from Tetris. A real recording with an instrument that suits the piece: a waltz, a folk song or bells made by a computer jar beside it, and then no question is better. Only a computer game may beep. It ends where a phrase ends. |
| `anthem`: which country? | Alone too hard for nearly everybody, so the colours of the flag are shown with it. An anthem that says something about its country by its sound. |
| `speech`: where do people speak like this? | A language that one has heard on holiday or on television, 15 to 30 seconds of somebody who speaks it from childhood, clear and calm. Never the name of the country, the language or a big city in the recording. |
| `age`: how old on this photo? | Every age as often as any other: a child, a teenager, twenty, forty, ninety. Best where nobody would have thought so. The date of the photo and the date of birth are both certain. |
| `who`: who is this? | Typed whenever nearly everybody knows this face, even if it takes a moment to find the name: with four answers beside it that would be given away. Four answers only where nobody can know it from the photo (a child, somebody before they were famous, which one of the Beatles) or where the person is known to some only. They could all be on this photo: of the same time, the same sex, the same field. One and the same person may be typed in German and chosen in English. An old photo from before they were famous is the best there is. |
| `sound`: what is that? | Four answers that really sound alike. Not a dog between three machines. Better one where the table is split than one where all are right. |

## Before it is done

- Somebody else checks it who has not written it: opens every source, looks at every picture, reads it aloud. What fails is thrown away and not repaired for long.
- `npx vitest run games/guess/questions games/languages.test.ts` knows the lengths, the licences, the files and what is there twice.
- `/#test` shows it as people will see it.

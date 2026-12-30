# Schätz mal

10, 15 or 20 questions, the host chooses. About 60 % are numbers, places (photo, town and riddle take turns), years (in words, with a photo and as a riddle take turns) and things to put in order, evenly (`MAIN` in `games/guess/pick.ts`). The rest is spread over all other kinds. The first one is a number, a place or a year, and no kind comes twice in a row. `PLAN` says which kinds come at all (`on`), how often at most, and which are never the first or the last. A new kind needs a line there, one in `kinds.ts` and one in `views/kinds.tsx`.

**Which question of a kind.** Those from files called `more-*.ts` come first, then the others that nobody in the group has seen, then what was the longest ago for all of them ("What a device remembers" in `docs/architecture.md`). That counts only among questions of the same time, see below. A kind that still has something new comes before one that has not.

**What comes only now and then.** Drawing in every second game, counting or stopping in every fourth (`SELDOM`). Age and music, once in a game at most, have half of the share of the others (`share` in `EXTRA`): one is fun, three are always the same.

**Never in one game.** Two places closer than 30 km, the flag and the outline of the same country, and two questions about the same thing: a photo, a recording or a piece of music may be asked about in several ways, and all of those have the same `about` ("The same thing asked in several ways" in `docs/questions.md`). Whoever has seen one of them gets the others after everything that is entirely new.

### An even mix of times

`games/guess/shares.ts`. What belongs to a time knows its `era`, a year: for questions about years it is the answer, words, numbers and ages have the field, and what is timeless has none. In every game they are spread evenly over the periods before 1900, 1900 to 1949, 1950 to 1969, 1970 to 1989, 1990 to 2009 and since 2010 (`PERIODS`). A decade only comes a second time when the others of its period have nothing new. `SHARES=1 npx vitest run games/guess/shares.test.ts --disable-console-intercept` prints how it comes out.

`pick()` can be told which kinds may come. With fewer than four of the usual kinds the shares above give way: all of them come evenly, and drawing, counting and stopping half as often as each of the others. The same kind twice in a row only if there is no other way.

`/#test` lets everybody try every kind alone on one device, those that are switched off as well. What was shown there counts as seen for games on this browser. Nothing links there. Everybody guesses, the closer the more points.

## Which kinds

`Sort` in `pick.ts` tells apart what one kind is asked with. Those with "off" are to be tried out first at `/#test`, and one line in `PLAN` switches each of them on.

| Sort | What it is | |
|---|---|---|
| number, photo, town, riddle, year, word, sound, draw, amount, seconds | | on |
| then | a year with a photo | on |
| clues | a year as a riddle: three things that happened in it | on |
| order | four things in order, `order/`. The question begins with "Sort", and what is asked for ("the most") stands at the top end. The cards are pushed, or two of them tapped, then they change places. | on |
| country | a flag, or an outline. The outline is gone after 8 seconds, before the map is there: otherwise the two only have to be compared. | on |
| age | how old somebody is on a photo, once in a game at most | on |
| music | a piece of music, once in a game at most: its year is typed, or there are four answers to what it is called, who wrote it or where everybody knows it from | on |
| speech | a country by somebody who speaks there. A language of several countries is right in each of them (`also`). | on |
| anthem | a country by its anthem, with the colours of its flag as a hint. Only the colours, evenly beside each other, never how the flag is made up. | off |
| who | who is this? Typed (typing mistakes do not matter, a surname is enough: `also`), or four answers | off |
| close | something from very near, and four answers. When everybody has guessed the picture slowly gets wider until all of it is there. | off |
| zoom | the same, but the picture gets wider while everybody is guessing, see below | off |

The host can switch kinds off before the start, all of them are on usually. Some of them are one for the host (`CHOSEN_AS` in `rules.ts`): photo, town and riddle are places, all years are one, who somebody is belongs to their age, music to the sounds, what is heard of a country to the countries, both kinds of close-ups are one, and so are counting and stopping. More than ten do not fit on a small phone. With few kinds they come evenly, and what is seldom otherwise comes more often. A kind with fewer questions than the game is long gives a shorter game.

## Time limit

The host may choose 90, 60 or 30 seconds for every question, usually there is no limit. `State.left` counts down in the rules, from when a question can be answered: after the picture that is visible for some seconds is gone, after a sound was there once. To count seconds in the head they come on top. A phone tells the server what is typed while it is typed (`draft`), so it counts when the time is over, also from a phone that has fallen asleep. Whoever was changing their answer and has nothing new keeps the old one. While all phones are gone the time stands still.

## The sooner the more

`zoom` is the only kind where it counts how quickly somebody answers. That is against the rule that nobody is under time pressure, and on purpose: it is what makes this one fun. So it is as calm as it can be, and it comes once in a game at most.

- The picture stays as near as it is for 5 seconds. So long an answer is worth 100. Then it gets wider for 16 seconds, always at the same pace, and the answer is worth less and less, down to 20. There it stays: whoever needs longer still gets something, and nothing ever ends by itself.
- What an answer would be worth now is above the four answers, on the TV as well. Whoever has answered sees what theirs is worth. It can be changed, then it counts from that moment; whoever looks at it again and stays with it loses nothing.
- The first one who is right gets 10 more, but nobody more than 100.
- `close/zoom.ts` reckons for the server and for all pages. The server counts from when the question was there (`State.sentAt`), so a phone cannot say that it was quicker. The pages only get the wider pictures 3 seconds before they are needed: nobody can find them on their phone.

## The picture on the phone

Whatever there is to look at can be shown on the whole phone (`views/look.tsx`). It lies above the answer, which stays as it is, and is only loaded when somebody opens it. The phone knows a photo or a flag by the same hash as the TV. A sound comes from the TV. Every phone has a button to hear it again, for all of them, and it can only be tapped once the sound is over (`mayHear` in `rules.ts`). What is visible for some seconds only comes with the view for exactly that long; for counting it is the list of what is to be drawn (`drawnFor` in `amounts/scenes.ts`), never the number or the seed.

## Everything on one page

For whoever has no TV in front of them (`views/own.tsx`, #33). It is made of what the TV and what the phone is told, the rules do not know about it.

- The question is there once, its picture right below it. A tap shows the picture on the whole page. What is visible for some seconds has all of the page until it is gone.
- **Numbers** have two rows of five digits instead of the keypad, so that the picture keeps its place. On a computer the keys do the same, and Enter sends.
- A **sound** plays on every such device, and when somebody wants to hear it again it plays on all of them.
- **Drawing** and stopping take the whole page. Lying, only the time and the question stay besides.
- **The solution of numbers** is a line from top to bottom in every size: a row for everybody, with a string to where it belongs, and the answer as a dark bar across. Beside each other, as on the TV, eight names would not be readable on a phone.
- **The solution on the map** has pins without names, in the colours of the rows below it. With more than one person the rows of a phone leave out the points, the best one has a ring.
- **Nothing scrolls.** The page is drawn closer together until everything fits (`useRoom` in `sdk/rounds/client/own.tsx`): without the figures, without the picture (its solution only), with lower rows, and in the end without the sentence about the answer. Letters never get smaller than 20 px, with two exceptions: whose photo it is, as on the TV, and a long name or a sentence that has no room left beside the points, which goes down to 14 px (`useFit`).

`tests/e2e/own-guess.spec.ts` shows every kind with the longest texts there may be, with one person and with eight. `phone-full.spec.ts` does the same for a phone beside the TV, `tv-full.spec.ts` for the TV. `CASE=order,close` runs them with these kinds only.

## Points

0 to 100 for a question, so a longer game counts more. All curves fall quickly at first and never quite end, so that a bad guess is still worth more than a very bad one. The formulas are in `games/guess/points.ts`.

| Kind | Rule | Examples |
|---|---|---|
| number, amount | by ratio: `100 * exp(-abs(ln(guess / answer)) / 0.9)` | 10 % off 90, one and a half times 64, twice or half 46, four times 21 |
| number with a span | `100 * 0.25 ^ (off / span)` | half of the span away 50, all of it 25 |
| year | half of the points for every `7 + 0.17 * age` years | 1985: 10 years off about 60, 1783: 50 years off about 50 |
| place | `100 * exp(-km / 2000)` | 500 km 78, 2000 km 37 |
| town (map of Germany) | `100 * exp(-km / 180)` | 50 km 76, 150 km 43 |
| country | right 100, else `60 * exp(-km / 1500)` between the borders | neighbour 60, 1000 km 31 |
| age | `100 * 0.5 ^ (years off / 10)` | 5 years 71, 10 years 50 |
| sound, close, and whatever else has four answers | right or not | 100 or 0 |
| zoom | right or not, times what it was still worth (`shareAt` in `close/zoom.ts`), and 10 more for the first | 100, down to 20, or 0 |
| who, typed | right or not. Typing mistakes and titles do not matter, a surname is enough, but half of a name is somebody else's (`namePoints` in `words/match.ts`). | 100 or 0 |
| order | by how many of the six pairs are the right way round (`order/rules.ts`) | all 100, two neighbours swapped 75, then 50, 25, 10, 5, the wrong way round 0. Left as it is at first 25, by chance 33. |
| word | right, nearly or not, typing mistakes do not matter (`words/match.ts`) | 100, 70 or 0 |
| draw | how much the drawing covers the shape, wherever and however large it is (`draw/score.ts`) | |
| seconds | `seconds/rules.ts` | |

Whoever is closest gets at least 20, but not for 0 points: a wrong sound or proverb is not close. If several are equally close, all of them do.

# Schätz mal

10, 15 or 20 questions, the host chooses. About 60 % are numbers, places (photo, town and riddle take turns) and years (in words and with a photo take turns), the rest is spread over all other kinds. The first one is a number, a place or a year, and no kind comes twice in a row. `PLAN` in `games/guess/pick.ts` says which kinds come at all (`on`), how often at most, and which are never the first or the last. Questions from files called `more-*.ts` come first, then the others that nobody in the group has seen, then what was the longest ago for all of them ("What a device remembers" in `docs/architecture.md`). That counts only among questions of the same time, see below. Drawing comes in every second game, counting or stopping in every fourth (`SELDOM`). Two places closer than 30 km or the flag and the outline of the same country never come in one game. A new kind needs a line there, one in `kinds.ts` and one in `views/kinds.tsx`.

### An even mix of times

`games/guess/shares.ts`. What belongs to a time knows its `era`, a year: for questions about years it is the answer, words, numbers and ages have the field, and what is timeless has none. In every game they are spread evenly over the periods before 1900, 1900 to 1949, 1950 to 1969, 1970 to 1989, 1990 to 2009 and since 2010 (`PERIODS`). A decade only comes a second time when the others of its period have nothing new. `SHARES=1 npx vitest run games/guess/shares.test.ts --disable-console-intercept` prints how it comes out.

`pick()` can be told which kinds may come. With fewer than four of the usual kinds the shares above give way: all of them come evenly, and drawing, counting and stopping half as often as each of the others. The same kind twice in a row only if there is no other way.

`/#test` lets everybody try every kind alone on one device, those that are switched off as well. What was shown there counts as seen for games on this browser. Nothing links there. Everybody guesses, the closer the more points.

## Which kinds

`Sort` in `pick.ts` tells apart what one kind is asked with. Those with "off" are to be tried out first at `/#test`, and one line in `PLAN` switches each of them on.

| Sort | What it is | |
|---|---|---|
| number, photo, town, riddle, year, age, word, sound, draw, amount, seconds | | on |
| then | a year with a photo | on |
| country | a flag, or an outline. The outline is gone after 8 seconds, before the map is there: otherwise the two only have to be compared. | on |
| clues | a year as a riddle: three things that happened in it | off |
| music | the year of a piece of music | off |
| heard | a country by its anthem, or by somebody who speaks there. A language of several countries is right in each of them (`also`). | off |
| order | four things in order, `order/`. The cards are pushed, or two of them tapped, then they change places. | off |
| close | something from very near, and four answers. Three pictures: whoever wants to see more gets 70 % of the points at most, then 40 %. Everybody decides for themselves, so the picture is on the phone, and the TV shows the nearest one until the end. | off |

The host can switch kinds off before the start, all of them are on usually. There are ten for the host: photo, town and riddle are one, places, and all years are one (`CHOSEN_AS` in `rules.ts`). With few kinds they come evenly, and what is seldom otherwise comes more often. A kind with fewer questions than the game is long gives a shorter game.

## Time limit

The host may choose 90, 60 or 30 seconds for every question, usually there is no limit. `State.left` counts down in the rules, from when a question can be answered: after the picture that is visible for some seconds is gone, after a sound was there once. To count seconds in the head they come on top. A phone tells the server what is typed while it is typed (`draft`), so it counts when the time is over, also from a phone that has fallen asleep. Whoever was changing their answer and has nothing new keeps the old one. While all phones are gone the time stands still.

## The picture on the phone

Whatever there is to look at can be shown on the whole phone (`views/look.tsx`). It lies above the answer, which stays as it is, and is only loaded when somebody opens it. The phone knows a photo or a flag by the same hash as the TV. A sound comes from the TV, the phone of the host has a button to hear it again. What is visible for some seconds only comes with the view for exactly that long; for counting it is the list of what is to be drawn (`drawnFor` in `amounts/scenes.ts`), never the number or the seed.

## Everything on one page

For whoever has no TV in front of them (`views/own.tsx`, #33). It is made of what the TV and what the phone is told, the rules do not know about it.

- The question is there once, its picture right below it. A tap shows the picture on the whole page. What is visible for some seconds has all of the page until it is gone.
- **Numbers** have two rows of five digits instead of the keypad, so that the picture keeps its place. On a computer the keys do the same, and Enter sends.
- A **sound** plays on every such device, and everybody can hear it again for themselves.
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
| sound | right or not | 100 or 0 |
| close | right or not, times what is left after the hints | 100, 70, 40 or 0 |
| order | by how many of the six pairs are the right way round (`order/rules.ts`) | all 100, two neighbours swapped 75, then 50, 25, 10, 5, the wrong way round 0. Left as it is at first 25, by chance 33. |
| word | right, nearly or not, typing mistakes do not matter (`words/match.ts`) | 100, 70 or 0 |
| draw | how much the drawing covers the shape, wherever and however large it is (`draw/score.ts`) | |
| seconds | `seconds/rules.ts` | |

Whoever is closest gets at least 20, but not for 0 points: a wrong sound or proverb is not close. If several are equally close, all of them do.

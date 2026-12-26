# Schätz mal

Ten questions. How many of which kind is the table `PLAN` in `games/guess/pick.ts`: three numbers, three places, three years, and one picture to count, which is never the first or the last. The first one is always a number, and no kind comes three times in a row. A new kind needs a line in that table, one in `kinds.ts` and one in `views/kinds.tsx`. Everybody guesses, the closer the more points.

## Points

0 to 100 for a question, at most 1000 for a game. All curves fall quickly at first and never quite end, so that a bad guess is still worth more than a very bad one. The formulas are in `games/guess/points.ts`.

| Kind | Rule | Examples |
|---|---|---|
| number, amount | by ratio: `100 * exp(-abs(ln(guess / answer)) / 0.9)` | 10 % off 90, one and a half times 64, twice or half 46, four times 21 |
| number with a span | `100 * 0.25 ^ (off / span)` | half of the span away 50, all of it 25 |
| year | half of the points for every `7 + 0.17 * age` years | 1985: 10 years off about 60, 1783: 50 years off about 50 |
| place | `100 * exp(-km / 2000)` | 500 km 78, 2000 km 37 |

Whoever is closest gets at least 20. If several are equally close, all of them do.

# Meisterwerk

3, 5 or 8 rounds, from three players. In every round everybody paints the same thing on the phone, then everybody rates every picture from 1 to 10, and in the end all of them hang on a wall on the TV with names and points. The code is in `games/painter/`.

## Painting
- A picture is a list of strokes: a colour, a brush, and points as whole numbers in a square of 1000 (`picture.ts`, and `frame/strokes.ts` for what every game with a pen needs). The phone draws them on a canvas, the TV as SVG, both along the same path.
- The phone sends every stroke (`frame/client/sheet.ts`) when the finger is lifted, and what is being painted once a second. It sends everything again from the last stroke on that the server has for certain, until the server says it has arrived (`got`). A phone that begins anew asks with `load` for what it has painted. So sleeping, turning and loading the page lose nothing, and the end of a time limit takes what is there.
- At most 20,000 points for a picture. Scribbling without a rest for five minutes stays below 80 % of that, a test does it.
- Only one finger paints. A hand that was there first and only rests gives way to the finger.

## Everything on one page

For whoever has no TV in front of them (`views/own.tsx`, #33). It is made of what the TV and what the phone is told, the rules do not know about it.

- **While painting the paper comes first.** It is as large as on a phone in front of a TV: 260 pixels in the worst case, which is the longest task and a time limit on 360 x 560. From what everybody shares only the time and the task are always there. Who is done is shown where it takes nothing away from the paper: below it on a long phone, beside it lying and on a computer, otherwise only after "Fertig".
- **Rating** has the same ten numbers. On a computer the digits do the same, 0 is the 10. What appears after the tap has its room from the beginning, so that no number moves away from the finger.
- **The wall** hangs as many pictures beside each other as make them the largest. The points are on the frame, the name is below it in the colour of the painter. Without a TV the plate with the name is wider than a small picture, a long name gets smaller letters (`useFit`), and what still has no room ends at the right edge. A tap shows a picture on the whole page. The best one has the frame of gold.
- **Nothing scrolls.** What goes first if there is too little room: the question above the numbers, who is done, the points so far.

`tests/e2e/own-painter.spec.ts` shows every page with the longest task and with eight people, and plays a whole game with a phone and two computers.

## Nobody knows whose it is
No message says it before the wall, only the phone of the painter gets `own`, and only after they have tapped a number. That number does not count. A test exchanges the painters and compares everything that is sent. An empty picture is not shown and gets no points.

## Points
What counts is how a picture does compared with what the same person has given to the others (`points.ts`):

- For everybody who has rated: their number minus the average of what they gave to the other pictures. If the largest of these differences is more than 5, all of theirs are made smaller until it is 5. Whoever gives all pictures the same has no opinion and changes nothing.
- The average `d` of all opinions about a picture becomes `50 * (1 + tanh(d / 3))`: 3 steps better than the others is 88 points, 3 steps worse 12.
- The TV shows the plain average of the others as well, because everybody understands that. The two may disagree now and then.

A simulation of 6000 rounds, everybody paints equally well in the long run, some are kind and some strict. "First / others" are the points per round of the first player and of the others on average, next to it how often the first player has the best picture of a round. The first player rates honestly, or gives everybody a 1 (a 10 for everybody is exactly the same), or gives a 1 only to the best of the others and a 10 to the rest. `TABLE=1 npx vitest run games/painter --disable-console-intercept` prints it.

| Players | Points of 80 % of all pictures | Honest: first / others | best | Always 1: first / others | best | Always 10: first / others | best | Against the best: first / others | best |
|---|---|---|---|---|---|---|---|---|---|
| 3 | 9 to 91 | 50 / 50 | 36 % | 50 / 50 | 41 % | 50 / 50 | 41 % | 50 / 50 | 34 % |
| 4 | 14 to 86 | 49 / 50 | 25 % | 49 / 50 | 28 % | 49 / 50 | 28 % | 49 / 50 | 36 % |
| 5 | 15 to 85 | 50 / 50 | 21 % | 50 / 50 | 22 % | 50 / 50 | 22 % | 50 / 50 | 32 % |
| 6 | 16 to 84 | 49 / 50 | 16 % | 49 / 50 | 17 % | 49 / 50 | 17 % | 49 / 50 | 27 % |
| 7 | 16 to 84 | 50 / 50 | 15 % | 50 / 50 | 16 % | 50 / 50 | 16 % | 50 / 50 | 24 % |
| 8 | 17 to 83 | 50 / 50 | 12 % | 50 / 50 | 13 % | 50 / 50 | 13 % | 50 / 50 | 21 % |

Nobody can change their own points by what they give, only those of the others. Always the same number brings a round a little more often with three players, because then nobody hears which of the other two is better. Tapping a 1 for the best of the others takes points from that one and gives them to the rest: it helps to win a round, and nothing can prevent that without ignoring honest opinions.

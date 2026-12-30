# From memory (`games/recall`)

Everybody has seen the logo of Nike a thousand times. Drawing it is something else. One thing is named, everybody draws it on the phone from memory, then the original comes and lies on top of every drawing. The closer, the more points.

## What there is to draw

| Kind | Examples |
|---|---|
| `logo` | Of companies, clubs and events, as far as there is a sign and not only lettering |
| `road` | Traffic signs |
| `flag` | On paper in the shape of the flag |
| `symbol` | Everything else that always looks the same: Bluetooth, recycling, the clubs on a playing card, the socket, a football pitch from above |

### What makes a good one

1. **Everybody knows it.** The measure is somebody of 75 and somebody of 30 who both say "Of course!" when they hear the name. They need not know how it looks, that is the game. Mastercard is about as hard as it may get, a bank that half of the country never notices is too much. If in doubt, leave it out: 40 that everybody knows are better than 100.
2. **It can be drawn with a finger in a minute.** Few shapes, at most five colours besides white. No faces, animals with fur, coats of arms, shading, small print. Lettering only if it is a sign by itself: one to three letters in a shape of their own (the T, the M, VW), never a word in a typeface.
3. **There is exactly one of it.** The logo that is used today, the traffic sign of the current regulation. If it was changed in the last years, or if two versions are about, leave it out.
4. **It is more than a box or a circle.** Otherwise somebody without any idea gets points. The tool says so.
5. **There is something to get wrong.** Which way does the stripe go? How many are there? Which ring is on the left?

### The words

`text` is what is read out: with a capital letter, no full stop, as somebody would say it ("Das Logo von Audi", "Der Stern von Mercedes", "Das Schild „Einfahrt verboten“", "Die Flagge der Schweiz", "Das Zeichen für Recycling"). At most 48 letters. It must not say how it looks: "Der angebissene Apfel" gives everything away.

`fact` is one sentence for afterwards, something one would tell at breakfast. Only if there is a good one, with a source that says exactly that. None is better than a dull one, and it must not only describe what everybody sees anyway.

English gets its own words in `questions/en/<file>.ts`, `null` for what only Germans know. What only the English version has goes into `questions/en/own-<file>.ts`.

### The picture

`signs/<id>.svg`, drawn as plain shapes with one flat colour each: no text, no gradient, no picture inside, no opacity, at most 12 KB, `width` and `height` of about 600 and a `viewBox` that lies close around it. For a flag exactly its official proportions. White is the paper: what is white in the original stays empty or is filled with white. A thin edge that is only there because of a background is left out.

Copyright: only what Wikimedia Commons calls public domain or CC0 (nearly every plain logo is "too simple" there), traffic signs of German law (public domain by § 5 UrhG), and simple shapes drawn by ourselves after the official measures (`licence: 'own'`, and `page` shows the original). A logo stays a trademark of its owner. We only ask how well somebody remembers it, and we say so where the pictures are credited. No logo that is a work of art by itself, like a drawn animal or a character.

### The tool

```
node tools/signs.mjs roads --sheet /tmp/roads.png
```

looks at everything in `questions/roads.ts`, says what is wrong, writes `originals/roads.json` for the scoring, and draws a sheet of all of them. **Look at that sheet yourself**, every single one, beside the page it comes from. The unit tests check that nothing was forgotten.

## The points

`score.ts`, 0 to 100, on the server. Both pictures are brought to the same place and size, so it makes no difference where and how big somebody draws. The lines are made as thick as those of the original, because nobody can choose that. Then three things are compared: the areas of every colour (a small part), the outlines together with their direction (half of it), and the six worst places of the picture (a third).

- Every sign has its own zero and its own full marks, from the tool: what a mere box or circle gets, and what a good but shaking hand gets.
- Only the outline of something that is filled: about two thirds. The right shape in the wrong colours: about two thirds.
- A mere blob where the original is more than that costs a lot.
- On paper in the shape of a flag white is a colour like the others, its edge is not a line, and a whole sheet in one colour is worth nothing.

The numbers were tuned with twelve real drawings by somebody who said for each whether the points were fair, and with about ninety made ones. First version, second version: an apple with its leaf but without the bite 0, now 38 ("that did look like it"). Three level bars for the three slanted ones of Adidas 54, now 26. The tests in `signs.test.ts` keep the most important of that.

`grid.ts` turns strokes and poured paint into a grid of colours, on the phone and on the server alike, so both agree on where the paint went. A small gap in a line does not let it out.

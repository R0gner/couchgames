# Wer flunkert?

Everybody invents a wrong answer, and then everybody looks for the right one among them. 5, 8 or 12 rounds, with the same time limits as "Schätz mal" if the host wants one, for writing and for choosing each. Best from three people on; alone it is a quiz with prepared answers.

## One round

1. **Writing.** The TV shows a sentence with a gap. Everybody types something wrong that sounds true, at most 40 characters. Whoever types the truth is told so on their own phone only. "Mir fällt nichts ein" gives a prepared answer.
2. **Choosing.** All answers in any order, the truth among them, always at least four and at most nine. Prepared ones fill up and take the place of whoever has written nothing, up to eight in all. The same answer from several people is there once and belongs to all of them. Nobody is offered their own, whether it is invented or given.
3. **Reveal.** First each wrong answer that somebody has believed: who has fallen for it, then whose it is. The one that most have believed comes last. Then all others together, then the truth, then the points and a sentence about it. The wrong ones take at most 24 seconds together, everything about 45 with eight people, and the host may go on as soon as the points are there.

What is typed is cleaned for the TV (`compare.ts`): capital first letter, no full stop, no quotation marks, for the truth and the prepared answers too. Two answers are the same whatever their article, their ending, their umlauts and small typing mistakes. An answer that contains everything telling about the truth is the truth.

Nobody waits for ever: whoever is gone has 45 seconds to come back, the host may go on without somebody who thinks for longer than that. With a time limit whatever is typed by then counts.

No message says which answer is true or whose one is before its turn. `rules.test.ts` looks at all of them.

## Everything on one page

For whoever has no TV in front of them (`views/own.tsx`, #33). It is made of what the TV and what the phone is told, the rules do not know about it.

- The sentence is there once. All answers are on cards, the own one pale and marked "Deins", and it cannot be tapped. The solution appears on the same cards in the same places: who has believed it, whose it was, the truth in green and in the sentence.
- A tap chooses, another tap on another card changes it, as long as somebody is still thinking.
- **Nothing scrolls.** The page measures itself and is drawn closer together until everything fits (`useRoom`): first without the figures, then with smaller distances, but never with letters below 20 px. With eight people on a small phone the solution shows one card after the other, and at the end only those that are about whoever holds the phone. While the others still choose, the button of the host needs room there: only the chosen card stays, with a button to change it.
- On a computer the field has the cursor at once, Enter sends, and the arrows go through the cards.

## Music and the presenter (a trial)

The host may choose music, or music and a presenter who speaks German (#93). Usually it is off, and then nothing of it is fetched, drawn or drawn by lot. It is to be found out whether a whole round gets better by it or just more tiring.

| | Music | Presenter |
|---|---|---|
| Opening | theme | welcome and the rules, each line appears where it is spoken. 19 seconds instead of 14, music alone keeps the 14. |
| Writing | thinking, after the question was read | the question once, if it has words for it |
| Choosing | goes on | one sentence, only in the first round |
| Reveal | none | nothing |
| End | theme once | nothing |

- **The rules say what is heard, by name** (`ShowView` in `rules.ts`), only to the picture for all. `say` is only there for the first five seconds of a page, so whoever comes later hears nothing twice. `views/show.ts` plays it, `frame/client/sound.ts` does volume, loop, fades and the ducking of the music.
- **Nothing waits for it.** When the page changes the voice is gone within half a second. What is missing or late is silent.
- On a page that is TV and phone in one it is only heard by somebody who plays alone: several of them in one room would speak at the same time. All other phones fetch nothing.
- **Aloud a sentence with a gap does not work.** `questions/aloud.ts` has other words for it, by the id of the question, and never says more than the sentence. With the presenter these questions come first among those that nobody has seen. A question without such words is played as always, only with music.
- There are three openings. Devices remember them like questions, so the next game begins with other words.

### The recordings

They come from ElevenLabs and may be part of the game, but not be public, so **they are never committed here**. They are in the private repository `R0gner/couchgames-sounds`, and `publish.yml` puts it into `sounds/`. Git ignores this folder. Without it everything builds and plays, only silent. To hear them on your own machine: `git clone git@github.com:R0gner/couchgames-sounds.git sounds`, then build or start as always.

A recording is called after a hash of the voice and the spoken text (`nameOf` in `show.ts`). So after a change of a text it is silent until it was recorded again: `make.py speak --texts <this repository>` over there takes the texts from `node tools/spoken.ts`, records only what is missing and removes what nobody says any more. Then commit and push there. The next build here has it.

## Points

80 for finding the truth, 40 for everybody who believes the own answer (60 if only two play, there is only one who can), at most 100. Nothing for prepared answers. `balance.test.ts` plays it with the real rules, `BALANCE=1 npx vitest run games/bluff/balance.test.ts` prints this table: average points per round if everybody finds the truth that often and otherwise believes any other answer.

| Players | 30 % | 40 % | 50 % |
|---|---|---|---|
| 2 | 40 | 45 | 50 |
| 3 | 47 | 51 | 54 |
| 4 | 47 | 50 | 54 |
| 5 | 47 | 51 | 54 |
| 6 | 47 | 51 | 54 |
| 7 | 46 | 50 | 54 |
| 8 | 46 | 50 | 54 |

## More questions

Every list that a file in `games/bluff/questions/` exports takes part by itself. One row in `first.ts` is one question: id, sentence with `...` as the gap, truth, other ways to say it, three prepared wrong answers, a sentence for the end, and the page of the German Wikipedia it was read on.

- The truth is so strange that a wrong answer can stand next to it, and it can be explained in one sentence.
- Nothing about its form gives it away: the article is in the sentence, or all four answers have one.
- Other ways to say it are single telling words: "Bus" also catches "den Reifen vom Bus". Whatever else would be true belongs in there too, so that nobody invents a second truth.
- A word that also begins good inventions gets "=" in front of it: "=Wäsche" is only taken for the truth when nothing else is said, "Wäsche aufhängen" is a fine invention.
- The prepared answers must be wrong for sure.
- Read on a page, never from memory. `questions.test.ts` checks the lengths, the gap, and that no prepared answer means the truth.

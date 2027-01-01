# Wer flunkert?

Everybody invents a wrong answer, and then everybody looks for the right one among them. 5, 8 or 12 rounds, with the same time limits to choose from as "Schlaumeier", for writing and for choosing each. Usually it is 60 seconds, the host can also give everybody as long as they need. Best from three people on; alone it is a quiz with prepared answers.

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

## Music and the presenter

There is music, and a presenter who speaks German (#93). Usually both are on, in English only the music. The host can have the music alone or none of it, and then nothing of it is fetched, drawn or drawn by lot.

| | Music | Presenter |
|---|---|---|
| Opening | theme | welcome and the rules, each line appears where it is spoken. 19 seconds instead of 14, music alone keeps the 14. |
| Writing | thinking, after the question was read | the question once, if it has words for it |
| Choosing | goes on | one sentence, only in the first round |
| Reveal | none, only the tones | the right answer and its story, once the truth is there and its chord is over. Nothing before, and nothing about who was right. |
| End | theme once | nothing |

- **The rules say what is heard, by name** (`ShowView` in `rules.ts`), only to the picture for all. `say` is only there for the first five seconds of a page, so whoever comes later hears nothing twice. `views/show.ts` plays it, `frame/client/sound.ts` does volume, loop, fades and the ducking of the music.
- **Nothing waits for it**, apart from the points: the host goes on whenever they like, and then the voice is gone within half a second. Whoever leaves it alone hears the story to its end: a long one keeps the points there for up to three seconds longer. How long it takes the rules guess from its letters (`telling` in `rules.ts`), they know no recordings. What is missing or late is silent.
- **The name of a recording gives something away as well.** What is told with the truth is in no message before it, also not in what is loaded early (`soon`). `rules.test.ts` looks for it in every message.
- On a page that is TV and phone in one it is only heard by somebody who plays alone: several of them in one room would speak at the same time. All other phones fetch nothing.
- **Aloud a sentence with a gap does not work.** `games/bluff/spoken/` has other words for it, by the id of the question: `ask` never says more than the sentence, `tell` says the right answer in a whole sentence and then the story, in at most 150 characters and without anything that is not in the question or its fact. A new list is a file there and a line in its `index.ts`. `views/`, `show.ts` and the questions may use it, the rules get it with the question. With the presenter these questions come first among those that nobody has seen. A question without such words is played as always, only with music.
- **Music for thinking** is a list, `THINKING` in `show.ts`. A piece more is its name there and its file with the recordings, they take turns from round to round and never come twice in a row. Each begins thin and once, and then only its dense second part goes round.
- There are three openings. Devices remember them like questions, so the next game begins with other words.

### The recordings

They come from ElevenLabs and may be part of the game, but not be public, so **they are never committed here**. They are in the private repository `couchgames-gg/couchgames-sounds`, and `publish.yml` puts it into `sounds/`. Git ignores this folder. Without it everything builds and plays, only silent. To hear them on your own machine: `git clone git@github.com:couchgames-gg/couchgames-sounds.git sounds`, then build or start as always.

A recording is called after a hash of the voice and the spoken text (`nameOf` in `show.ts`). So after a change of a text it is silent until it was recorded again: `make.py speak --texts <this repository>` over there takes the texts from `node tools/spoken.ts`, and records only what is missing. With `--tidy` it removes what nobody says or plays any more: only from `main`, as a branch does not know the words of the others. Then commit and push there. The next build here has it.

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

Every list that a file in `games/bluff/questions/` exports takes part by itself. One row in `first.ts` is one question: id, sentence with `...` as the gap, truth, other ways to say it, three prepared wrong answers, a sentence for the end, and where it was read: the title of a page of the German Wikipedia, or a whole URL for any other page (`source.ts`).

- The truth is so strange that a wrong answer can stand next to it, and it can be explained in one sentence.
- **The gap says at once what belongs into it**: a thing, a person, a reason or a deed, in one to five words. The rest of the sentence holds it, best with something behind the gap that closes the sentence.
  - Good: "Prinzessin Alexandra von Bayern war fest überzeugt, sie habe ... verschluckt." (a thing one can swallow) and "Ein britischer Major trug 1944 im Kampf immer einen Regenschirm, denn er ..." (a reason).
  - Bad, an open end: "Ein Chemiker rettete 1940 zwei goldene Nobelpreise vor den deutschen Soldaten. Er ..." and "1937 stand Torwart Sam Bartram im dichten Nebel und wartete auf den Ball. Da kam ...". Half a sentence is missing, and nobody knows how it is meant to go on.
- **The sentence is strange before anybody knows the truth**, and invites nonsense. Bad: "Ein Physiker schrieb 1975 einen Fachartikel. Als zweiten Autor nannte er ..." and "2021 kam heraus: Ein belgischer Bauer hatte einfach ... verschoben." Then the gap belongs somewhere else in the story: try at least three quite different sentences.
- Not so narrow that everybody writes the same kind of word, some animal for example. The test: ten answers that people would type at once. If the truth or something close is among them, or eight are of the same kind, the question is out.
- The sentence for the end tells something new. It does not repeat what is on the screen.
- The id does not say what the truth is, so that questions can be talked about without giving them away.
- Nothing about the form of the truth gives it away: the article is in the sentence, or all four answers have one.
- Other ways to say it are single telling words: "Bus" also catches "den Reifen vom Bus". Whatever else would be true belongs in there too, so that nobody invents a second truth.
- A word that also begins good inventions gets "=" in front of it: "=Wäsche" is only taken for the truth when nothing else is said, "Wäsche aufhängen" is a fine invention.
- The prepared answers must be wrong for sure.
- Read on a page, never from memory. `questions.test.ts` checks the lengths, the gap, and that no prepared answer means the truth.

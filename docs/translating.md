# Translating questions

How the questions of all games get another language. English first (#28), others work the same way.

The German files in `games/<game>/questions/` own everything without a language: id, answer, coordinates, picture, source. A translation only has words, in a file of the same name:

```
games/guess/questions/numbers.ts            German, not touched
games/guess/questions/en/numbers.ts         the words for it, by id
games/guess/questions/en/own-proverbs.ts    whole questions that only exist in English
```

```ts
export const words: WordsById<WordsOf['number']> = {
  'steps-eiffel': ['How many steps does the staircase in the Eiffel Tower have, from bottom to top?', 'steps',
    'In 1983 two men rode motorcycles up the stairs and back down again.'],
  'price-ludo-1914': null,
};
```

- **One file, one translator.** Files are found by themselves, there is no list to change. Take over the order of the German file, so that both can be read next to each other.
- The key is the whole id. Many German files put it together at their end: `sylt` in `more-towns.ts` is `town-sylt`. The tests name every wrong one.
- What belongs into an entry is in `WordsOf` in `games/guess/types.ts`, in `BluffWords` in `games/bluff/types.ts`, for "Meisterwerk" it is one text, and for "Aus dem Kopf" it is `SignWords` in `games/recall/types.ts`.
- `null` means: on purpose not in English. No entry means: not done yet. `export const words = null` is a whole file that is not in English.
- **A game asks in German until nothing is missing**, then it changes to English by itself. So every commit can be published, half a file as well. A file that has been started keeps its game in German.

## Tone

- For somebody who is 75 and has never played. Short words, one thought per sentence, as somebody would say it at the table. Not word for word: what sounds natural counts.
- American spelling and words: color, neighbor, streetcar, soccer. "What year ...?" and "How many ...?" as in the examples.
- Quotation marks “like this”, the apostrophe ’, the gap and the rest as three dots `...`.
- Friendly, and a small joke stays a small joke. If it only works in German, say something else that is already in the German sentence. Never invent a fact for it.

## What never changes

- **The answer.** Everything is metric: kilometers, meters, kilograms, liters, degrees Celsius. Nothing is converted, not even in the fact. Money stays what it was: "D-Mark" is "German marks", "Pfennig" is "pfennigs".
- Numbers: 160.000 is 160,000 and 3,5 is 3.5. The answer may not be in the question.
- **Facts are translated, not researched again.** The source stays the German one. If a fact looks wrong, say so in the issue and do not change it on your own.
- Names as they are usual in English: Munich, Cologne, Lake Constance, Pope Francis. Countries get theirs from the map, so a flag or an outline only needs its fact.
- Sounds: the four answers in the same order as in German.

## What gets `null`

- Proverbs, slogans, songs, titles and words. The three files of them are `null` already.
- What only somebody who has lived in Germany can guess: its television, postcodes, laws, shops, and football results of the Bundesliga.
- Riddles about a German play on words, and small towns that nobody abroad has heard of. Large cities, famous islands and castles stay.
- Not `null`: whatever anybody can guess sensibly, even if it is about Germany. The steps of Cologne Cathedral are fine.

If in doubt: would a friendly couple from Ohio and one from Leeds have an idea? Then it stays.

## Questions that only English has

Files called `own-<what>.ts` export lists of whole questions, in the form of the German ones. About as many proverbs, songs and slogans as in German would be good.

- **They need a source like the German ones**: a page that somebody has opened and on which both the answer and the fact are to be read. A joke needs none.
- Ids have `en-` in them (`word-en-mice`) and are used only once over all languages. They stay for ever, also when the text gets better.
- Only what has one ending that nearly everybody knows, in America and in Britain. Other endings that are just as right go into `also`.
- No lyrics beyond a few words of a title or a chorus.

## "Wer flunkert?"

- The sentence has one gap, best at its end. The article is either in the sentence or in all four answers, otherwise the truth is recognised by it. Watch "a" and "an" before the gap.
- `also` is not translated but written anew: which other English words mean the truth?
- The lies have to sound just as true in English, and none may mean the truth or another lie.

## Checking

```
npx tsc --noEmit
npx vitest run games/languages.test.ts games/guess/questions/limits.test.ts     your game, about 20 seconds
MISSING=1 npx vitest run games/languages.test.ts --disable-console-intercept    what is still missing
```

The tests know the longest texts (question 90 characters, riddle 140, proverb 50, fact 140; "Wer flunkert?" 100, 40 for an answer and 110 for the fact; "Meisterwerk" 42; "Aus dem Kopf" 48, and 150 for the fact), ids that do not exist or are used twice, numbers in a question that are different from the German ones, and years in a fact that are. They do not know whether it sounds good: read it aloud once.

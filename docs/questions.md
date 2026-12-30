# A cookbook for questions

For whoever writes new questions for "Schätz mal", people and agents. What a question looks like in the code is in `games/guess/types.ts`, how it gets its English words in `docs/translating.md`, what the game makes of it in `docs/guess.md`.

## What makes a good one

Read it aloud and ask all five. One "no" and it goes.

1. **Has everybody a feeling for it?** Somebody who is 75 and somebody who is 20 can both make a sensible guess, without having learned it at school. "How heavy is an elephant's heart?" yes, "How many members has the parliament of Malta?" no.
2. **Does the answer surprise?** The best moment is when it appears and somebody says "No! Really?". If everybody guesses right, or nobody cares, it is a bad one.
3. **Is there something to talk about?** The fact is one more thing worth telling at the next dinner. Not a repetition of the answer.
4. **Can one be nearly right?** Points come from how close somebody is. Where it is only right or wrong, the wrong answers have to be so good that a table argues about them.
5. **Is it different from the last ten?** Not twice the same pattern with another name in it. Change the subject, the size, the time, the tone.

**A riddle beats a plain question.** "Crates of tea fly into the harbor, and in the end there is a new country. Where was that?" is better than "Where was the Boston Tea Party?". First one has to find out what it is about, then where it is.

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

## The kinds

| Kind | What it needs |
|---|---|
| `order`: four things in order | All of them known to everybody, neighbours at least a quarter apart, and one that is not where one would expect it. Every question another comparison: weight, speed, height, length, price, age an animal reaches, temperature, loudness, how many there are, how often something is looked up. At most every fifth one is about time. |
| `close`: seen from very near | Something from everyday life. The nearest picture is a puzzle but not hopeless, the second helps, the third shows all of it. The other three answers could look the same from so near. |
| `clues`: a year from three things | One from politics or history, one from everyday life, one from music, film or sport. Each alone is hard, together they are enough. All three in the same calendar year, for sure. |
| `music`: the year of a piece | Known to nearly everybody in the first five seconds. The year it was first played, and only if that is certain. |
| `anthem`, `speech`: where is that? | An anthem that says something about its country by its sound, a language that one has heard on holiday. Never the name of the country in the recording. |
| `sound`: what is that? | Four answers that really sound alike. Not a dog between three machines. Better one where the table is split than one where all are right. |

## Before it is done

- Somebody else checks it who has not written it: opens every source, looks at every picture, reads it aloud. What fails is thrown away and not repaired for long.
- `npx vitest run games/guess/questions games/languages.test.ts` knows the lengths, the licences, the files and what is there twice.
- `/#test` shows it as people will see it.

# Couchgames: rules for agents

Read `docs/architecture.md` first.

- **Everything on GitHub is in English, whatever language people write to their agents in:** code, comments, docs, tests, commit messages, issues, pull requests. This goes for every agent and every repository with a game for this lobby. Other languages are only in the files for them, `texts/<language>.ts`, and in the questions in `games/*/questions/`.
- **Every game has English and German from its first version.** The device chooses, English if the game has neither. No visible text outside of the language files. The lobby and the four games here speak both, questions included: `docs/translating.md`. A new German question needs its English words in the same commit, otherwise the whole game asks in German again. How it works: "Languages" in `docs/architecture.md`.
- The lobby, the SDK and games from other repositories: `docs/platform.md`. What every game keeps to: `docs/game-standard.md`, which button does what: `docs/controls.md`. A change of the contract is a change of `sdk/contract.ts` and of `docs/platform.md` in the same commit, and optional: whatever an older game would no longer understand needs a new number.
- **The perfect player has never played anything and is 75 years old.** One thing at a time on the phone, nothing to scroll inside games — lists that do not fit scroll, on every screen, nobody ever turns pages — nothing to discover, no gestures that have to be known, no time pressure. The only exception to time pressure is a time limit, which the host can always switch off before the start. Whoever writes or guesses usually has 60 seconds ("Wer flunkert?", "Schlaumeier"), whoever paints has none. When it is over whatever is typed counts, sent or not. Text at least 20 px, whatever can be tapped at least 64 px high. Only a long name may go down to 14 px, once it has all the room there is (`useFit`). Every state says what to do now, or whom everybody is waiting for. A wrong tap never costs anything.
- Everything can be done with the phones alone. The TV may be a Chromecast later, without mouse and keys.
- Phones may be old: the build is for Safari 14 and Chrome 87. No sideways scrolling, no scrollbars, it fits on 360 x 560 and in both directions of the phone. The TV picture fits 1280 x 720 to 3840 x 2160 and is readable from 4 metres away: at least 2.5 % of its height for any text that matters. Games from other repositories decide that for themselves (`docs/surfaces.md`).
- A phone that sleeps, reloads or loses its connection is back in the same seat by itself. The game never waits forever for one that is gone.
- The server decides. It sends every phone and the TV only what they may know: no answer is in any message before it is revealed, a test checks that for every game.
- `frame/` never imports from `games/`, apart from the two lists in `games/index.ts` and `games/views.ts`. Games import only from `frame/`, never from each other.
- The rules of a game are free of the DOM, the clock and `Math.random()`: time and chance come in through the context. The state is plain JSON and goes on after a restart of the server: everything a running game needs is in it, a question not only by its id. `games/restart.test.ts` interrupts every game everywhere.
- **Points are the same everywhere:** 0 to 100 for one question or round, and somebody who plays averagely gets about half of that. A longer game counts more. So the points of different games can be added up over an evening.
- No emojis and no symbol characters as pictures, only own SVG icons.
- No `else if` chains: tables, `switch` or early returns.
- Photos only with a free licence (public domain, CC0, CC BY, CC BY-SA), with author, licence and origin next to the question. Facts need a source.
- No requests to other servers from the pages: no fonts, maps, scripts or pictures from elsewhere. The Content Security Policy forbids it.
- **Work on a short branch from the newest `origin/main`**, one for each topic, in a worktree of its own if somebody else works in the same checkout. It gets to `main` with a pull request. There is no long branch for the platform any more.
- Before every commit: types and unit tests. Browser tests run on GitHub, on this machine only the one that is being worked on, with one worker.
- A push to `main` is published by itself, once its tests are green and nobody is playing.

# Architecture

One repository, one build, one server for all games. A game is a folder. Splitting the frame off into a package of its own is worth it once a game outside of this repository needs it (Rotbox may be the first).

This is how it is today. It is being changed into a lobby and games that only know a contract: `docs/platform.md`, steps in #26.

```
frame/            what all games share, knows none of them
  game.ts         what a game has to be
  protocol.ts     messages between browser and server
  server/         sessions, connections, the clock
  client/         connection, start page, joining, waiting, points, shared parts like the keypad
games/
  index.ts        list for the server: rules only
  views.ts        list for the browser: loads the views of a game when it is played
  guess/          "Schätz mal"
    rules.ts      state, moves, points. No DOM.
    screen.tsx    the TV
    phone.tsx     the phone
    questions/    content with sources and pictures
    texts/        de.ts, en.ts, and index.ts with the one that is spoken
```

TypeScript, Vite, Preact for the views (a game may draw with whatever it likes instead: Pixi, Three.js), `ws` on the server, Vitest, Playwright.

## Session

- A session has a code of four letters, seats for up to 8 people and any number of screens. It lives as long as somebody is connected, and for a while after that.
- `/` is the start page: on a big screen it leads to a new session with a QR code, on a phone to joining. `/#ABCD` joins with the phone, that is what the QR code says. `/#tv-ABCD` shows the session on another screen.
- Everybody has a secret token in their browser, with which they get their seat back.
- The first person is the host: chooses the game, starts, may go on without waiting. If they are gone for a while, the next one is.
- The session adds up the points of the evening over all games.
- `/healthz` says in `playing` how many sessions are in use. The home server only starts a new version while it is 0.

## Languages

- **A device speaks its own language:** that of the browser, English if there are no texts in it. One tap changes it, and the device remembers it (`frame/client/language.tsx`).
- **What several people read together is in the language of the group:** the TV and the questions. The first person who joins brings it, the host or a TV changes it, and never during a game.
- **Texts** are in `texts/<language>.ts`, always imported from `texts/index.ts`. That one changes with the language, so read a text while drawing and never keep it in a constant of a module. The type of `en.ts` is that of `de.ts`, a text that is missing does not compile.
- **On the server** there are groups with different languages at the same time: rules take `ctx.language` and `textsIn[language]`.
- **Questions** are in `questions/`, their translations in `questions/<language>/` (`frame/content.ts`, `docs/translating.md`). `Game.asksIn()` says what a game really asks in: German until nothing is missing. As long as that is not the language of the group, the lobby says so.

## Over a restart

The server writes its sessions down when it stops and every five seconds while something changes, and goes on with them when it starts (`frame/server/keep.ts`, `Session.save()` and `Session.restore()`). `SESSIONS` names the folder for it. Without one it works as well, but a restart ends every session. First names and the secret tokens of the seats are in that file: only the server may see the folder, nothing of it belongs into a log, `/healthz` or a backup.

- **Seats:** phones and the TV come back by themselves with the token or the code they have. A page of an older version first waits until the new pages are online, loads itself again and is then in its seat.
- **Clocks:** the time of a session stands still while the server is gone, and after that until everybody is back who was there, 20 seconds at most. So rules may keep points in time in their state, but only those from `ctx.now`.
- **Rules:** a running game only goes on if its rules are the same. The build works out a fingerprint for every game (`tools/rules.ts`) from `rules.ts` and every file it imports, so there is no number to raise. Questions do not count, a state carries its own: that is why everything a game needs of a question has to be in the state, and why the types of questions are in a file outside of `questions/`. If the rules are different, the group is back at the choice of games with its seats and points, and is told so.
- **Too old:** what no session would live through anyway is dropped, and whatever cannot be read is as well. Nothing in the file keeps the server from starting.

## Publishing

`publish.yml` runs for every push to `main`. If the same commit is green on a branch already it builds at once, otherwise the tests run first. Only then there is a build that the home server can fetch. After a test that failed by chance: "Re-run failed jobs".

## Before the start

A game says in `choices` in `games/views.ts` what the host decides. The frame shows one screen with a large "Los geht's" on the phone of the host (`frame/client/ready.tsx`), from which each of them can be changed, and sends one object with an entry for every `key` as `option` to `start()`. A choice with `several` is a list of things that can be switched on and off, at least one stays on. The phone remembers all of it for the next game. "Again" uses the same. Games with a time limit show it with `TimeLeft` from `frame/client/time.tsx`, on the TV and on the phone; the seconds come from their rules.

## A game

See `frame/game.ts`. The server holds the state and calls the rules, and after every change sends every TV and every phone its own view of it. A view is all that is needed to draw it, so somebody who comes back needs nothing else. This is for games in which a tenth of a second does not matter. Quick games (like Rotbox) will get another kind of connection later, but the same session.

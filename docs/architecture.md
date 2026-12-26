# Architecture

One repository, one build, one server for all games. A game is a folder. Splitting the frame off into a package of its own is worth it once a game outside of this repository needs it (Rotbox may be the first).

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
    texts/de.ts
```

TypeScript, Vite, Preact for the views (a game may draw with whatever it likes instead: Pixi, Three.js), `ws` on the server, Vitest, Playwright.

## Session

- A session has a code of four letters, seats for up to 8 people and any number of screens. It lives as long as somebody is connected, and for a while after that.
- `/` is the start page: on a big screen it leads to a new session with a QR code, on a phone to joining. `/#ABCD` joins with the phone, that is what the QR code says. `/#tv-ABCD` shows the session on another screen.
- Everybody has a secret token in their browser, with which they get their seat back.
- Joining asks once on every phone for the year of birth, it can be left out. The server gives it to the rules as `born` in `Context` for choosing content. It is in no message to anybody and in no log, `games/private.test.ts` checks that for every game.
- The first person is the host: chooses the game, starts, may go on without waiting. If they are gone for a while, the next one is.
- The session adds up the points of the evening over all games.
- `/healthz` says in `playing` how many sessions are in use. The home server only starts a new version while it is 0.

## Before the start

A game says in `choices` in `games/views.ts` what the host decides. The frame shows one screen with a large "Los geht's" on the phone of the host (`frame/client/ready.tsx`), from which each of them can be changed, and sends one object with an entry for every `key` as `option` to `start()`. A choice with `several` is a list of things that can be switched on and off, at least one stays on. The phone remembers all of it for the next game. "Again" uses the same. Games with a time limit show it with `TimeLeft` from `frame/client/time.tsx`, on the TV and on the phone; the seconds come from their rules.

## A game

See `frame/game.ts`. The server holds the state and calls the rules, and after every change sends every TV and every phone its own view of it. A view is all that is needed to draw it, so somebody who comes back needs nothing else. This is for games in which a tenth of a second does not matter. Quick games (like Rotbox) will get another kind of connection later, but the same session.

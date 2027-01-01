# Architecture

One repository, one build, one server for all games. A game is a folder. Splitting the frame off into a package of its own is worth it once a game outside of this repository needs it (Rotbox may be the first).

This is how it is today. It is being changed into a lobby and games that only know a contract: `docs/platform.md`, steps in #26.

```
frame/            what all games share, knows none of them
  game.ts         what a game has to be
  protocol.ts     messages between browser and server
  server/         the server of the lobby: sessions, codes, connections
  client/         connection, start page, joining, waiting, points, shared parts like the keypad
    sheet.ts      the paper under a finger: every stroke is sent until it has arrived
  strokes.ts      what a stroke is, how much of it may come, how a drawing goes on after a piece got lost
server/           index.ts is the one file for two processes. site.ts: starts the lobby and the engine side by side, writes both down
accounts/         the other process: whoever signs in is the same person on every device, and what they have played is kept (docs/accounts.md)
sdk/              the contract for games from anywhere (docs/platform.md)
  rounds/         the engine for games in rounds, see below
lobby/            the lobby as a library of games
  list.ts         every game in it, with its description
  company.ts      who is there, with what, and where: the same for the server and the pages
  fits.ts         which game fits them, who plays with what, and what is missing. Pure functions.
  client/         what the session knows in the words of the library, the TV and the phones
    library/      only draws: a State goes in, a Want comes out. trial/ and library.html show it with pretended groups.
games/
  index.ts        list for the server: rules only
  views.ts        list for the browser: loads the views of a game when it is played
  guess/          "Schlaumeier"
    rules.ts      state, moves, points. No DOM.
    screen.tsx    the TV
    phone.tsx     the phone
    questions/    content with sources and pictures
    texts/        de.ts, en.ts, and index.ts with the one that is spoken
```

TypeScript, Vite, Preact for the views (a game may draw with whatever it likes instead: Pixi, Three.js), `ws` on the server, Vitest, Playwright.

## Session

- A session has a code of four letters, seats for up to 8 people and any number of screens. It lives as long as somebody is connected, and for a while after that.
- `/` is the start page: a new session, or into one with its code. On a big screen the first is in front, on a phone the second. `/#ABCD` joins with the phone, that is what the QR code says. `/#tv-ABCD` shows the session on another screen.
- Everybody with a phone has a secret token in their browser, with which they get their seat back. A screen has a secret of its own for its page (`frame/server/screens.ts`), so whoever sits there with a controller or at the keyboard is still there after a reload.
- **Which controller is whose:** a browser only numbers them, and after a reload the numbers may be other ones. So every loading of a page says that it is a new one (`page`), and nobody has a controller until it is known whose is whose (`mix()`, `recognise()` in `frame/server/session.ts`): somebody with the only one of its kind is recognised by its `id`, whoever is alone gets the one they press, and all others are asked one after the other (`frame/client/sorting.tsx`) while the game is paused. "Sort the controllers" in the menu of the lobby over a game asks everybody. A line that was lost, or a restart of the server, changes nothing: the page is the same.
- **A controller that is gone has no number any more** (`lose()`): the browser gives it to whichever comes back first. If only one of its kind is gone, it is recognised. If several are, they are asked as soon as one of them is back, and not before (`settle()`).
- **Firefox numbers controllers in every window by who presses first there**, so number 0 of the lobby can be number 2 in the frame of a game. There no game gets a number: the page of the lobby reads the controllers and the game hears them by person, like phones (`frame/client/relay.ts`). `padId` in the seat says that it is a real one all the same, and a message without buttons that it is unplugged. `tests/e2e/firefox.spec.ts` plays it in a real Firefox. Chrome and Edge have one list for all windows.
- The first person is the host: chooses the game, starts, may go on without waiting. If they are gone for a while, the next one is.
- What people point at (the open game, the last one, wishes, whoever was asked to choose) is the `Shelf` of a session and goes on after a restart. What the lobby does with it: "The lobby" in `docs/platform.md`.
- `/healthz` says in `playing` how many sessions are in use. The home server only starts a new version while it is 0. A session counts for 20 minutes after somebody has really done something. What is pressed in the frame of a game does not reach the lobby, so the page around it says `acted`, once a minute at most (`frame/client/acting.ts`): it sees controllers itself, phones on the direct way as well, and for keys, the mouse and fingers it asks the browser (`navigator.userActivation`, which a page has for everything in its frames too). No game has to do anything for that.

## Languages

- **A device speaks its own language:** that of the browser, English if there are no texts in it. One tap changes it, and the device remembers it (`frame/client/language.tsx`).
- **What several people read together is in the language of the group:** the TV and the questions. The first person who joins brings it, the host or a TV changes it, and never during a game.
- **Texts** are in `texts/<language>.ts`, always imported from `texts/index.ts`. That one changes with the language, so read a text while drawing and never keep it in a constant of a module. The type of `en.ts` is that of `de.ts`, a text that is missing does not compile.
- **On the server** there are groups with different languages at the same time: rules take `ctx.language` and `textsIn[language]`.
- **Questions** are in `questions/`, their translations in `questions/<language>/` (`frame/content.ts`, `docs/translating.md`). `Game.asksIn()` says what a game really asks in: German until nothing is missing. As long as that is not the language of the group, the lobby says so.

## Over a restart

The server writes its sessions down when it stops and every five seconds while something changes, and goes on with them when it starts (`server/keep.ts`, `save()` and `restore()` of a session). `SESSIONS` names the folder for it. Without one it works as well, but a restart ends every session. First names and the secret tokens of the seats are in that file: only the server may see the folder, nothing of it belongs into a log, `/healthz` or a backup.

- **Seats:** phones and the TV come back by themselves with the token or the code they have. A page of an older version waits until the new pages are online, loads itself again and is then in its seat.
- **Not in the middle of a game:** a page that is older than the server goes on as long as both have the same `SPEAKS` (`frame/protocol.ts`), and loads itself again once the group is back in the lobby. Only what an older page would not understand raises that number, a new field or message that may be missing does not. If the numbers are different the game in the frame still runs: the page says that there is a new version, and loads it with a click, when the match is over or when they leave. The page of a game in rounds is the exception. It belongs to its questions and its server and cannot go on without them, so it loads itself again at once, and its state is on the server.
- **Clocks:** the time of a session stands still while the server is gone, and after that until everybody is back who was there, 20 seconds at most. So rules may keep points in time in their state, but only those from `ctx.now`.
- **Rules:** a running game only goes on if its rules are the same. The build works out a fingerprint for every game (`tools/rules.ts`) from `rules.ts` and every file it imports, so there is no number to raise. Questions do not count, a state carries its own: that is why everything a game needs of a question has to be in the state, and why the types of questions are in a file outside of `questions/`. If the rules are different, the group is back at the choice of games with its seats and points, and is told so.
- **Too old:** what no session would live through anyway is dropped, and whatever cannot be read is as well. Nothing in the file keeps the server from starting.

## The engine for games in rounds

`sdk/rounds/`. With it our four games are pages of their own that only know the contract: `/games/guess/`, `/games/bluff/`, `/games/painter/` and `/games/recall/`, each with a `couchgame.json`. The lobby shows them in a frame. The old way, inside of `frame/`, is still there until a whole evening was played with the new one (step 6 in #26): `ways` in `games/index.ts` says for each game which one counts, and `/?old` on the TV takes the old way for one evening. Both ways use the same rules, the same views and the same `Play` (`play.ts`, `clock.ts`), so a change of a game is a change in both.

- **Server** at `/ws?rounds`, in the same process as the lobby and without knowing it. A `Room` is one visit: it is opened by the first page that brings its id. The pages bring the list of people, the highest `revision` is right. A newer list counts from a device of somebody who was here before and is in the list before it; only when nobody like that is there, any device's counts. An id belongs to the first key that came with it for as long as the room lives. A room where nobody has played goes a minute after the last device.
- **What a device remembers:** as soon as a question is there, every phone and every screen is told so and adds it to a list in its browser (`frame/client/known.ts`): the hash of the id, because an id often says the answer, and the day. Nothing in it gets too old, but a browser may throw it away: whoever is signed in has it on the server as well ("Accounts"). Every device brings its list into a room, in pieces, because no message may have more than 64 KB. A game gets all of them as one, the last day counts: first comes what nobody there has seen, then what was the longest ago for everybody. So it does not matter which TV they sit at, or whether that one forgets everything when it is switched off. A device that was away gets what it has missed, somebody new only what came after them. What is worth remembering is `known` in `games/index.ts`, not what chance makes up.
- **Everything on one page** (`own`, #33): such a device gets the view of the screen and that of its person in the same message. A game has a third view for it, `Own` in `games/views.ts`, with the one of the screen as `picture`. Who gets it is decided in `mix()` in `lobby/fits.ts`, for the lobby and for a running game. All four games have one.
- **In a room:** the menu with the choices of the host, any number of matches, the standing over all of them, and a `result` for every match that was played to its end. If too few are left it goes back to the menu.
- **A device can show the picture for all, the views of people who sit at it, or both.** Several devices can show the picture.
- **The way out** is in the menu, after a match, and in a strip on the phone while they play. A phone of 360 x 560 has no room for the strip.
- Rooms are written into `rooms.json` next to the sessions and go on in the same way after a restart. Visits and keys are as secret as the tokens of seats.
- `tests/e2e/lobby.html` is a pretended lobby, `tests/e2e/rounds.spec.ts` plays with it. `lobby.spec.ts` and `frames.spec.ts` play with the real one, `library.spec.ts` looks at the library with pretended groups. All other browser tests are about the views: they come in through the real lobby with `enter()` from `helpers.ts` and look at the game through `inside()`. Whether anything is cut off, covered or too small is asked with `looksRight()` for every screen (docs/surfaces.md), and `tv-full.spec.ts` shows the TV with eight people at its fullest. No browser test uses the old way any more (`Tv` and `Lobby` in `frame/client/tv.tsx`, `Phone` in `frame/client/phone.tsx`), so step 6 only has to delete it.

## Accounts

Whoever likes can sign in with Google. Then their name, their figure and what the games remember for them are kept on the server, for the next phone and for browsers that forget. So far the games only remember which questions somebody has had. An account belongs to Couchgames, so its page says nothing about a single game. Everything can be played without it. It is a process of its own (`ACCOUNTS`) behind `/account/`, without a network: signing in is a redirect of the whole page to Google and back to `signin.html`. Only the page of the lobby talks to it, the server of the lobby and the games never learn who is signed in. Without the id of Google nothing of it is shown. What is kept, the environment and what has to be outside: `docs/accounts.md`.

## A game in a frame

- **On the server** (`frame/server/visit.ts`) a session has a `Visit`: the game, who is in it, a key for each of them, and the `revision` that goes up with every change of the group. All of it survives a restart, with a jump of the revision, because the devices may have been told more than was written down.
- **In the page** `frame/client/visit.tsx` shows the frame and what the lobby lays over it, `gameframe.ts` talks to it, `back.ts` keeps the back gesture on the page and is the only one that writes its address, `full.ts` brings full screen back, `warm.ts` fetches the small files of the games while people are still in the lobby.
- **Screens:** `/#tv-ABCD` is the picture for all, `/#far-ABCD` the one that somebody far away has for themselves.
- **Games from other addresses** are in `lobby/others/` (docs/platform.md). `pageOf()` in `lobby/list.ts` says where the page of a game is. `warm.ts` leaves them out, the lobby may not fetch from them. The frame gets the focus before the game is ready, because a page from another address may only move the focus once it has it. `tests/e2e/others.spec.ts` plays the template of the SDK like this.
- **The code over a game** is `latecode.tsx`: small and half transparent, a click, the key H (`isCodeKey()` in `sdk/frame.ts`, a game passes it on as `code`) or the menu of the lobby hides it, and the device remembers that for all games. In that menu it stands large, with the address and the picture to scan.
- **Phones as controllers** (docs/platform.md): the page is `lobby/client/controller/` (`layout.ts` where everything is, `fingers.ts` what the fingers do, both without a DOM). `frame/client/padsend.ts` sends it, `padtake.ts` takes it at the screen, `direct.ts` is the direct way between them, `frame/remote.ts` what a packet looks like. `Session.relay()` hands packets on without telling anybody else, and `server/site.ts` counts them apart from everything else a device says. For a question of the lobby on the TV such a phone counts like a real controller (`setRemote()`).
- **Points** of the evening are gone from the lobby. It only remembers who has won what (`won`), nobody is shown that yet.
- A new version loads the page of the lobby again, and the game with it. That the lobby waits until the group is back is part of step 6.

## Publishing

`publish.yml` runs for every push to `main`: the tests run first, and only once they are green there is a build that the home server can fetch. After a test that failed by chance: "Re-run failed jobs". The build also fetches the speech and music that may not be public (`docs/bluff.md`); if that fails it goes on without them.

## Before the start

A game says in `choices` in `games/views.ts` what the host decides. The frame shows one screen with a large "Los geht's" on the phone of the host (`frame/client/ready.tsx`), from which each of them can be changed, and sends one object with an entry for every `key` as `option` to `start()`. A choice with `several` is a list of things that can be switched on and off, at least one stays on (`frame/client/several.tsx`). With `parts` one of them is a group: one tap switches all of it, folded out each part can be switched alone, and the game gets the parts. Each can have a picture, and `before` says what it was called earlier, so that what somebody has switched off stays off. The phone remembers for the next game what somebody has changed, and only that (`frame/client/chosen.ts`): whatever was never changed follows the usual choice, also when that becomes another one later. For it the phone keeps next to a value what was usual then; `formerly` says it for phones from before that. For a list it keeps what there was to choose from: something new is on, unless only a few were. "Again" uses the same. Games with a time limit show it with `TimeLeft` from `frame/client/time.tsx`, on the TV and on the phone; the seconds come from their rules.

## A game

See `frame/game.ts`. The server holds the state and calls the rules, and after every change sends every TV and every phone its own view of it. A view is all that is needed to draw it, so somebody who comes back needs nothing else. This is for games in which a tenth of a second does not matter. Quick games (like Rotbox) will get another kind of connection later, but the same session.

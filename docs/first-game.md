# Your first game

A game for the lobby is a page of its own: in a repository of its own, at an address of its own, made with whatever you like. The lobby shows it in a frame and hands over the group: who is there, what they are called, who sits where and with which input. Everything from the first picture to the last one is yours.

What is said here in short stands in full in [platform.md](platform.md) (the contract) and [game-standard.md](game-standard.md) (what every game keeps to).

## 1. Install the SDK

```
npm install https://github.com/R0gner/couchgames/releases/download/sdk-v1.0.0-beta.1/couchgames-sdk-1.0.0-beta.1.tgz
```

No account is needed, and it brings nothing else with it. Newer ones are under [releases](https://github.com/R0gner/couchgames/releases). **Beta:** the contract is a draft until the first game from another repository uses it, so say what does not fit.

## 2. Say what your game is

`couchgame.json` next to the page. With Vite it goes into `public/`, together with the icon.

```json
{
  "contract": 1,
  "id": "mygame",
  "name": { "en": "My game", "de": "Mein Spiel" },
  "about": { "en": "Everybody against everybody", "de": "Jeder gegen jeden" },
  "icon": "icon.svg",
  "players": { "min": 2, "max": 8 },
  "modes": { "couch": { "inputs": ["controller", "keyboard"] } },
  "minutes": 10
}
```

`inputs` is a promise: whoever has only one of them can play the whole game with it, menus included.

## 3. Ask for the lobby

```ts
import { connect, pads } from 'couchgames-sdk';

const lobby = await connect();     // right at the start, load everything else after that
if (!lobby) return ownMenu();      // opened directly: null at once

const controllers = pads(lobby);
showMenu(lobby.group.people);      // names, colours and figures are there, ask for none of them
lobby.on('group', () => update(lobby.group, lobby.seats));
lobby.on('pause', () => setPaused(lobby.paused));
lobby.ready();                     // there is something to see
```

In every frame, for everybody who sits at this device:

```ts
for (const seat of lobby.seats) {
  if (seat.input === 'keyboard') move(seat.person, keys());
  const pad = controllers.of(seat.person);           // null if they have no controller
  if (pad) move(seat.person, pad.axes, pad.buttons); // a phone looks the same as a real one
}
```

- **People come, leave and fall asleep in the middle of a match.** `group` is always who is there now. Compare the ids with yours, `here: false` is somebody not to wait for.
- **A match is over:** `lobby.result({ ... })` if you like, and the game goes on with its menu. `match` is another id for every match, for example `crypto.randomUUID()`.
- **The way back** can be seen at any time: `lobby.leave()`. The lobby asks what has to be asked.
- **Everybody on their own device** (`modes.own`): your server opens a room for `lobby.start.visit`, and gives everybody their place back with the `key` of their seat. Nobody types a code.

## 4. Before anybody else can play it

- HTTPS, at an address that is not the one of the lobby.
- The lobby may show it: `Content-Security-Policy: frame-ancestors 'self' https://couchgames.maxkroner.de`, and no `X-Frame-Options`.
- English and German, and the rest of [game-standard.md](game-standard.md).

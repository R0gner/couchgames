# Couchgames SDK

For games that are played with the lobby of [couchgames.maxkroner.de](https://couchgames.maxkroner.de): a group with names, figures, seats and controllers comes into your game together, and goes back when it has had enough. Your game is a page of its own, in a repository of its own, made with whatever you like.

**Beta:** the contract is a draft until the first game from another repository uses it.

```ts
import { connect, pads } from 'couchgames-sdk';

const lobby = await connect();       // null: opened directly, without a lobby
if (!lobby) return ownMenu();

const { role, language, seats, group } = lobby.start;
const controllers = pads(lobby);     // real ones and phones, in the form of the Gamepad API
lobby.on('group', () => update(lobby.group, lobby.seats));
lobby.on('pause', () => setPaused(lobby.paused));
lobby.ready();                       // there is something to see, the curtain goes up

// in every frame, for everybody at this device
for (const seat of lobby.seats) if (seat.input === 'controller') move(seat.person, controllers.of(seat.person));

lobby.result({ match: crypto.randomUUID(), together: false, rounds: 5, points: { p1: 310, p2: 240 }, winners: ['p1'] });
lobby.playing(false);                // in the menu and after a match: then nobody is asked before they leave
lobby.leave();                       // back to the lobby, which asks whatever has to be asked
```

**A test lobby is part of it:** `npx couchgames-lobby http://localhost:5173` shows your game like the real lobby, with pretended people and controllers, and says what breaks the contract. For browser tests there is `openLobby()` in `couchgames-sdk/playwright`.

No dependencies, types included, works with Vite and every other bundler, and in Node for a server that wants the types or the checks.

- [The connection between the devices](https://github.com/couchgames-gg/couchgames/blob/main/docs/netcode.md): `couchgames-sdk/net`, for games with rooms online
- [Finding what looks wrong without a browser](https://github.com/couchgames-gg/couchgames/blob/main/docs/check.md): `couchgames-sdk/check`, on trial
- [Controls](https://github.com/couchgames-gg/couchgames/blob/main/docs/controls.md): the same buttons in the menus of every game
- [Finding what is wrong with menus, texts and buttons](https://github.com/couchgames-gg/couchgames/blob/main/docs/surfaces.md): `surface()` in `couchgames-sdk/playwright`
- [Your first game](https://github.com/couchgames-gg/couchgames/blob/main/docs/first-game.md)
- [The contract](https://github.com/couchgames-gg/couchgames/blob/main/docs/platform.md)
- [What every game keeps to](https://github.com/couchgames-gg/couchgames/blob/main/docs/game-standard.md)

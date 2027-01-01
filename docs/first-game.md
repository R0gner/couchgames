# Your first game

A game for the lobby is a page of its own: in a repository of its own, at an address of its own, made with whatever you like. The lobby shows it in a frame and hands over the group: who is there, what they are called, who sits where and with which input. Everything from the first picture to the last one is yours.

The quickest beginning is the folder [`template/`](../template): a tiny game with everything below, in English and German, with its tests. Copy it, `npm install`, `npm run lobby`.

What is said here in short stands in full in [platform.md](platform.md) (the contract) and [game-standard.md](game-standard.md) (what every game keeps to).

## 1. Install the SDK

```
npm install https://github.com/couchgames-gg/couchgames/releases/download/sdk-v1.0.0-beta.22/couchgames-sdk-1.0.0-beta.22.tgz
```

No account is needed, and it brings nothing else with it. Newer ones are under [releases](https://github.com/couchgames-gg/couchgames/releases). **Beta:** the contract is a draft until the first game from another repository uses it, so say what does not fit.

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

Where there is `controller`, everybody with a phone can play as well: the lobby makes it one, and `pads()` gives you both in the same form. Say in `pad` what its buttons do, otherwise they have only letters: [platform.md](platform.md), "Phones as controllers". Which button confirms and which one goes back is the same in every game: [controls.md](controls.md). The test lobby does not show that page yet, it checks `pad` and has a small controller to click.

## 3. Ask for the lobby

```ts
import { connect, pads, realPad } from 'couchgames-sdk';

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
  if (realPad(seat)) drawButtons(seat.padId);        // for hints: a real one, otherwise the words of a phone
}
```

- **People come, leave and fall asleep in the middle of a match.** `group` is always who is there now. Compare the ids with yours, `here: false` is somebody not to wait for. `choosing: true` is somebody who is still choosing their figure on their phone and cannot press anything yet.
- **A match is over:** `lobby.result({ ... })` if you like, and the game goes on with its menu. `match` is another id for every match, for example `crypto.randomUUID()`.
- **The way back** can be seen at any time: `lobby.leave()`. The lobby asks what has to be asked. Say `lobby.playing(false)` in your menu and after a match, and `lobby.playing(true)` when one begins, then it only asks when something would be lost.
- **Everybody on their own device** (`modes.own`): your server opens a room for `lobby.start.visit`, and gives everybody their place back with the `key` of their seat. Nobody types a code.

## 4. The test lobby

It comes with the SDK, runs on your computer, and needs neither the real lobby nor other people.

```json
"scripts": { "lobby": "couchgames-lobby http://localhost:5173 -- npm run dev" }
```

`npm run lobby` starts your game and the lobby, and says where it is: http://localhost:5190. Without `--` and a command it uses a game that runs already. `npx couchgames-lobby --help` names the rest, like `--mode own` or `--people keyboard,controller,touch`.

- **Every device has the game in a frame like the real one**, with the same permissions. "Own window" opens one by itself, for the keyboard and for full speed.
- **People** come in, leave, fall asleep, change what they play with, become the host. More than fit stay in the lobby, and it says why.
- **Controllers:** real ones by their number, and phones as controllers with a small one to click. The same for real ones in Firefox, which the game gets as messages: an Xbox and a Switch controller.
- **Languages:** of the devices, and the shared one.
- **Problems** says in words what breaks the contract: a result that cannot be, `hello` or `ready` that do not come, a header that forbids the frame, a mistake in `couchgame.json`. They stand in the terminal as well.

A game has to be on `localhost` for it, the SDK listens to no other lobby than the real one elsewhere.

### In browser tests

The same without a window, with [Playwright](https://playwright.dev). Every device is a browser of its own, so storage, language and a lost line are as in real life.

```ts
import { expect, test } from '@playwright/test';
import { openLobby } from 'couchgames-sdk/playwright';

test('Cem comes late', async ({ browser }) => {
  const lobby = await openLobby(browser, {
    game: 'http://localhost:5173/', shared: 'de',
    people: [{ name: 'Ada', input: 'keyboard' }, { name: 'Ben', input: 'controller', pad: 0 }],
  });
  try {
    await lobby.press('Ben', 'a');                              // a real controller, pretended
    await lobby.join({ name: 'Cem', input: 'controller' });     // without pad: a phone as a controller
    // A real one that only the lobby can read, as in Firefox: { input: 'controller', padId: '045e-02ea-Xbox' }
    lobby.hold('Cem', { left: [1, 0], buttons: ['rt'] });       // until the next hold()
    await expect(lobby.game().getByText('Cem')).toBeVisible();  // in the game at the screen
    lobby.check();                                              // throws if anything broke the contract
  } finally { await lobby.close(); }
});
```

| | |
|---|---|
| `mode: 'own'` | Everybody has a device: `lobby.game('Ada')`, `lobby.page('Ada')`. Two at one: `{ name: 'Ben', with: 'Ada' }` |
| `join`, `leave`, `enter`, `change`, `makeHost` | People |
| `sleep`, `wake` | The line of their device is gone, or their controller is unplugged |
| `reload`, `pause`, `resume` | A device, the screen if nobody is named |
| `choosing` | They are still choosing their figure on the phone that is their controller, or with `false` are done. `join({ name: 'Cem', choosing: true })` comes in like that. |
| `press`, `hold` | Controllers |
| `begin`, `end` | A visit. Into the next one after `end()`. |
| `problems`, `check()`, `results`, `playing`, `host` | What has happened. Problems are also errors in the page and requests to other servers. |
| `surface()`, `surface('Ada')` | What is wrong with menus, texts and buttons: cut off, covered, too small, too pale. [surfaces.md](surfaces.md) |
| `tooSmall('Ada')` | Less than `surface()`: only what is cut off, has to be scrolled or is too low to tap on phones |

### Without a browser

`couchgames-sdk/check` plays the game without drawing it and says what shakes, jumps or flickers, at 60 to 165 pictures per second. The template has it from the start, in `tests/steady.test.ts`: [check.md](check.md).

## 5. Before anybody else can play it

- HTTPS, at an address that is not the one of the lobby.
- The lobby may show it: `Content-Security-Policy: frame-ancestors 'self' https://couchgames.maxkroner.de`, and no `X-Frame-Options`.
- English and German, and the rest of [game-standard.md](game-standard.md).

## 6. Into the list of the lobby

```
npx couchgames-lobby --check https://mygame.example/
```

says whether your published game can be shown and what is wrong otherwise. Then open an issue with its address. In this repository one command makes the entry, a checked copy of the description and the icon, so that the lobby asks no other server:

```
couchgames-lobby --check https://mygame.example/ --into lobby/others
```

**After a change of `couchgame.json` you need not do anything.** Once an hour a job on GitHub looks at every game in the list. If yours says something new that passes the check, there is an issue with a link that opens the pull request, and somebody who may merge here presses. Whoever does not want to wait for the hour starts "Entries" under Actions. What the job accepts is what `--check` accepts: 64 KB for `couchgame.json`, 100 KB for the icon, 10 seconds for an answer, and no redirect to another address. The `id` and the address stay as they are in the list. The browser tests of the lobby leave these games out, so nothing else has to be changed for a new one. A new version of the game itself needs nothing.

**The way back:** somebody who opens the address of your game directly has no group. Your page needs no rooms, codes and phones as controllers for that: `lobbyLink('mygame')` leads into the lobby with your game in front.

On a TV or a laptop the link begins a new round at once, with your game open in the library. On a phone it leads back into the round it is in, and if its owner chooses, the others see your game as well.

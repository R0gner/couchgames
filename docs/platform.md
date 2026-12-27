# The platform: lobby, SDK and games

For whoever writes a game, in this repository or anywhere else. The types and checks are in `sdk/`, they are the exact version of what is said here.

**State:** contract 1, a draft until the first game from another repository uses it (#26). The running site still builds its games in.

## Three parts

- The **lobby** is the site couchgames.maxkroner.de. It owns the session: the code, the people, their names, figures and points, the devices and the controllers. It knows nothing about a game except its description.
- A **game** is a page with an address of its own, on any host. It owns everything from its first picture to its last one: menus, choices, rules, its own server if it needs one.
- The **SDK** is the small package between them. It has no dependencies, and `connect()` is all that a game needs.

The lobby shows the page of the game in a frame that fills the window. The two talk through `postMessage`, their servers never talk to each other. For every match there is a new frame: **one page, one match**. If no lobby answers, `connect()` gives `null`, and the game runs as it does on its own.

```ts
const lobby = await connect();
if (!lobby) return ownMenu();
const { match, role, seats, group, language } = lobby.start;
lobby.on('group', () => update(lobby.group, lobby.seats));
lobby.on('stop', () => lobby.over(resultSoFar()));
await loadEverything();
lobby.ready();
// ... play ...
lobby.over({ finished: true, together: true, rounds: 12, points: { p1: 640, p2: 640 } });
// ... show the end until somebody taps "Continue" ...
lobby.leave();
```

## The description: `couchgame.json`

It lies next to the page of the game.

```json
{
  "contract": 1,
  "id": "rotbox",
  "name": { "en": "Rotbox", "de": "Rotbox" },
  "about": { "en": "Together against zombies", "de": "Zusammen gegen Zombies" },
  "icon": "icon.svg",
  "players": { "min": 1, "max": 4 },
  "modes": {
    "couch": { "inputs": ["controller", "keyboard"] },
    "own": { "inputs": ["controller", "keyboard", "touch"], "perDevice": 4 }
  },
  "joinLate": true,
  "points": true,
  "minutes": 15
}
```

| Field | Meaning |
|---|---|
| `contract` | The number of the contract the game is written for |
| `id` | Small letters, digits, dashes. Never changes. |
| `name`, `about` | In English and German at least, up to 30 and 80 characters |
| `icon` | SVG or PNG, relative to this file |
| `players` | How many people can play |
| `modes.couch` | Everybody looks at one screen |
| `modes.own` | The whole game is on every device, people may be far away. `perDevice`: how many can share one device, 1 if left out. |
| `inputs` | What one person can play with. **Each of them alone is enough** for the whole game. |
| `joinLate` | Somebody can get in while it is being played. Otherwise they wait in the lobby for the next game. |
| `points` | It ends with points |
| `minutes` | How long it usually takes |

| Input | What it is | couch | own |
|---|---|---|---|
| `controller` | A real one, or a phone that the lobby makes one of | yes | yes |
| `keyboard` | Of a computer, with its mouse | yes | yes |
| `touch` | The whole game on a touch screen | | yes |
| `phone` | A private view on their own phone: to answer, to paint | yes | |

**A game can be started** if it can take that many people and each of them has one of its inputs, with no more than `perDevice` at one device in `own`. Otherwise the lobby says what is missing.

The lobby keeps a checked copy of the description and the icon in its list. So the start page asks no other server for anything, and a change in a description counts once the list is updated.

## Roles

| Role | Which device | What the game shows |
|---|---|---|
| `screen` | couch: the TV or laptop everybody looks at | The picture for all, and nothing that somebody may not know |
| `phone` | couch: the phone of somebody who plays with `phone` | What only they may see and do |
| `own` | own: every device | The whole game for the people at it |

A phone that is a controller has no role: the lobby draws it, the game is not loaded there.

There is one `screen`, because a game without a server would be running twice on two. Only when everybody plays with `phone` there may be more: such a game has a server anyway.

`seats` says who sits at this device, each with their input. It is empty on a TV. For a controller, `pad` is its index in `navigator.getGamepads()`, or `null` if it is a phone: its buttons come as `pad` messages. Somebody who is alone at a device should be able to pick up any other input the game knows.

## Messages

Every message is an object with `t` and with `couchgames`, the number of the contract. The SDK checks each one, its origin and its source. Unknown fields and kinds are ignored on both sides.

**Lobby to game**

| `t` | What it says |
|---|---|
| `start` | The answer to `hello`, everything about the match (below) |
| `group` | Who is there and who sits here, anew after every change |
| `pause` | `on`: something of the lobby lies over the game on this device. A game with a server need not stop for the others. |
| `stop` | The match ends for all. Answer with `over`, the page is gone two seconds later. |
| `pad` | All buttons and axes of a phone that is a controller, in the order of the standard Gamepad, after every change |
| `ping` | The SDK answers `pong` |

**Game to lobby**

| `t` | What it says |
|---|---|
| `hello` | The page listens and speaks this contract. The SDK says it, after every reload. |
| `ready` | There is something to see, the curtain goes up |
| `over` | The result. Every device says it, the first one counts. The game stays visible. |
| `leave` | Somebody at this device wants back to the lobby. After `over` the lobby takes this device back, and everybody if it is the `screen` or the device of the host. Before that it asks the host: only you, or everybody? Anybody else leaves alone. |

**`start`** carries:

- `match`: a long random id. Whoever has it belongs to the group. The server of the game opens a room for it with the first device that brings it, and nobody types a second code.
- `mode`, `role`, `seats`, as above. Every seat has a `key`: secret, one per person and match, the same on every device of this person. The server of the game remembers it with the first visit, and later gives the place of this person only to somebody with this key. A device with three people brings three keys, and one of them can move to another device later.
- `group`: `people` with `id`, `name`, `color`, `figure`, `picture` (the figure as a `data:` address) and `here`. `host` is who decides for all. `revision` goes up with every change: devices bring the list to the server of the game at different times, the highest one is right.
- `ask`: whether the game may ask the host for its choices (length, level, kinds of questions). `false` for "Again" and in a tournament: begin at once with what this host chose the last time, or with what is usual.
- `length`: `short`, `usual` or `long`. Only the proposal if the game asks, otherwise how long it is.
- `language` and `shared`, see below.

A game never learns the code of the session or the token of a seat. Without either it cannot act for anybody in the lobby.

## Languages

- Every game has English and German from its first version. The language of the device decides, English if the game does not have it: `pick(text, language)`.
- What several people read or write for each other (questions, answers to choose from, a lie for the others) needs one language: `shared`. The lobby takes it from the device of the first host, and one tap there changes it. It stays the same for a whole match.
- **On a `screen` both are the same.** Everybody reads it, so the language of the laptop does not matter there: German phones and an English laptop give a German picture.

## Results

- `points`: for each person at most 100 per round, somebody average gets about half. `rounds` says how many there were. With both, the lobby can add up an evening, or count a short and a long game the same in a tournament.
- `together`: everybody against the game. Then all have the same points, and nobody gets ahead by it.
- `finished`: `false` if it was stopped. The points so far are in it, and what was played counts for the evening. A tournament decides for itself later.
- Without points: `rounds` 0 and `points` empty.
- Whoever left during the game may be in the result.

What comes after a game belongs to the lobby: the standing, "Again", another game. So the end of a game has one button only, and it says `leave`.

The points come from the browsers of the group. That is fine among friends, and not enough for a ranking of strangers.

## When something goes wrong

| What | What happens |
|---|---|
| A page is reloaded | The game says `hello` and gets the same `start` with the group of now. A game with a server is back in its seat with `key`. A game without one starts from the beginning, unless it has kept its state under `match` in its storage. |
| A device sleeps | `here` is `false` for its people after some seconds. The game waits no longer than it does for slow people. When it wakes up it is in its seat again. |
| The host is gone | After a while the lobby makes somebody else `host` |
| Somebody joins | With `joinLate`: a new person in `group`, and a `start` on their device. Otherwise they wait. |
| Somebody leaves | They are not in `group` any more. With too few people left, the game ends itself with `over`. |
| A controller is unplugged | `here` is `false`. When it is back, `seats` says at which `pad`. |
| No `hello` for 15 seconds, no `ready` for 30, or no `pong` for 15 | The lobby offers "Try again" (a new frame, the same match) and "Back to the lobby". It never closes a game by itself, it may only be slow. |
| The game is broken in a way it does not notice | The back button of the device always opens the menu of the lobby, with "Back to the lobby" for the host |
| The lobby is published anew | The frame stays, the connection of the lobby comes back by itself. Its page only loads itself again once the group is back in the lobby. |
| The game is published anew | Open pages go on. If they no longer fit their server they load themselves again, which is the first line of this table. If the match cannot go on: say so, then `over` with `finished: false`, then `leave`. |
| The game speaks an older contract | The lobby answers in that number. It drops an old one only when no game in its list uses it. |
| The game speaks a newer contract | The lobby does not start it, and says that it cannot be played at the moment |

## Example 1: "Meisterwerk" on the couch, five phones and a TV

1. Ada is the host and taps "Meisterwerk". The lobby has five people with phones, the game wants 3 to 8 with `phone`. It makes a `match` and a key for everybody.
2. All six pages load the game in a frame, behind a curtain. Each says `hello`. The TV gets `start` with role `screen` and no seats, each phone role `phone` with one seat.
3. Every page connects to the server of the game with `match` and its keys. The first one opens the room. They say `ready`.
4. `ask` is `true`: Ada's phone asks for rounds and time, the TV says that Ada is choosing. She taps "Let's go".
5. Ben's phone falls asleep while he paints. The others get `group` with Ben `here: false`. The game goes on once the others are done.
6. Ben wakes his phone up. The browser has thrown the page away, so the lobby loads and gives him his seat back, it loads the game, the game says `hello`, gets the same `match` and `key`, and shows him where the others are.
7. After the last picture all pages say `over` with the same points. The lobby counts the first one. The TV shows the winner, Ada's phone "Continue".
8. She taps it: `leave`. All frames are gone, the TV shows the standing of the evening, Ada's phone "Again" and "Another game".

## Example 2: Rotbox on their own devices

1. Ada and Ben sit at one laptop with a controller and the keyboard, Cem has a phone, Dora is far away with a computer. Ada chooses Rotbox and "everybody on their own device".
2. All three devices get `start` with mode and role `own`. The laptop has two seats: Ada with `controller` and `pad: 0`, Ben with `keyboard`. Cem has `touch`, Dora `keyboard`.
3. Each page connects to the server of Rotbox with `match`, and takes a place for each of its seats. Names and figures are there, so nobody is asked, and there is no second code. Then `ready`.
4. Dora's page is reloaded: `hello`, the same `start`, the same `key`, the same place.
5. Cem has to go and taps "Back to the lobby": `leave`. He is not the host, so he leaves alone. The others get `group` without Cem.
6. They lose in wave 12: `over` with `finished: true`, `together: true`, `rounds: 12` and the same points for Ada, Ben and Dora. Cem may be in it as well.
7. Ada presses "Continue": `leave`. All are back in the lobby.

## What a game needs to run

- For one screen with controllers: static files. With phones or over the network: a server of its own, too.
- HTTPS, and the lobby has to be allowed to show it: `Content-Security-Policy: frame-ancestors https://couchgames.maxkroner.de`. Without this header at all it works as well.
- **An origin of its own.** On the origin of the lobby only what is in this repository may lie, anything else there could read the tokens.
- The frame allows sound, full screen, controllers and keeping the screen awake. It does not allow opening windows or replacing the lobby. Full screen and the screen lock belong to the lobby.
- The storage of a game on another domain is separate inside of the frame, and Safari may empty it after a week.

What a good game keeps to is in `docs/game-standard.md`.

# The platform: lobby, SDK and games

For whoever writes a game, in this repository or anywhere else. The types and checks are in `sdk/`, they are the exact version of what is said here.

**State:** contract 1, a draft until the first game from another repository uses it (#26). The three games in rounds of this repository use it since December 2026.

## Three parts

- The **lobby** is the site couchgames.maxkroner.de. It is a library of games with a group that stays together. It owns the session: the code, the people, their names and figures, the devices and the controllers. It knows nothing about a game except its description.
- A **game** is a page with an address of its own, on any host. It owns everything from its first picture to its last one: menus, choices, rules, the standing, its own server if it needs one.
- The **SDK** is the small package between them. It has no dependencies, and `connect()` is all that a game needs.

What else is in the package, all of it an offer that no game has to take: `couchgames-sdk/net`, the connection between devices (`docs/netcode.md`), the test lobby with `couchgames-sdk/playwright` (`docs/first-game.md`) and its check of menus, texts and buttons (`docs/surfaces.md`), and **on trial** `couchgames-sdk/check`, which finds what looks wrong without a browser (`docs/check.md`). Its interface may change with every beta until a second game uses it.

The lobby shows the page of the game in a frame that fills the window. The two talk through `postMessage`, their servers never talk to each other. If no lobby answers, `connect()` gives `null`, and the game runs as it does on its own.

```ts
const lobby = await connect();
if (!lobby) return ownMenu();
const { visit, role, seats, group, language } = lobby.start;
lobby.on('group', () => update(lobby.group, lobby.seats));
backToTheLobby.onclick = () => lobby.leave();
await loadEverything();
lobby.ready();
// ... the main menu, a match, the menu again, another match. After each of them, if you like:
lobby.result({ match: 'k3f9', together: true, rounds: 12, points: { p1: 640, p2: 640 }, winners: [] });
```

## The lobby

There are three levels, and on each one the way back to the one before can be seen at the top left: **the start page, the round, the game**.

- **The start page** has two ways, on every device: into a round that is there already, with its code, or a new one. On a phone a new round begins with the question where everybody looks: at their own phone, at a TV or laptop, or at this very phone. On a TV or a laptop "New round" shows the picture there, and "Join in" leads to the code.
- **The round** is the library with everybody in it. A phone always shows the code there, and "Leave the round" next to it. With others in the round it asks once, alone it does not. The others go on, and the next one chooses. A big screen has the same way out: as a button as long as nobody is there, later in the settings. It only turns its own picture off.
- **The game**: as long as no match is running nobody is asked, and the host takes everybody along. In the middle of a match they are asked. After it everybody is back at the shelves with all games.

A library: the games are boxes on shelves, what fits the group stands in front, everything else stands below what is missing. On every screen all shelves stand in one scrolling vertical list; nobody turns pages.

- **Only the host chooses.** That is the first person of the evening, until they hand it on or are gone for 20 seconds. If somebody it was handed to comes back they choose again. It can only be handed to somebody who is there.
- **Everybody else wishes.** Their figure sits on the box, on all devices. A wish stays until the game is played or it is taken back.
- **What the host looks at is open on every screen**, whether they do it on their phone or at the TV. Whoever is at the keyboard or the mouse of the TV sits next to the host, so that counts as the host. A picture that somebody far away has for themselves only shows it.
- **After a game** all games are there, on the phone of the host as well, and the last one says so.
- **Without a screen** (the TV is off for 20 seconds) the games that need one stand below "needs a screen".
- **A game that only has a page of its own** (`link` in `lobby/list.ts`, none at the moment) is opened there. That page does not know the lobby, so only how many they are has to fit.
- **Language, full screen and casting** are behind one button on the open game, for the mouse, the keyboard and a controller. On a phone figure, name and language are together.
- **The back gesture** goes back one level, or one page inside of it, and never leaves the page by mistake, however quickly it is done twice.

### People and devices

A person is not a device. Somebody can have a phone, a controller, or both, and several people can sit at one screen.

- **Whoever presses something takes a seat**: any button of a controller that belongs to nobody, or any key as long as nobody is there. They choose their figure right in the seat with left and right, several people at the same time, and are called like their figure until they say another name. Pressing twice by mistake only chooses the figure.
- **One press starts a game**, and so it goes on in the quiz games: nobody chooses anything for themselves there, so nothing is held (`docs/controls.md`). Only a new press counts, and none in the first half second of a page, after a dialog, or after somebody new has chosen their figure, so pressing twice while sitting down begins nothing. What comes by itself, like the result of a question or of a match, takes presses after 0.8 seconds and is pale until then. It is all in `frame/client/go.tsx`.
- **The same name again takes the same seat**: whoever opens the link in another browser sits down where they were, without a question, once the browser before has been gone for 10 seconds. The seat belongs to the new one then.
- **The keyboard and the mouse of a screen belong to nobody at first**, and then they do what the host does. The space bar gives a seat at it, that stands next to the code as long as the keyboard is free, and "Settings" has the same. From then on it is theirs alone.
- **The first game they can play is open** until somebody has chosen, on a screen or on the start page. After that the selection stays where it is, whoever comes.
- **The start page works like the shelf**: arrow keys or a controller move from button to button, and "New round" is where it begins.
- **Whoever is signed in** is not asked for their name, and not for their figure if it is free. Whoever wants that later signs in from their seat and keeps it. On a screen that is whoever has the keyboard (`docs/accounts.md`).
- **The buttons are the same as in every game**: the lower one chooses, the left one goes back, on every controller (`docs/controls.md`).
- **About me** is on the back button for everybody but the host, and on their own seat for the host: figure, name, sign in, add a phone, sit out, go away. Names can be written with a controller.
- **Adding a phone**: scan the code as always. If somebody sits there without a phone, the phone asks first whether it is one of them. Whoever joined with the phone first and took a controller later says so on the phone, "About me".
- **A seat stays** when a controller is unplugged, a screen is loaded anew or its browser was closed. The next button that is pressed there on a controller without an owner gets the seat back that was lost last, whatever number the browser gives the controller now. Seats of people far away are not given to anybody else.
- **Who plays?** is one view for the host with everybody in it: figure, name, what they play with, and whether they play or sit out. Choosing one of them offers what can be done: let them choose, sit out or play again, take them out. On the TV it is behind the sign with the people next to the settings, and the first thing in the settings; the way over the seat offers the same. On the phone it is behind the row with the people, and "Invite" is next to it.
- **Sitting out**: somebody keeps seat, name, figure, phone and controller, but does not count, just like somebody who has been away for 20 seconds, and is in no game. Everybody can do it for themselves in "About me", the host for everybody. On the sofa they are pale, with a cup. It goes on until somebody ends it, also after a game, a reload and a restart.
  - **Back again**: a button on their own controller only asks, because it may lie on the sofa, and only in the lobby. While others play, nothing that they press comes into the game. The host can go on while the TV asks. On their phone it is one tap, also into the game that is running if there is room, otherwise they are in the next one.
  - **If the host sits out** the next one chooses, until they are back. If everybody sits out somebody still chooses, but no game begins: they are asked first whether they are back.
  - A game learns nothing about it: whoever sits out is not in its `Group`.
- **Taking somebody out**: everybody their own seat, the host anybody's, after one question more. A phone that is there says so at once, one that sleeps when it wakes up, and one tap brings them back with the same name. A controller they had belongs to nobody then.
- **Places**: a screen that somebody has for themselves is a place of its own, with everybody who sits at it or has scanned the code on it. So is a phone that is away. Everybody else is at home.
- **Where a phone is**: scanned means near the screen. Whoever types the code is asked "Can you see the screen of the others?", because that is done on the couch and anywhere else. A link that ends in `.away` says it without a question. It can be changed in "About me" until a game begins.
- **A laptop far away** joins with the code like a phone. Whoever does not see the screen of the others is asked what they play with: only this computer, then their name, and they sit at its keyboard. Or with their phone as well, then the laptop is their picture for all. The settings of such a screen are for whoever sits there.
- **Sending the link**: phones have a button for it under "Invite" or next to "About me", a TV and a laptop in the settings, and there everybody who sits at it in "About me". It is shared the way the device does it, or copied, and the text says who invites, in the language of the device. The link ends in `.away`. A phone or a tablet asks for the name, a laptop first what they play with.
- **Without a TV**: a phone can begin a round, "Everybody at their own phone". Whoever joins has everything on theirs. A laptop that joins it from somewhere else is not the screen for all.
- **One screen or own devices** is asked only where both fit. Together in one room the screen for all is proposed, with somebody far away their own devices.
- **Whoever has been away for 20 seconds or sits out does not count** (#41, #111): not for what fits, not for how it is played, not for how many they are. They keep their seat, but a game begins without them. When they are back their phone offers to join in, a controller comes in with any button. Whoever leaves in the middle of a game keeps their place in it. If nobody is there at all everybody counts, so the shelves do not move while all phones sleep.
- **Somebody far away changes how the others play**, so the open game says why: "Anna is far away, so everybody plays on their own device". The TV says it again while the game runs on the phones. One tap of the host brings the game to the TV: everybody near it plays there with their phone as a controller, and only Anna has it on her own device. For the game that is `own` with several people at one device, so `perDevice` is the limit. With more people at the TV the tap offers it without Anna. This is only for games with `couch` and `own` that are not `mixed`, those need no choice.
- **A game starts only if it fits**, the server checks it once more. Whoever comes later is in it if there is room and they have what it needs, otherwise their phone says why not. Who is in it keeps what they play with, as long as they have it.
- **With controllers a game runs on one screen**, the one where most of them are. Every other screen and the phones of those people say where to look.

## A visit

The group goes into a game together and lands in **its own main menu**, as if they had opened it by themselves, only with everybody there already. They play as many matches as they like, with any settings, and go back to the lobby when they have had enough. That is one visit: **one page, one visit**, with one id and any number of matches.

- "Again", the settings and the standing over several matches belong to the game. A way back to the lobby can be seen at any time, also next to "Again".
- **The lobby only looks at whether anything in the game fits the group.** What a single kind of play needs, like two people for an arena, the game says in its menu.
- **People come, leave and change their input during a visit.** Whoever comes into the lobby is in the game as well, and the game says when they join in: at once, or with the next round. If the game is full or has nothing for their input, the lobby keeps them and says why. So nobody is in `group` for whom there is no place.
- A visit ends when the last one has left. The next one has a new id and begins from zero.

**Later** (#31): straight into a match with a setup made beforehand, for playlists and tournaments. `start.enter` is `"menu"` today, `"play"` and `"setup"` are planned. Only a game whose description says that it can do them will get them, so they need no new number.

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
  "minutes": 15
}
```

| Field | Meaning |
|---|---|
| `contract` | The number of the contract the game is written for |
| `id` | Small letters, digits, dashes. Never changes. |
| `name`, `about` | In English and German at least, up to 30 and 80 characters |
| `icon` | SVG or PNG, relative to this file |
| `players` | From how many people on there is something to play, and how many there is room for |
| `modes.couch` | Everybody looks at one screen |
| `modes.own` | The whole game is on every device, people may be far away. `perDevice`: how many can share one device, 1 if left out. |
| `modes.own.mixed` | `true`: both at once, see "Some at one screen, others with everything on their own device". Needs `modes.couch` and a server. |
| `inputs` | What one person can play with. **Each of them alone is enough** for the whole game. |
| `minutes` | How long one match usually takes |
| `pad` | Optional: what a phone looks like that is a controller, see "Phones as controllers" |

| Input | What it is | couch | own |
|---|---|---|---|
| `controller` | A real one, or a phone that the lobby makes one of | yes | yes |
| `keyboard` | Of a computer, with its mouse | yes | yes |
| `touch` | The whole game on a touch screen | | yes |
| `phone` | A private view on their own phone: to answer, to paint | yes | |

**A game fits** if it can take that many people and each of them has one of its inputs, with no more than `perDevice` at one device in `own`. Otherwise the lobby says what is missing.

The lobby keeps a checked copy of the description and the icon in its list. So the start page asks no other server for anything, and a change in a description counts once the list is updated. A job on GitHub notices the change within the hour and prepares the update, a person merges it (`.github/workflows/entries.yml`, #40). The server of the lobby has no network and asks nobody. For a game with an address of its own that is `lobby/others/<id>.json` and `<id>.svg` or `.png`, written by `couchgames-lobby --check <address> --into lobby/others`, and nothing else has to be changed. The address has to be below `https://*.maxkroner.de` until the lobby may show others. A wide picture for the shelf is optional: `lobby/client/library/pictures/<id>.svg`.

The start page of a TV or a laptop shows the same list with the same pictures. A press on a game begins a round with this game open on the shelf, also on one that is only a link.

`/#play=<id>` is for the page of a game that somebody has opened directly. A TV or a laptop begins a new round with this game open, a phone goes back to its round, and if its owner chooses, the game is open there and on the TV. Any other phone, and an id that is not in the list, sees the start page.

## Roles

| Role | Which device | What the game shows |
|---|---|---|
| `screen` | couch: the TV or laptop everybody looks at | The picture for all, and nothing that somebody may not know |
| `phone` | couch: the phone of somebody who plays with `phone` | What only they may see and do |
| `own` | own: every device. couch: only with `mixed`, whoever has no picture for all in front of them | The whole game for the people at it |

A phone that is a controller has no role: the lobby draws it, the game is not loaded there. The role of a page never changes. If somebody goes on with a `controller` instead of their `phone`, its page is gone, and the `screen` gets a new list of `seats`.

### Some at one screen, others with everything on their own device

Two sit on the couch, somebody else has nothing but a phone and is far away (#33). A game that says `"mixed": true` in `modes.own` can be played by all of them together. Its `mode` is always `couch`, and nobody is asked for one: whoever has the picture for all in front of them gets `screen` and `phone` as ever, and everybody else gets the role `own`, with everything on one page. The lobby decides it for each person when they come in, and it stays as long as they are in the game:

1. Somebody with a `phone`, near a screen that shows the picture for all: `phone`.
2. Somebody at the keyboard of a computer that nobody else has to look at, because they are alone there or there is a second screen in the room: `own`, on the computer. With their phone next to it they play like at home. A screen that others look at is never taken away from them, there the phone is what is missing.
3. A phone without any screen near it: `own`, on the phone. So a group can play with nothing but phones, and somebody alone with one phone or one laptop.

A page with `own` is not two pictures next to each other, but one page made for it. It has to work on a phone upright (360 x 560), lying (640 x 320), and on a laptop, and it makes the sounds that the `screen` makes. In its own language there is only what the device says, whatever others have written is in `shared`.

There is one `screen`, because a game without a server would be running twice on two. Only when everybody plays with `phone` there may be more, for example the laptop of somebody who is far away: such a game has a server anyway.

`seats` says who sits at this device, each with their input. It is empty on a TV. For a controller, `pad` is its index in `navigator.getGamepads()`, or `null` if its buttons come as `pad` messages: a phone, or a real controller that only the lobby can read, as every one is in Firefox, which counts them differently in every window. `padId` is what the browser calls a real controller. Next to `pad: null` it is always there for one, and never for a phone, so **`realPad(seat)` says whether somebody holds a real one**, and not whether `pad` is a number: signs, layout and hints go by that. In a frame it only shows one once a button was pressed there, and with `menuSign(padId, 'confirm')` the button is drawn before that as it is on this controller (`docs/controls.md`). Next to a number it is left out if the lobby does not know it. `pads()` hands it on as `id`, and brings the buttons of a Nintendo controller without the standard mapping into their standard places. Somebody who is alone at a device should be able to pick up any other input the game knows.

## Phones as controllers

Where a game takes `controller`, a phone can be one. Nobody has to choose that: whoever has only a phone gets it as soon as such a game begins, a real controller comes before the phone. The game gets it through `pads()` and does not notice a difference.

- **Whoever does not want that** says so under "About me". In a game that needs a controller they only wish and watch: they are not counted, nobody waits for them, and "Join in" brings them in at any time.
- **The left half is a stick** that begins where the thumb lands. If the thumb goes further than 52 pixels the middle comes along, so turning around works at once.
- **The right half is filled with buttons** up to its edges, so that a thumb finds them without looking. Above are small ones for menus: OK (0), back (1), menu (9), and "Stop" for the way back to the lobby.
- **The phone lies on its side.** If its screen does not turn, the page does. It takes the whole screen with the first touch, where the browser can do that, and stays awake. The back gesture asks first.

What the buttons are called is said by the game. Without `pad` there are eight with the usual letters, two in each row.

```json
"pad": {
  "rows": [
    [{ "button": 6, "name": { "en": "Left hand", "de": "Linke Hand" }, "hold": true }, { "button": 7, "name": { "en": "Right hand", "de": "Rechte Hand" }, "hold": true }],
    [{ "button": 2, "name": { "en": "Jump on", "de": "Sprung" } }, { "button": 0, "name": { "en": "Roll", "de": "Rollen" } }]
  ]
}
```

| Field | Meaning |
|---|---|
| `rows` | 1 to 4, from below, with 1 to 3 buttons each. The first one is next to the thumb and the largest: what is needed most. Three rows of two are plenty. |
| `button` | Its index in the standard Gamepad, 0 to 16, each only once |
| `name` | In English and German at least, up to 14 characters. A single word of up to 10 fits on every phone. |
| `hold` | It is held, like a shield. A thumb between two such neighbours presses both, so one thumb can hold a shield and strike. |
| `look` | Next to `rows`: a second stick in the lower half of the right side. What it does, in English and German at least, up to 20 characters: `{ "en": "Aim and shoot", "de": "Zielen und schießen" }`. With `true` it is called "Look around". The buttons share what is above it, so take one or two rows. |

**Buttons or a second stick?** For a quick fight buttons, without `look`: two sticks leave no thumb for striking, and the buttons above the second one are half as high. Whoever has no second stick looks where they walk. `look` is for games in which aiming is what one does all the time. This was decided at the table, not yet by an evening with real thumbs.

**The way from the phone to the screen.** Two ways, and the game does not know which one is used:

- Through the server of the lobby. It only hands on what it gets.
- Directly (WebRTC, unordered, nothing is sent again), if both are in the same network. The two exchange their addresses through the server of the lobby, no other server is asked. If the direct way says nothing for 0.45 seconds both are used until it does, and a way that is gone is tried again, less and less often.

Every packet says everything (all buttons, all axes) and has a number that only goes up: whatever is late is dropped, and nothing depends on a packet that was lost. A change goes out at once, on the direct way again after 20 and 60 ms, and every 200 ms something is said anyway. After a second without a word everything is let go. A tap is held for at least 40 ms, so that a game that looks once for every picture does not miss it. If press and release still arrive between two pictures, because the network delivers in bursts or a picture takes long, `pads()` shows the button as pressed for one whole picture, and a stick that was pushed and let go as well. What has been seen as held is let go at once. A game that listens to the `pad` messages itself has to do that on its own.

## Messages

Every message is an object with `t` and with `couchgames`, the number of the contract. The SDK checks each one, its origin and its source. Unknown fields and kinds are ignored on both sides.

**Lobby to game**

| `t` | What it says |
|---|---|
| `start` | The answer to `hello`, everything about the visit (below) |
| `group` | Who is there and who sits here, anew after every change |
| `pause` | `on`: something of the lobby lies over the game on this device. A game with a server need not stop for the others. |
| `pad` | All buttons and axes of a controller that the game cannot read itself (`pad: null`), in the order of the standard Gamepad, after every change. Without any buttons and axes: a real one that is unplugged. `pads()` says so in `connected`, whatever the phone of its owner does. |
| `ping` | The SDK answers `pong` |

**Game to lobby**

| `t` | What it says |
|---|---|
| `hello` | The page listens and speaks this contract. The SDK says it, after every reload. |
| `ready` | There is something to see, the curtain goes up |
| `result` | A match was played to its end. The game goes on. |
| `code` | The key H was pressed: the lobby hides its small code at the top right, or brings it back. The SDK says it, except while somebody writes. |
| `leave` | Somebody at this device wants back to the lobby. Say it at once, **the lobby asks** what has to be asked: at the `screen` whether to stop for everybody, the host whether only they go or everybody. If no match is running (`playing`) neither is asked, and everybody goes back. Anybody else leaves alone, and can come in again. A second `screen` that somebody far away has for themselves goes without the others. **Nobody is asked twice:** a game that has a question of its own, in the middle of a match, asks who stops right there and says it with `who`: `"me"` or `"everybody"`. Then the lobby does it without a word. `"everybody"` only counts from the host or a `screen`. |
| `playing` | Optional. `on: false` in the menu and after a match, `on: true` as soon as a match begins: `lobby.playing(false)`. Then nobody is asked whether they really want to stop although nothing has begun. A game that never says it counts as running, and after every `hello` it does again until it says something else. |

**`start`** carries:

- `visit`: a long random id. Whoever has it belongs to the group. The server of the game opens a room for it with the first device that brings it, and nobody types a second code.
- `enter`: how the group comes in, `"menu"`.
- `mode`, `role`, `seats`, as above. Every seat has a `key`: secret, one per person and visit, the same on every device of this person. The server of the game remembers it the first time, and later gives the place of this person only to somebody with this key. A device with three people brings three keys, and one of them can move to another device later.
- `group`: `people` with `id`, `name`, `color`, `figure`, `picture` (the figure as a `data:` address) and `here`, and sometimes `choosing`. `host` is who decides for all. `revision` goes up with every change: devices bring the list to the server of the game at different times, the highest one is right. A server does well to take a newer list only from a device of somebody who was here before and is in the list before it, as long as one is there, and to keep an id for the first key that came with it.
- `choosing: true` stands at a person who is still choosing their figure on the phone that will be their controller. Nothing can come from them yet, and their figure may change. The field is left out for everybody else: whoever has a real controller in their hands can play whatever their phone shows, and a page of the game on a phone (`phone`, `own`) comes instead of the figures. As soon as they are done there is a new `group` without it. Whoever is still typing their name is not in the group at all. A game may wait for them, but not for ever, somebody may have put their phone away. A game that does not know the field notices nothing.
- `language` and `shared`, see below.

A game never learns the code of the session or the token of a seat. Without either it cannot act for anybody in the lobby.

## Languages

- Every game has English and German from its first version. The language of the device decides, English if the game does not have it: `pick(text, language)`.
- What several people read or write for each other (questions, answers to choose from, a lie for the others) needs one language: `shared`. The lobby takes it from the device of the first host, and one tap there changes it. It stays the same for a whole visit.
- **On a `screen` both are the same.** Everybody reads it, so the language of the laptop does not matter there: German phones and an English laptop give a German picture.

## Results

A game says `result` after everything that was played to its end, as often as they play. What was stopped has none. It is voluntary: the lobby shows no score, for now it only remembers who has won what. Tournaments will be made of it (#31).

- `match`: an id of this match, up to 100 letters, digits and dashes, the same from every device and another one for every match. The first result with an id counts, all others are dropped. Not a number that goes up: a game without a server would begin at 1 again after a reload.
- `rounds` and `points`: for each person at most 100 per round, somebody average gets about half. Without points: `rounds` 0 and `points` empty.
- `winners`: ids. Several if they are equal, empty if nobody has won. Nobody has more points than a winner, so the points give the places after them.
- `together`: everybody against the game. Then all have the same points, and all have won or nobody.
- Whoever left during the match may be in it.

It comes from the browsers of the group. That is fine among friends, and not enough for a ranking of strangers.

## When something goes wrong

| What | What happens |
|---|---|
| A page is reloaded | The game says `hello` and gets the same `start` with the group of now. A game with a server is back in its seat with `key`. A game without one starts from the beginning, unless it has kept its state under `visit` in its storage. |
| A device sleeps | `here` is `false` for its people after some seconds. The game waits no longer than it does for slow people. When it wakes up it is in its seat again. |
| The host is gone | After a while the lobby makes somebody else `host` |
| Somebody joins | A new person in `group`, and a `start` on their device. In "Meisterwerk" they get the same thing to paint, in Rotbox the place of a bot or a new one. |
| Somebody leaves | They are not in `group` any more, nobody waits for them. With too few left: back to the menu of the game. |
| Everybody leaves in the middle of a match | The pages are gone without a word, and there is no `result`. A game that wants to go on another time keeps its state while it is played. |
| Nobody looks at a phone that is a controller | Its screen is off, or another app is in front. Everything is let go at once, and after not quite two seconds `here` is `false`. The moment somebody looks again it is `true`. A phone with a page of the game (`phone`, `own`) may be put away for a moment, there it stays the rule of a device that sleeps. |
| A controller is unplugged | `here` is `false`. When it is back, `seats` says at which `pad`. If several of the same kind were gone, the lobby asks whose is whose, and the game is paused meanwhile. |
| No `hello` for 15 seconds, no `ready` for 30, or no `pong` for 15 | The lobby offers "Try again" (a new frame, the same visit) and "Back to the lobby". It never closes a game by itself, it may only be slow. |
| The game is broken in a way it does not notice | The back button of the device always opens the menu of the lobby, with "Back to the lobby" for the host |
| The lobby is published anew | The frame stays, the connection of the lobby comes back by itself. Its page only loads itself again once the group is back in the lobby. |
| The game is published anew | Open pages go on. If they no longer fit their server they load themselves again, which is the first line of this table. If the match cannot go on: say so, and back to the menu of the game. |
| The game speaks an older contract | The lobby answers in that number. It drops an old one only when no game in its list uses it. |
| The game speaks a newer contract | The lobby does not start it, and says that it cannot be played at the moment |

## Example 1: "Meisterwerk" on the couch, five phones and a TV

1. Ada is the host and taps "Meisterwerk". The lobby has five people with phones, the game wants 3 to 8 with `phone`. It makes a `visit` and a key for everybody.
2. All six pages load the game in a frame, behind a curtain. Each says `hello`. The TV gets `start` with role `screen` and no seats, each phone role `phone` with one seat.
3. Every page connects to the server of the game with `visit` and its keys. The first one opens the room. They say `ready`.
4. They are in the menu of the game: Ada chooses rounds and time on her phone, the TV says so. She taps "Let's go".
5. Ben's phone falls asleep while he paints, and the browser throws the page away. The others get `group` with Ben `here: false` and go on once they are done. When he is back, the lobby loads and gives him his seat, the game says `hello`, gets the same `visit` and `key`, and shows him where the others are.
6. Eva comes in late and scans the code. She is in `group`, gets a `start`, and paints with them.
7. After the last picture all pages say `result` with the same `match`, the first one counts. Ada's phone has "Again" and "Back to the lobby".
8. She taps "Again", and they play a second match. After that "Back to the lobby": `leave`. The game has said `playing` with `on: false`, so nobody is asked. All frames are gone, all six are in the lobby.

## Example 2: Rotbox on their own devices

1. Ada and Ben sit at one laptop with a controller and the keyboard, Cem has a phone, Dora is far away with a computer. Ada chooses Rotbox and "everybody on their own device".
2. All three devices get `start` with mode and role `own`. The laptop has two seats: Ada with `controller` and `pad: 0`, Ben with `keyboard`. Cem has `touch`, Dora `keyboard`.
3. Each page connects to the server of Rotbox with `visit`, and takes a place for each of its seats. Names and figures are there, so nobody is asked, and there is no second code. All four are in the menu of Rotbox.
4. They play arena, best of five. `result` with `together: false`, `rounds: 5`, points for everybody and Dora in `winners`. Rotbox shows its standing, they play two more, each with a `match` of its own.
5. Dora's page is reloaded in between: `hello`, the same `start`, the same `key`, the same place.
6. Fay would like to play as well. Rotbox is for four, so she waits in the lobby, which tells her that.
7. Cem has to go and taps "Back to the lobby". He is not the host, so he leaves alone. The others get `group` without Cem, and Fay can go in.
8. Ada chooses waves. They lose in wave 12: `result` with `together: true`, `rounds: 12`, the same points for all and no `winners`.
9. Ada taps "Back to the lobby" and "everybody". All are in the lobby, with Rotbox in front as the last game.

## What a game needs to run

- For one screen with controllers: static files. With phones or over the network: a server of its own, too.
- HTTPS, and the lobby has to be allowed to show it: `Content-Security-Policy: frame-ancestors https://couchgames.maxkroner.de`. Without this header at all it works as well.
- **An origin of its own.** On the origin of the lobby only what is in this repository may lie, anything else there could read the tokens.
- **What the frame allows** is the same for every game, from here or from another domain: `allow="autoplay; gamepad"` and `sandbox="allow-scripts allow-same-origin allow-forms allow-pointer-lock"`. So a game keeps its own origin and with it its storage and its server. It cannot open windows, and it cannot replace the lobby.
- **Full screen and keeping the screen awake belong to the lobby.** It asks for both again after a device was locked. A game asks for neither.
- **Sound** may begin without a touch inside of the game, because somebody has touched the lobby. After a reload, or once the page was hidden for a while, a browser may want another touch. The lobby notices that at the big screen and offers it. So a game tries `resume()` again about once a second while its sound does not run and the page is visible, and never waits for a touch of its own.
- **The back gesture** first goes back in the game, if the game has made entries in the history, and then to the lobby, which asks if a match is running. A game never has to do anything for it.
- **At the top right of a `screen`** the lobby shows the code for people who come late, small and half transparent: keep the last 12 % of the width free there, down to 7 % of the height. A click on the code hides it, and so do the menu of the lobby (it opens while a match is running) and the key H, which bring it back. **H belongs to the lobby**, use it for nothing else. The game has the keys, so the SDK passes this one on; in a game with an older SDK only the click and the menu work.
- A page in a frame does not know about the notch of a phone, `env(safe-area-inset-*)` is 0. The lobby keeps the frame away from it.
- `connect()` says `hello` once, as soon as it is called. Call it right at the start and load the rest after that.
- The storage of a game on another domain is separate inside of the frame, and Safari may empty it after a week.

What a good game keeps to is in `docs/game-standard.md`.

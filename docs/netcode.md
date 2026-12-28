# The connection between the devices

`couchgames-sdk/net` for the page, `couchgames-sdk/net/server` for the server. One connection for every game: rooms with codes, places that survive a lost line, and whoever is best placed computes. Nothing else of the SDK is needed for it, and nothing of the SDK changes with it.

## Who computes

The server, **unless one page clearly lowers the group's round-trip time over the server** — either because every other device has a direct line to it, or because most devices have direct lines and the remaining peers can be relayed through the server within the fairness caps (`fairCap`: 120 ms total round-trip, `fairExtra`: 60 ms added by the host's way to the server). A device alone is the simplest case of that.

- Every room begins on the server. It goes to a page only in a quiet moment, after the lines were good for three seconds, and after every fault it takes longer until the next try.
- It is back on the server at once if somebody new joins (so the server can admit them), all direct lines break or a direct line gets worse than the server, a relayed peer exceeds the fairness caps, the page is hidden, closed, too slow or silent for a second, or somebody turns the switch off. If one peer in a larger local group loses its direct line mid-game and stays within the fairness caps, it falls back to server relay without interrupting the host.
- Desktops and laptops always take priority (`score >= 100`). Phones and tablets serve as a Tier-2 fallback (`score` 22–36) when no desktop is available, guarded by the same latency (`clearly`), background (`hidden`), silence (`silent`), and frame-budget (`slow`) checks. Passing `score: 0` explicitly opts a device out of hosting.
- Without `iceServers`, WebRTC uses no external servers and connects directly only within the same local network. A game server can optionally configure a self-hosted STUN server via `serve(rules, { build, iceServers: [{ urls: 'stun:…' }] })` (or client-side via `open({ ..., iceServers })`) so devices across subnets or routers can connect directly too. `couchgames-sdk/net/server` also ships a zero-dependency RFC 5389 STUN responder (`startStun({ port: 3478 })`), or `coturn` in `stun-only` mode can be run on UDP 3478. Note that enabling STUN allows peers in the same room to exchange their public IP addresses during ICE (still 100% self-hosted, with no third-party servers).
- If nobody can reach the server, whoever plays directly in the network goes on (when no peer is relayed). Nobody comes in until it is back. The room waits for an hour then. If it is gone after that, or the server has begun anew, the page that computes brings the game along into a new room under the same code, and everybody gets their place back. It tries that three times at most: a game that ends the server does not do so for ever. Only if the server is from another `build` by then it is over. Not so if the server computed when the lines were lost: then the room is gone after three minutes.

Only the server decides (`sdk/net/hosting.ts`), and it counts the changes: whatever comes from before the last one is ignored.

## What a game has to give

The part that is computed once for all, as `Rules` with a `Game`. The same code runs on the server and in a page, so both have to be of the same `build`.

```ts
import type { Game, Out, Rules } from 'couchgames-sdk/net';

export const rules: Rules = { make: (out: Out) => new MyGame(out), step: 1000 / 60, places: 8, state: 500_000 };

class MyGame implements Game {
  join(place, hello) {}        // a new device; true, false: there is no room for it, or a text: why not
  here(place) {}               // it hears from now on: send it everything it needs
  away(place) {}               // its line has ended, the place is kept for a while
  leave(place) {}              // gone for good
  message(place, data, quick) {}
  tick() {}                    // one step of time
  save() {}                    // everything, as Uint8Array
  load(state) {}               // into a new game; throws if something is wrong with it
  get quiet() {}               // nobody would notice half a second now: menu, shop, between two rounds
  get playing() {}             // somebody would lose something if the server began anew
  get idle() {}                // may be missing: for how many ticks nobody has done anything
}
```

- A **place** is a device, however many people play there. Its number is never used again, so the game keeps its own list of who sits where, inside its state.
- `here()` is also called for everybody after a change of who computes. What was sent before may be lost, so it sends the whole state of things, not only what is new.
- A place whose line has ended is kept for 90 seconds, or as `numbers.keep` of `serve()` says. That time only runs while the server computes: with a page somebody may still be playing without the server.
- `message()` gets things that nobody has checked. A state may come from a page as well: `load()` has to check it like any other message, and throw. Then the game goes on from the last state that could be loaded, at most about a minute older, and the room only ends if that fails as well.
- **Checking a state means that the game can go on with it**, not only that its numbers are numbers. No loop may depend on something in a state being possible: give every search a limit. An error costs one room, a loop that does not end stands still for all of them.
- `load()` and `save()` are all that moves the game. Whatever is not in the state begins anew with every change of who computes: random numbers, timers, queues, the plans of computer players. Nothing checks that for you, so compare in a test: save, load, and go on with both for a while.
- `idle`: after 30 minutes without anybody doing anything the room is closed, and the pages end with `'idle'`. Only the game can know it, because a page sends inputs also if nobody touches it. It belongs into the state. Without it a room is there for as long as a page is open somewhere.
- `out.send(place, data, quick)`: what is quick may be lost and is left out if a line does not keep up.

## In the page

```ts
const net = open({ url: 'wss://…/ws', build, rules, into: { create: true }, hello }, {
  message(data, quick) {},     // from whoever computes, also if that is this page
  changed() {},                // status, computes, reachable
  anew() {},                   // somebody else computes: here() is about to say everything again
  ended(why, words) {},        // 'version' 'notFound' 'full' 'busy' 'lost' 'moved' 'broken' 'idle', or 'refused' with the words of join()
});
net.send(data);                // arrives exactly once and in order, whoever computes
net.send(data, 'quick');       // at once or not at all
net.computes                   // 'server' 'page' 'me'
net.relayed                    // true if traffic to the computing page is currently relayed via the server
net.way                        // milliseconds there and back to whoever computes, null: not measured yet
net.status                     // 'connecting' 'on' 'away' 'ended'
net.reachable                  // the server can be reached, so others can come in
net.allowDirect(false);        // the switch in the menu
net.leave();
```

`into` is `{ create: true }`, `{ code }`, `{ name }` for a room that everybody knows by the same secret (the visit of the lobby), or `{ token: net.token }` to come back into the same place after the page was loaded again. Keep the token in `sessionStorage`. If the server has begun anew while it computed itself, a page ends with `'lost'`: `{ code, again: true }` opens the room again under the code it had, so everybody who was in it meets there. The game itself begins from the start. Data is text or bytes, at most 16 KB at once. Without `rules` this page never computes.

## On the server

```ts
import { WebSocketServer } from 'ws';
import { maxPayload, serve } from 'couchgames-sdk/net/server';

const serving = serve(rules, { build, rooms: 20, origins: ['https://…'], iceServers: [{ urls: 'stun:…' }] });
new WebSocketServer({ server: http, path: '/ws', maxPayload, perMessageDeflate: false }).on('connection', serving.connect);
serving.health();              // { playing, rooms, hosted, connections, tickMs } for /healthz; hosted: rooms that a page computes
serving.stop();
```

`serve()` lets a connection go that is in no room for ten to twenty seconds, so connect only when somebody wants to play online.

The game brings `ws`, the SDK has no dependencies. Codes, tokens, limits by address, the size and number of messages are taken care of. A state is only taken from the page that computes right now. A game that throws loses its own room and no other.

**A loop that does not end** stops everything, also `/healthz`. So a second thread watches: if the main loop has not turned for 5 seconds it says one line to stderr and ends the process hard, and whatever keeps the server running has to start it again. It does nothing while the process starts or somebody debugs it. In a container the server must not be process 1, which cannot be ended like that: use `docker run --init` or `init: true`. `watchdog: false` switches it off, for tests.

`playing` counts the rooms for which a new version should wait. What a page says about it counts as long as new states come from it, and no room counts for more than four hours at a stretch.

The address of a device is read from `x-forwarded-for`, so the proxy in front has to replace that header.

## How large a state may be

**Up to 100 KB is good, 150 KB is the most to plan with.** While others are there the page that computes sends its state to the server about three times a second, one at a time. Only so nobody loses more than half a second.

| State | Goes out | Upload it needs |
|---|---|---|
| 5 KB | 0.1 Mbit/s | 1 Mbit/s |
| 50 KB | 1.3 Mbit/s | 5 Mbit/s |
| 100 KB | 2.6 Mbit/s | 5 Mbit/s |
| 150 KB | 4 Mbit/s | 10 Mbit/s |
| 250 KB | 6.8 Mbit/s | 20 Mbit/s |
| 400 KB | 10.6 to 13.6 Mbit/s | 20 Mbit/s |

Simulated with 40 ms there and back (`MEASURE=1 npx vitest run sdk/net/states --reporter=verbose`). If the upload is not enough the page notices within two seconds, the server computes, and this page is not tried again in this room. Until then the game may stand still for a moment, up to a second in the worst case. Alone a state goes out every two seconds at most, and less often over a slow line. Pack the state yourself if it is larger, and leave out what can be computed again.

## Inputs many times a second

A quick message may be lost over a direct line. So every message brings the last few inputs along, and whoever computes takes those that it does not know:

```ts
const inputs = new Inputs();                         // in the page, once
net.send(inputs.next(bytes), 'quick');               // the last 4, numbered

const news = newInputs(data, known[place] ?? NONE_KNOWN); // in Game.message, if quick
if (!news) return;                                   // nonsense
known[place] = news.known;                           // belongs into the state
news.inputs.forEach((input, i) => queue.add(news.first + i, input));
```

Up to three messages in a row may be lost that way. `news.missed` says how many inputs never arrived.

## Parts for a smooth picture

They know nothing about any game, and nothing about each other:

- `InputQueue`: the inputs of a device, one for every step. A hiccup leaves nothing behind that waits.
- `Playout`: which moment is on screen, as little in the past as the line allows.
- `Pace`: how often a device gets a picture of the game, by its size, the work and the line.
- `RoundTrip`: how long an answer takes.
- `Line`: a line that is not there, with delay, jitter and hiccups in simulated time, for tests.

## Which mode for which game

| | Snapshots | Inputs only |
|---|---|---|
| Who knows the game | whoever computes, the others get pictures of it | every device computes the same |
| What `Game` does | the whole simulation | puts the inputs in order and sends them to all, and computes the same to have a state |
| Sent with | `quick`, and `send` for what may not be missing | `send` |
| Good for | a lot that changes by chance, big worlds of which one sees a part | few players, a small state, rules that are exactly the same everywhere |

## Inputs only: what a game still does itself

Morituri was the first one of this kind (`src/net/room.ts` and `src/net/client.ts` there). Three games are about to do the same, so this is what could come into the SDK once a second one has it, in this order:

1. **Nobody forgets what somebody has seen.** After a change the new one begins with a state that may be a third of a second old, and the devices know more than it does. So before it goes on it asks everybody (`have`): the last tick they are sure of, the orders of the last second and a half, and their own inputs that nobody has said anything about. It takes the longest row of orders, does them, and sends everybody exactly those that they miss. It waits half a second at most for the answers. That way every device sees every tick once, whoever computes: no death is taken back and no blow is lost.
2. **The time that went by is made up for.** The inputs that the devices have sent along say how far they are. The new one does as many ticks at once, so nobody's time jumps.
3. **The order of the inputs:** for each tick which ones count, what happens with those that come too late (a tap still counts, only later), and telling every device how early its inputs come.
4. **Guessing ahead and going back**, with a copy of the state that is sure and one that is ahead.
5. **Comparing sums** once a second, and the whole state for whoever has another one.
6. **Messages longer than 16 KB** in parts. A whole state of eight people is about that long.

The rules of the game, what may be guessed, what is only shown once it is sure, and how a wrong place gets right again stay with the game.

## How to measure

Measure what a player notices, not the ping: **from the hit that is visible until the enemy is gone**, and from the pressed button until somebody else sees the shot. Real rules, a real room and real clients in simulated time, with a `Line` between them, several runs with different seeds, and the median. These lines are what people have over the server:

```ts
const LINES = { steady: { ping: 22 }, usual: { ping: 22, jitter: 12, stall: 120, every: 3000 }, bad: { ping: 30, jitter: 25, stall: 250, every: 2000 } };
```

As an example, Rotbox from the hit until gone, before and after it took the parts above: 50 / 117 / 133 ms, then 33 / 67 / 83 ms (steady, usual, bad). Keep the limits in a test, so that nobody makes it slower without noticing. Rotbox has one in `tests/unit/lag.test.ts`, and `tools/net/lag.ts` prints everything. Look at the corrections of the own player as well: quick answers are worth nothing if the picture jumps.

## How it is tested

- `sdk/net/hosting.test.ts`: every line of both tables of #60.
- `sdk/net/evenings-*.test.ts`: evenings by chance with the real rooms and the real sessions, only the lines are pretended. After every step: one computes, it is the server if somebody is not directly connected, everybody has their place, nothing is lost or done twice, the time does not go back more than half a second. In some of them the server is away for longer than a room waits or begins anew, a page says states that nobody can load, and the game refuses somebody. `EVENINGS=20000` for more, `SEED=5` for the one that has failed.
- `sdk/net/watchdog.test.ts`: servers as a single file that hang, or are only slow.
- `sdk/net/limits.test.ts`: what one connection, one address and one room may ask for.
- `tests/e2e/net.spec.ts`: real browsers: alone, two in one network, a third one from outside who leaves again, a host that closes, hides or reloads its page, and the switch in the menu.

How much may be lost: half a second while others are there, and about two and a half seconds if the page of somebody who is alone ends without a goodbye, more with a large state on a slow line. More is lost if nobody could reach the server and the page that went on does not come back either, or if a page says states that cannot be loaded: then up to about a minute.

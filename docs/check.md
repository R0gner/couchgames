# Finding what looks wrong, without a browser

`couchgames-sdk/check` plays a game without a clock and without drawing it, looks at what would be seen, and says what is wrong as text: which rule, which thing, which step, and what to do next. It also says where two versions of a game go apart. It is an offer, not a part of the contract.

**On trial:** Morituri uses it, in 3D and with a few dozen things, and Rotbox, in 2D and with hundreds. The interface may still change with a beta (#73).

## What a game gives

An adapter, one file in the game. Nothing of it gets into the page.

```ts
import type { Subject } from 'couchgames-sdk/check';

const subject: Subject<Said> = {
  name: 'mygame',
  step: 1000 / 60,                                  // milliseconds, as in Rules of couchgames-sdk/net
  begin({ seed, setup, pictures }) {
    const game = new Game(seed, setup);
    return {
      input: (said) => game.press(said),            // comes before the step in which it counts
      step: () => game.step(),                      // one step of the rules, no picture
      state: () => game.world,                      // everything the rules know, plain data
      picture(seconds) {                            // so much real time later: the game does the steps that are due by itself
        game.draw(seconds);
        return {
          things: game.sprites.map((s) => ({ id: `${s.kind} ${s.id}`, kind: s.kind, at: [s.x, s.y], size: s.wide, turn: s.angle, opacity: s.alpha })),
          events: game.happened.map((e) => ({ name: e.type, of: [`tank ${e.who}`] })),
          counts: { calls: game.calls },
          cut: game.newRound,                       // another picture altogether: nothing is compared with the one before
        };
      },
    };
  },
  plays: { 'a whole round': round },                // recordings, see below
  kinds: { tank: {}, shell: { jump: 20 } },         // every kind that has to be seen, with limits of its own if it needs some
  counts: { calls: 120, things: 800 },              // the most there may be
  exceptions: [{ rule: 'suddenly-there', kind: 'shell', on: 'shot', reason: 'it comes out of the barrel behind a flash' }],
};
export default subject;
```

- **`picture` has to go the same way as on a screen**, with the blending between two steps. Most faults are there and not in the rules. Take the places where they are drawn, not from the state.
- **`id`** is the same for the same thing in every picture, `size` is about how large it is across. What counts as a jump comes from it, in whatever unit the game has.
- `turn` is an angle or a quaternion, `at` has two or three numbers. `screen` (0 to 1) is for what has to stay in the picture, and with the limit `outside: Infinity` for what may leave it: beyond the edge nothing is suddenly there or gone. What may leave gives the point of it nearest to the middle of the picture, so that half of it is not gone unseen. `around` says how large the arena is if things go out at one side and come in at the other.
- A kind that not every set of plays has to show is `rare: true` in `kinds`.
- **`Math.random()` is held still:** while a play begins, does its steps and makes its pictures, it is replaced by a row that begins with the same number every time, and afterwards the real one is back, also after an error. So sparks and shaking are the same in every run, and the adapter need not do anything for it. Limits have to hold for other rows as well: try many of them once, see below, before the check goes into a test. Time that a game takes from `performance.now()` is not held still.
- **Every object that three.js makes takes a number out of `Math.random()`**, for its `uuid`. Whatever is made once and kept for later plays must not take it out of the row that is held still, otherwise the result depends on the order of the plays. Put another function in the place of `Math.random` while it is made, and the row back afterwards.
- What is drawn by hundreds need not be objects of the engine: any list will do, as long as every thing keeps its id.

## In a test

```ts
import { check, textOf } from 'couchgames-sdk/check';

test('nothing looks wrong at any picture rate', async () => {
  const report = await check(subject);
  expect(report.findings.length, textOf(report, subject)).toBe(0);
}, 60_000);
```

That is what stops a merge. `check` plays every recording at 60, 75, 144 and 165 pictures per second, slightly uneven as browsers are. `check(subject, { chance: 7 })` takes another row of chance than the default, `chance: [1, 2, 3]` several one after the other. The same fault in several rows is one finding that names them.

## The rules

All of them measure time and not pictures, so a fault is the same at every rate.

| Rule | What it finds | Default |
|---|---|---|
| `back-and-forth` | Place, turn or size turn back eight times within a quarter of a second | by 1 % of its size (`back`), 0.5 degrees (`backTurn`) |
| `jump` | Somewhere else at once, though it was slow before and after | half its size (`jump`), 45 degrees (`jumpTurn`) |
| `uneven` | Goes at about the same speed for 0.4 s, but too far in one picture and not far enough in another, see below | as `back` (`uneven`), and at least a quarter of a step |
| `hop` | Somewhere else for one step and then back. Only for kinds with a limit for it, see below. | nobody looks (`hop`) |
| `flicker` | Away for less than 0.15 s, light on and off, a text that goes back to what it was | |
| `suddenly-there`, `suddenly-gone` | Without fading, growing or shrinking | more than half of it at once |
| `outside` | Its middle is out of the picture for half a second. Only for things with `screen`. | 0 (`outside`) |
| `no-number` | `NaN` or infinite | |
| `count` | More than its limit in `counts` | |
| `unused-exception` | An exception that nothing needs any more | |

**`uneven`** finds what is drawn as the last step has left it, or blended from the wrong moment. At 144 pictures per second that goes a whole step, then nothing, then a whole step, at 75 for example 1, 1, 1, 0.8 and 0.2 steps. With one picture for each step the same code looks perfect, so what is measured is whether the error depends on where a picture lies between two steps. A push, a brake, a turn or a wall comes when it comes and does not. If the rules themselves take a smaller step every fourth or fifth time, that looks the same at some rates: so before anything is said, the play goes on once more with exactly one picture for each step, and what is uneven there as well is left alone. The number it says is the way between too far and not far enough, nearly a whole step for what is not blended at all. `uneven: Infinity` for a kind that is meant to go in steps.

**`hop`** has no default, because a quick blow is the same: in Rotbox a fist is out for one step and back in the next. Give it to kinds that never do that, `kinds: { tank: { hop: 0.2 } }`, with about half of what has to be found. Whatever speeds up, stops or turns round at the same time is found less easily.

**An exception** is for one kind or one `id`, one rule, and one stretch: steps `from` and `to`, or an event `on` with `within` and `before` in seconds. It needs a `reason`, and a limit keeps it from hiding something worse: `most` for place and size, `mostTurn` for degrees, as with `back` and `backTurn`. Set them close to what is really there. The report says how much each of them has really covered, `up to 3.2`. With only one of the two the other sort is not covered at all: `mostTurn: 1.5` alone lets no shaking to and fro through. Take events rather than steps: step numbers are others as soon as the rules change. If the game has no event for it, the adapter can make one. Something that goes on, somebody who blinks for a second for example, is an event that the adapter says in every step: it covers everything from the first to the last time. A known fault is declared the same way, and the check asks for its exception to be taken out once it is repaired.

**A check that sees nothing is broken, not fine:** no things at all, a kind in `kinds` that never comes, a limit for a count nobody gives, two things with one id.

## Recordings

A recording is a small file: seed, setup, version, number of steps, and the inputs with the step before which each counts. `record()` plays a game once and gives one, `write()` makes the text of the file, `read()` checks one. For bots alone the seed is enough. Every input counts from the same step on at every picture rate.

`compare(before, after, recording)` plays the same on two builds and stops at the first difference: after which step, path of each field, before and after. Numbers are compared exactly. The same build twice says whether the rules depend on something they should not.

A game with the `Rules` of `couchgames-sdk/net` gets `step` and `begin` for this from `ofRules((seed) => rules, readState)`, with the messages of the devices as inputs. There is no picture in it.

## From the command line

```
couchgames-check dist-check/adapter.js --build "node tools/check.mjs"
couchgames-check dist-check/adapter.js --build "node tools/check.mjs" --against origin/main
couchgames-check dist-check/adapter.js --build "node tools/check.mjs" --chances 20
couchgames-check dist-check/adapter.js --play "a whole round" --rate 144 --thing "tank 3" --at 412
```

`--build` makes one JavaScript file out of the adapter, in whatever way the game is built anyway. `--against` takes a branch, a commit or a folder, builds the adapter there as well and says the first difference. Its files lie in `node_modules/.cache` and are gone afterwards. `--chances 20` looks at every play with the rows of chance 1 to 20, `--chance 7` only with that one. The last line shows one thing picture by picture: every finding says how to call it. `--json` gives data, `--help` the rest.

Exit code 0: nothing found, 1: something found, 2: the check itself is broken.

```
back-and-forth: head 1 goes back and forth in y by 0.00395, 0.0025 is fine. "eight bots", steps 202 to 216 (3.37 s), at 75, 144, 165 pictures per second
  Next: Something in it is taken from a step as it is, while the rest is blended between two steps. Blend that as well.
```

## What it cannot see

Faults of a graphics driver, shaders, and whether something is beautiful. A place that is wrong for a single step and right again in the next one is only found for kinds with a limit for `hop`, and with one row of pictures not always: a hop twice as far as the limit was found in 6 to 9 of 10 cases at a single rate.

`uneven` does not see

- what turns, grows or fades in steps, only what goes from one place to another,
- what goes for less than about half a second, or gets much quicker or slower meanwhile (1.7 times within 0.4 s),
- what goes unevenly in the rules, and what comes over the line in a rhythm of its own that is not that of the steps,
- anything at rates where the pictures lie at nearly the same place between two steps for a long time, 60 with 60 steps for example.

A few browser tests with a real picture stay.

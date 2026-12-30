# Finding what is wrong with menus, texts and buttons

A check that looks at a page and says what a person would trip over: text that is cut off, buttons on top of each other, letters nobody can read from the sofa. It comes with `couchgames-sdk/playwright`, so every game with browser tests can use it. It has **no list of selectors**: it looks at whatever is there, so a new page is checked without anybody thinking of it. Nothing of it gets into a game or its page. It is an offer, not a part of the contract.

It looks at the page and not at a canvas: what is drawn in one has no text that could be read. For things that move there is [check.md](check.md).

## In a test

With the test lobby ([first-game.md](first-game.md)):

```ts
import { openLobby, surfaceText } from 'couchgames-sdk/playwright';

const lobby = await openLobby(browser, { game, people: [{ name: 'Ada', input: 'touch' }] });
expect(surfaceText(await lobby.surface())).toBe('');         // the screen, at 1280 x 720, 1920 x 1080 and 3840 x 2160
expect(surfaceText(await lobby.surface('Ada'))).toBe('');    // a phone, at 360 x 560 and 560 x 360
```

Without it, for any page or frame of Playwright. A frame from another address is fine as well:

```ts
import { lookAt, surfaceText } from 'couchgames-sdk/playwright';

const { findings, unknown } = await lookAt(page, { as: 'phone', target: 64, text: 20 });
expect(surfaceText(findings)).toBe('');
```

`as` says how it is seen: `phone` in somebody's hand, `screen` from 4 metres. A laptop that somebody sits at is a `phone`. A finding looks like this:

```
round 3, 360 x 560: covered: "How old is she?" (h1.long) is covered by button "Back" (button.back), 14% of it
  Next: Move one of the two, or give it a place of its own.
```

**Show it the worst there is:** the longest names, the most people, the longest texts, every language, the smallest and the largest size. The check only sees what is on the page at that moment. `tests/e2e/fullest.ts` and `tests/e2e/tv-full.spec.ts` do that for the games here.

## The rules

| Rule | What it finds | Default |
|---|---|---|
| `scrolls` | The page, or a part of it, has to be scrolled | |
| `cut-off` | Text that does not fit into its box, ends in "...", or is below the end of a box that hides it | |
| `outside` | Text or a button beyond the edge of the picture | |
| `sticks-out` | Text that is wider or higher than the coloured box it stands in | |
| `broken-word` | A word that goes on in the next line without a hyphen. Not where the browser splits words itself (`hyphens: auto`) | |
| `two-targets` | Two things to tap lie on each other | 4 px are fine |
| `covered` | Something lies on a text or a button | |
| `small-target` | Something to tap is too narrow or too low | 44 px (`target`), 64 here |
| `small-text` | Letters too small | 16 px on a phone, 20 here; 2.5 % of the height on a screen (`text`), `false` for none |
| `contrast` | Letters too pale in front of what is behind them | 4.5 (`contrast`), 3 for large ones |
| `unused-exception` | An exception that nothing needs any more | |

- **2.5 % of the height** are 27 px of a picture with 1080 lines. That is between what the makers of such devices ask for: 26 px for [games on an Xbox](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/101), 28 px for [apps on a Fire TV](https://developer.amazon.com/docs/fire-tv/design-and-user-experience-guidelines.html).
- **How large letters have to be is up to the game.** A quiz for everybody has other letters than a roguelike with a shop full of things to compare. `text: false` in the options of a game's own `Surfaces` or `surface()` switches this one rule off, a smaller number moves the limit. Everything else is still looked at. Say why next to it, once for the whole game.
- **On a screen all lengths are in pixels of a picture of 1280 x 720**, so a limit is the same at every size.
- **Large** letters are 24 px or bold 18.66 px on a phone, 4.5 % or bold 3.5 % of the height on a screen.
- **Contrast that cannot be known is not judged:** over a photo, a canvas or with an effect like a filter, a blend or something painted by `::before`. `unknown` lists these texts and why, so nobody takes silence for a yes.
- Whatever is behind a layer that covers most of the page, like a dialog, is not judged. What the page around a frame lays over it is.
- Controls that are switched off may be pale.

**The same page gives the same findings.** The check waits for the fonts, for pictures and until two frames look the same. Movements that end are put at their end while it looks, endless ones at their beginning, and afterwards they go on. It never waits for a time.

**A page without text and without anything to tap is a broken check**, not a fine page: it throws.

## Exceptions

For one element and one rule, with a limit and a reason:

```ts
const surfaces = new Surfaces([
  { rule: 'cut-off', at: '.seat b', limit: 40, reason: 'with eight people there is no room for more than eight letters' },
], { as: 'screen' });
await surfaces.look(page, { name: 'the question' });
await surfaces.look(page, { name: 'the answer' });
surfaces.check();    // throws with everything that was found, and with exceptions that nothing has needed
```

`at` is a selector for the very element that the finding names, not for one around it. `text` is its text or a pattern, instead of `at` or as well. `limit` is in what the finding measures, so anything worse is still found: set it close to what is really there. An exception for something that only some runs show gets `sometimes: true`. Leave that out in one test that always shows it, otherwise nobody notices when it is not needed any more. Never make `target`, `text` or `contrast` smaller to get one element through: that is an exception. Another limit is for a game that is meant to look like that everywhere.

## In this repository

`looksRight(page, 'what this is')` in `tests/e2e/helpers.ts` does all of this for the lobby and the games: it knows by itself whether it is a phone or the TV and has the limits of `AGENTS.md`. Import `test` from there and not from Playwright, so that the exceptions are checked at the end. They are in `tests/e2e/known.ts`, those that are meant to be like that and those that are faults nobody has repaired yet.

What it does not see is still checked by hand where it matters: how large a picture, a map or a sheet of paper is, whether pictures hang on each other, and whether a layout is the one that was meant.

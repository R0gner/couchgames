# Controls

On an evening people go from game to game. What they have learned in the first one is true in the next one: which button confirms, how to go back, how to get more details. This is for the lobby and for every game in its list. Where it comes from, and what is still to be done: #62.

## Principles

1. **By place, not by letter.** The lower button is the lower button, whatever is printed on it. The hint shows its place and the letter of this controller.
2. **The button people try first does no harm.** Going back never leaves a game, a lobby, a run or a seat with one press: it asks, with staying selected, and going back again stays.
3. **Everything works with each input alone**, a controller, keyboard and mouse, or fingers, and what a button does stands next to it. Whatever a hint says works, as long as it can be seen.
4. **Keyboard and mouse are one input.** The left hand walks and acts, the right hand aims: on the arrow keys, or with the mouse. No key changes its meaning because somebody takes the mouse, and nobody is asked which of the two they want.
5. **Whatever is needed while walking lies under a finger that does not walk.** Ring, middle and index finger are on W, A, S and D. Free are the little finger (Shift) and the thumb (Space, Alt, C, V).
6. **Not Ctrl**: Ctrl+W closes the tab. Shift five times in a row opens a question of Windows, so only for what is not tapped quickly. Alt and Space together open the menu of the window there, so they are never two things that are done at once.
7. **One press is enough, except where people choose something for themselves.** On that page the button to begin is held for 0.6 seconds and fills up meanwhile, because it would take their choice away from the others (see below). Nowhere else is anything held: not for going on, playing again, a rematch or the next question (#146). Where something would be lost a question comes first.
8. **Only a new press counts**, never one that is still down from the page before. On a page that has come by itself, like the end of a round, a match or a mission, presses count after 0.8 seconds, whatever they come from: everybody is still hammering on something else. Until then its buttons are pale, and neither move nor change their size. A click or a tap never counts within half a second after its page has appeared.

## Menus

| | Controller | Keyboard | Mouse and finger |
|---|---|---|---|
| Confirm | lower button | Enter, Space | click, tap |
| Begin, where people choose something for themselves | hold the lower button | hold Enter or Space | click, tap |
| Back | left button | Esc | X at the top right, back gesture |
| More about this | right stick pressed in | R | button "Details" |
| Turn pages | shoulder buttons | Q and E, Tab | tap |
| The one special thing of a page | upper button | | button |
| Menu, pause | Start | Esc where there is nothing to go back to | button at the top right |

**The right button** does what people of that controller are used to: it goes back on Xbox and PlayStation, and confirms on Nintendo. No hint names it, and it never costs or changes anything that the button it stands for would not.

A page only uses what it needs. Without details or pages those buttons do nothing.

**A phone as a controller** has small buttons for menus with words on them: "OK" (0), "Back" (1) and "Menu" (9). A hint for somebody with a phone says these words and no place.

### With the SDK

Not in a release yet, it comes with the one after 1.0.0-beta.20. Until then `template/src/input.ts` has the few lines that a menu needs.

```ts
import { menuButtons, menuSign } from 'couchgames-sdk';

const pad = controllers.of(person);                                    // of pads(lobby)
const does = menuButtons(pad.id ?? '');                                // numbers of buttons, any of them counts
if (does.confirm.some((b) => pad.buttons[b]?.pressed)) confirm();      // only when it was not pressed before
menuSign(pad.id ?? '', 'back');                                        // { place: 'left', letter: 'Y' } on Nintendo
```

`menuButtons()` knows `confirm`, `back`, `special`, `details`, `previous`, `next` and `menu`. `letter` is empty for controllers without letters, and for those nobody knows: then the place alone is shown, as four buttons with one of them filled.

## Choosing something for oneself

A character, a tank, a colour: whatever everybody takes for themselves before something begins together (#141).

1. **Everybody at the same time**, each on a card of their own with their name. Left and right change it, up and down lead to other rows if there are any.
2. **The lower button takes it, and with that they are ready.** It never changes the choice. The card shows it so that it can be seen from the sofa: a drawn check mark and "Ready" ("Bereit"), the arrows are gone, nothing moves any more and nothing changes its size. A short sound goes with it. Directions change nothing from then on.
3. **The left button takes it back.** Only from there does going back lead out of the page, and where it leads out of the game or the seat it asks.
4. **The page says whom it waits for**, where the button to begin is: "Waiting for Ada and Ben" ("Wartet auf Ada und Ben"), and the number when it is more than two.
5. **Once all are ready it is held**, here and nowhere else: "Hold to begin" ("Halten zum Starten"), no matter who does it. Whoever was last, or is alone, just keeps holding.
6. **Nobody is held up for ever.** Whoever leads can begin without waiting ("Begin without waiting", "Ohne Warten starten"). Nobody waits for people whose controller or phone is gone, and computer players are always ready.
7. **What counts for all**, such as the map or how hard it is, is changed by whoever leads, once they are ready or by going down from their card. It takes nobody's ready away, unless what they chose is not possible any more.
8. **Coming back** to the page everybody finds what they had, and nobody is ready.
9. **With fingers** "Ready" is a button, at least 44 px high. A phone as a controller says "OK" and "Back". With a device for everybody it is the same, on each of them.

**The choice belongs to the person and not to their place in the list.** Keep it, and who is ready, by `id`: somebody leaves or comes back, and everybody else still has what they chose.

`template/src/choosing.ts` is all of it for one choice, a colour, without anything that draws, and `template/tests/choosing.test.ts` has its tests. Copy it and put in what your game lets people choose.

## Playing, by role

For new games. A game takes what it needs and leaves the rest free. The games of today do not all keep to it yet.

| | Controller | Keyboard | Mouse |
|---|---|---|---|
| Walk | left stick | W A S D | |
| Aim | right stick | arrow keys | move |
| First action | RT, lower button | Space | left |
| Second action | LT, left button | V, Alt | right |
| Quick help: dodge, dash | LB, right button | Shift | |
| Strong special | RB, upper button | C | |
| Reload, pick up | right stick pressed in | R | |

A press that a menu has taken is no shot: whoever confirms the last page still has their finger on the button when the game begins.

## In the lobby

- **On the shelves** the lower button opens and begins, the upper one changes how it is played for whoever chooses and is a wish for everybody else, and Start opens the settings of whoever chooses. Going back leads from the seats and the settings to the shelf, and from there to the question whether to leave the round. For whoever does not choose, going back and Start open "About me".
- **Over a game** the lobby asks before it ends it, and going back means to keep playing.
- **Whose controller is it?** After a page was loaded again, after several controllers of the same kind were gone for a moment, or from the menu over a game, where the upper button opens it: any button says "this one is mine", for whoever is asked. The upper one says that they are not there, and going back, by somebody who has theirs already, begins anew. Directions do nothing, and nothing counts before somebody can have read who is meant.
- **While a name is written** going back takes away the last letter, and closes the letters if there is none.
- The code: `sdk/controllers.ts` says which button does what, `lobby/client/library/pads.ts` reads them for the lobby and the start page, `PadButton` in `signs.tsx` draws the hints.

# What every game keeps to

For every game in the list of the lobby, wherever its code is. How it talks to the lobby is in `docs/platform.md`, which button does what in `docs/controls.md`.

Who notices it: **SDK** is checked by `sdk/` already, while the game runs or by `checkDescription()`. **Test lobby** can be checked with the one that comes with the SDK, by hand or in browser tests of the game (`docs/first-game.md`). **Person** has to be looked at.

## People and inputs

| | Noticed by |
|---|---|
| `couchgame.json` is complete and right | SDK |
| It can be played with the fewest and with the most people it names, and its menu says what a kind of play needs beyond that | Test lobby starts it, person |
| It can be played completely with each input it names alone, menus and the end included | Person |
| Phones as controllers work wherever `controller` does, and `pad` in `couchgame.json` says what its buttons are called | Test lobby, person |
| Where people choose something for themselves the button to begin is held on a controller and on the keyboard, about 0.6 seconds, and shows it. A tap or a click is enough. Everywhere else one press is enough, and nothing says "hold" | Person |
| Whoever hammers on a button when a round or a match ends does not skip the result: presses count after 0.8 seconds, and the buttons are pale until then (`docs/controls.md`) | Person |
| In menus the lower button confirms and the left one goes back, on every controller, and the other buttons and keys are those of `docs/controls.md` | Test lobby, person |
| Whoever chooses something for themselves takes it with the lower button and is ready, the left one takes it back, and everybody sees who is missing (`docs/controls.md`) | Person |
| Going back never leaves the game, a match or a seat with one press: it asks, with staying selected | Person |
| What a button does stands next to it, with its place and the letter of this controller, and whatever a hint says works | Person |
| Started by a lobby it shows its own main menu, with everybody there, and asks for no name, no figure and no code | Person |
| Names, colours and figures are those of the lobby | Person |

## In and out

| | Noticed by |
|---|---|
| Without a lobby it runs on its own. One that needs a group says where to find it. | Test lobby |
| `ready` once there is something to see, within 30 seconds on a slow line | Test lobby |
| A way back to the lobby can be seen at any time, it says `leave` | Person |
| `playing` says whether a match is running, so that nobody is asked in a menu whether they really want to stop | Person |
| After a match there is "Again", and next to it the way back | Person |
| It can be left at any time without a word, and nothing is broken the next time | Test lobby |

## Nobody gets lost

| | Noticed by |
|---|---|
| A device that was reloaded or asleep is back in its seat | Test lobby |
| Nobody waits forever for somebody who is gone | Test lobby |
| Somebody can come, leave or change their input in the middle of a match. Newcomers are told when they join in. | Test lobby, person |
| A person can come back on another device with the same `key` | Test lobby |
| No device gets to know what the person at it may not know yet | Person, better a test of the game |

## Results

Voluntary. A game that says `result` keeps to this.

| | Noticed by |
|---|---|
| 0 to 100 points for each round, the same for all if they played together | SDK |
| Nobody has more points than a winner. Together all have won, or nobody. | SDK |
| Somebody average gets about half | Person, better a simulation |
| All devices say the same, with the same `match`, and every match has another one | Test lobby |

## Languages

| | Noticed by |
|---|---|
| English and German from the first version | SDK for the description, person for the rest |
| The language of the device, English if the game does not have it | Test lobby starts it in both, person |
| What several people read together is in `shared`, a `screen` completely | Person |
| No visible text outside of the language files | Better a test of the game |

## To be seen and touched

| | Noticed by |
|---|---|
| `screen`: readable from 4 metres, text that matters has at least 2.5 % of the height. A game with much to compare may decide otherwise | Test lobby, `surface()` (`docs/surfaces.md`), person for what is drawn on a canvas |
| Phone: fits on 360 x 560 and in both directions, no sideways scrolling, no scrollbars | Test lobby, `surface()` |
| Nothing is cut off or covered, also with the longest names and the most people, and letters can be told from what is behind them | Test lobby, `surface()` |
| Whatever can be tapped is at least 44 px high, better 64 | Test lobby, `surface()` |
| Safari 14 and Chrome 87 for whatever runs on phones | Person |

## Privacy and rights

| | Noticed by |
|---|---|
| No requests to other servers than its own, no tracking | Test lobby |
| Names, `visit` and keys are in no log | Person |
| Pictures and sounds have a free licence, and it is named | Person |
| It does not lie on the origin of the lobby, unless it is in this repository | Person who adds it to the list |

## The repository

| | Noticed by |
|---|---|
| Everything on GitHub is in English: code, comments, docs, commit messages, issues, pull requests, whatever language people write to their agents in | Person |
| `AGENTS.md` says so | Person |

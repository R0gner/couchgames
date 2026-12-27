# What every game keeps to

For every game in the list of the lobby, wherever its code is. How it talks to the lobby is in `docs/platform.md`.

Who notices it: **SDK** is checked by `sdk/` already, while the game runs or by `checkDescription()`. **Test lobby** can be checked by a program that plays the lobby (#29). **Person** has to be looked at.

## People and inputs

| | Noticed by |
|---|---|
| `couchgame.json` is complete and right | SDK |
| It can be played with the fewest and with the most people it names | Test lobby starts it, person |
| It can be played completely with each input it names alone, menus and the end included | Person |
| Phones as controllers work wherever `controller` does | Test lobby |
| Started by a lobby it asks for no name, no figure and no code | Person |
| Names, colours and figures are those of the lobby | Person |

## Beginning, end and way back

| | Noticed by |
|---|---|
| Without a lobby it runs on its own | Test lobby |
| `ready` once there is something to see, within 30 seconds on a slow line | Test lobby |
| With `ask: false` it begins without a question | Person |
| A way back to the lobby can be seen at any time, it says `leave` | Person |
| `stop` is answered with `over` within two seconds | Test lobby |
| The end has one button, "Continue", which says `leave` | Person |

## Nobody gets lost

| | Noticed by |
|---|---|
| A device that was reloaded or asleep is back in its seat | Test lobby |
| Nobody waits forever for somebody who is gone | Test lobby |
| A person can come back on another device with the same `key` | Test lobby |
| No device gets to know what the person at it may not know yet | Person, better a test of the game |

## Points

| | Noticed by |
|---|---|
| 0 to 100 for each round, the same for all if they played together | SDK |
| Somebody average gets about half | Person, better a simulation |
| All devices say the same `over` | Test lobby |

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
| `screen`: readable from 4 metres, text that matters has at least 3 % of the height | Person |
| Phone: fits on 360 x 560 and in both directions, no sideways scrolling, no scrollbars | Test lobby |
| Whatever can be tapped is at least 44 px high, better 64 | Test lobby |
| Safari 14 and Chrome 87 for whatever runs on phones | Person |

## Privacy and rights

| | Noticed by |
|---|---|
| No requests to other servers than its own, no tracking | Test lobby |
| Names, `match` and keys are in no log | Person |
| Pictures and sounds have a free licence, and it is named | Person |
| It does not lie on the origin of the lobby, unless it is in this repository | Person who adds it to the list |

## The repository

| | Noticed by |
|---|---|
| Everything on GitHub is in English: code, comments, docs, commit messages, issues, pull requests, whatever language people write to their agents in | Person |
| `AGENTS.md` says so | Person |

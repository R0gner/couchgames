# Couchgames

A collection of games for people who sit in one room: the picture is on the TV, everybody plays with their own phone. No app, no account needed, one code for the whole evening.

- **Site:** https://couchgames.maxkroner.de
- **One session, many games:** the group belongs to the session, not to the game. Whoever has joined once plays the next game with the same code.
- **Any kind of game:** a quiz, a drawing game or something in 3D. Every game is a folder of its own in `games/` and brings its own look. What they share is the frame in `frame/`: sessions, phones, the TV, names and points.

| Game | What it is |
|---|---|
| **Schlaumeier** (`games/guess`) | Twenty kinds of questions: numbers, places, years, sounds, people, things to put in order. The closer, the more points. |
| **Wer flunkert?** (`games/bluff`) | Invent an answer that the others believe, and find the true one. |
| **Meisterwerk** (`games/painter`) | Paint on the phone, and the group gives points for every picture. |
| **Aus dem Kopf** (`games/recall`) | Draw a well-known sign from memory, then the original lies down on top of it. |
| [Rotbox](https://github.com/couchgames-gg/rotbox) | Zombie roguelike for 1 to 4 players, has a repository of its own and is played in the frame of the lobby. |

How it is built is in `docs/architecture.md`, the rules for working on it in `AGENTS.md`.

**Your own game:** the site is becoming a lobby for games from any repository (#24). How a game and the lobby fit together is in `docs/platform.md`, what every game keeps to in `docs/game-standard.md`, the package for it in `sdk/`. It is a beta: Morituri, Rotbox, Ricotin and Sidera come from repositories of their own and use it.

Everything on GitHub is in English, whatever language you speak with your agents. Every game has English and German, the device of the player chooses.

The code is under the MIT licence. Every photo has its own licence, named next to it in `games/*/questions/`.

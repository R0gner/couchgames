# Couchgames

A collection of games for people who sit in one room: the picture is on the TV, everybody plays with their own phone. No app, no account, one code for the whole evening.

- **Site:** https://couchgames.maxkroner.de
- **One session, many games:** the group belongs to the session, not to the game. Whoever has joined once plays the next game with the same code.
- **Any kind of game:** a quiz, a drawing game or something in 3D. Every game is a folder of its own in `games/` and brings its own look. What they share is the frame in `frame/`: sessions, phones, the TV, names and points.

| Game | What it is |
|---|---|
| **Schätz mal** (`games/guess`) | Guess numbers, places, years and amounts. The closer, the more points. |
| [Rotbox](https://github.com/R0gner/rotbox) | Zombie roguelike for 1 to 4 players, has a repository and sessions of its own so far. |

How it is built is in `docs/architecture.md`, the rules for working on it in `AGENTS.md`.

The code is under the MIT licence. Every photo has its own licence, named next to it in `games/*/questions/`.

# spot-the-difference-twin-harbors

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/abcdsys/spot-the-difference-twin-harbors/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/abcdsys/spot-the-difference-twin-harbors/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

Twin Harbors — a spot-the-difference game with two hand-drawn canvas scenes: a golden-hour fishing harbour and a lantern-lit night market. Each round hides a seeded set of quiet changes — a recoloured sail, a clock telling a different time, a cat that is no longer there. Click every spot where the right-hand picture differs from the left; found differences are ringed and numbered on both pictures, the counter tracks what is left, hints glow around one hiding spot, and a clean, fast sweep earns three stars. Three difficulties (5 / 8 / 11 differences), mouse and keyboard play, and synthesized WebAudio sounds — no build step, no network requests, everything under `game/`.

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

Or open `game/index.html` directly in a desktop browser. Mouse: click either picture to guess. Keyboard: arrow keys move the ring, Enter guesses, Tab switches picture, H hints, R starts a new round.

## Layout

- `game/` — the static game: `index.html`, `style.css`, and ES modules under `game/src/` (drawing primitives, two scenes, round rules, WebAudio synth, screenshot staging).
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with `vendor/makefun-game.ts`.
- `screenshots/` — four real renders of the game (cover, mid-hunt with a hint glowing, the win screen, and the night market).

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=1yj68ke4&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>

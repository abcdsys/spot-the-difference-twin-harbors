# Twin Harbors — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/abcdsys/spot-the-difference-twin-harbors/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/abcdsys/spot-the-difference-twin-harbors/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

An entry for the [make.fun "Make the best spot the difference game" bounty](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).

Three hand-drawn canvas scenes — a golden-hour fishing harbour, a lantern-lit
night market and a dawn lakeside picnic under snowy peaks — each hiding a
seeded set of quiet changes: a recoloured sail, a clock telling a different
time, a duck that is no longer there. Click every spot where the right-hand
picture differs from the left. Found differences are ringed and numbered on
both pictures, the counter tracks what is left, hints glow around one hiding
spot, quick chained finds build a scoring streak, and a clean, fast sweep
earns three stars. Four difficulties run from a gentle 5-difference stroll to
an Expert hunt for 14.

## Play

Open `game/index.html` in a desktop browser, or serve it locally:

```sh
node serve.ts   # http://localhost:8080
```

Mouse: click either picture to guess. Keyboard: arrow keys move the ring,
Enter guesses, Tab switches picture, H hints, R starts a new round.

## Layout

- `game/` — the static game (no build step, no network): `index.html`,
  `style.css`, and ES modules under `game/src/` (drawing primitives, three
  scenes, round rules with streak scoring, WebAudio synth, screenshot
  staging).
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with `vendor/makefun-game.ts`.
- `screenshots/` — four real renders of the game (the lakeside picnic
  mid-hunt, the harbour with a hint glowing, the night market, and the win
  screen with its best-streak stat).

## License

MIT — see `LICENSE`.

# Twin Harbors — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/abcdsys/spot-the-difference-twin-harbors/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/abcdsys/spot-the-difference-twin-harbors/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

Twin Harbors is a canvas spot-the-difference game with three procedurally drawn
scenes, 55 differences in total, streak scoring, and four difficulties up to
Expert. No image assets: every scene is painted with 2D canvas primitives.

## How to play

Compare the **Original** and **Altered** pictures and click a difference on
either one. Found differences are ringed in red on both pictures. A miss shows
a ripple and costs points. Find every dealt difference to win.

## Scenes

- **Harbor at Dawn** — lighthouse, sailboat, fishing boat, buoys and a pier at
  sunrise. 21 differences.
- **Night Market** — lanterns, food stalls, a steaming cart and string lights.
  16 differences.
- **Lakeside Picnic** — snow-capped mountain, lake, tent and picnic blanket.
  18 differences.

## Difficulties and scoring

| Difficulty | Differences dealt | Hints | Click radius |
| --- | --- | --- | --- |
| Easy | 5 | 3 | ×1.15 |
| Normal | 8 | 2 | ×1.0 |
| Hard | 11 | 1 | ×0.9 |
| Expert | 14 | 1 | ×0.8 |

- Each find scores **100 points**.
- Finds chained within 6 seconds build a **streak**: +20, +40, +60 … up to
  +100 bonus per find.
- A miss costs **25 points** (score floor 0) and resets the streak.
- The win screen shows time, final score, best streak and accuracy.
- Sound effects use WebAudio; the mute toggle is remembered.

## Run locally

```sh
node serve.ts        # serves game/ at http://localhost:8137/
```

Then open the URL in a browser. The game is fully static and works offline;
you can also open `game/index.html` through any static file server.

## Build the entry dossier

```sh
MAKEFUN_OUTPUT_DIR=/tmp/spotout node main.ts
```

This copies `game/` and `screenshots/` into the output directory and writes
`dossier.json` using the vendored make.fun game library.

## Competition

Entered in the make.fun spot-the-difference bounty:
https://make.fun/c/best-spot-the-difference-game-20261216-0400

make.fun home: https://make.fun/

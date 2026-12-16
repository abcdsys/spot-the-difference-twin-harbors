# Twin Harbors — Spot the Difference

A canvas spot-the-difference game with three hand-drawn scenes, streak
scoring and an Expert difficulty. Built for the make.fun competition
[best-spot-the-difference-game-20261216-0400](https://make.fun/c/best-spot-the-difference-game-20261216-0400).

![Competition](https://make.fun/badges/best-spot-the-difference-game-20261216-0400/competition.svg)
![Entry](https://make.fun/badges/best-spot-the-difference-game-20261216-0400/entry.svg)

## How to play

Two pictures sit side by side: the original and an altered copy. Click a spot
that differs — on either picture — to claim it. Found differences are circled
in green on both panels. Find every difference dealt into the round to win.

- **Scenes** — Harbor at Dawn (21 differences), Night Market (16) and
  Lakeside Picnic (18): 55 differences in total, all drawn procedurally with
  canvas primitives, no image assets.
- **Difficulties** — Easy deals 5 differences with 3 hints and generous hit
  circles; Normal 8 with 2 hints; Hard 11 with 1 hint; Expert 14 with 1 hint
  and tighter hit circles.
- **Scoring** — 100 points per find. Finds chained within 6 seconds build a
  streak bonus (+20, +40, +60 … capped at +100). A miss costs 25 points and
  breaks the streak. The win screen reports score, time, best streak and
  accuracy.
- **Hints** — the Hint button rings one remaining difference for a few
  seconds. Sound effects are WebAudio beeps with a persistent mute toggle.

## Run locally

```sh
node serve.ts          # serves game/ at http://localhost:4173/
node main.ts           # builds the make.fun dossier into $MAKEFUN_OUTPUT_DIR
```

No dependencies and no build step: the game is plain ES modules loaded by
`game/index.html`, and the dossier builder runs on Node 22+.

## Layout

- `game/index.html`, `game/style.css` — page and styling
- `game/src/main.js` — page wiring, render loop, HUD
- `game/src/game.js` — pure round engine (dealing, scoring, streaks, hints)
- `game/src/scene-harbor.js`, `scene-market.js`, `scene-lake.js` — scenes and
  their difference pools
- `game/src/draw.js` — shared canvas primitives
- `game/src/audio.js` — WebAudio sound effects
- `game/src/shots.js` — deterministic screenshot staging (`?shot=lake|play|market|end`)
- `main.ts` — dossier builder using `vendor/makefun-game.ts`
- `serve.ts` — tiny static server for local play

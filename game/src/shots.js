// Twin Harbors screenshot staging: ?shot=lake|play|market|end builds a
// deterministic mid-game state so the entry screenshots look like real play.

import { createGame, guess, useHint } from './game.js';
import { makeRng } from './draw.js';

// Fixed seeds keep every staged frame identical across loads.
const STAGES = {
  lake: { sceneId: 'lake', difficulty: 'normal', seed: 20261217, finds: 3, hint: false, finish: false },
  play: { sceneId: 'harbor', difficulty: 'hard', seed: 1123, finds: 5, hint: true, finish: false },
  market: { sceneId: 'market', difficulty: 'normal', seed: 777, finds: 4, hint: false, finish: false },
  end: { sceneId: 'harbor', difficulty: 'normal', seed: 4242, finds: 99, hint: false, finish: true },
};

export function shotName(search) {
  const params = new URLSearchParams(search || '');
  const name = params.get('shot');
  return name && Object.hasOwn(STAGES, name) ? name : null;
}

// Build the staged game for a shot name. `scenesById` maps scene id to scene.
// Returns { game, hintDiff, frozenElapsedMs } or null when the shot is unknown.
export function stageShot(name, scenesById) {
  const stage = STAGES[name];
  if (!stage) return null;
  const scene = scenesById[stage.sceneId];
  if (!scene) return null;

  const rng = makeRng(stage.seed);
  const start = 1_000_000;
  const game = createGame(scene, stage.difficulty, rng, start);

  // Play a scripted sequence: chained finds (for a visible streak), one miss
  // in the play shot, then the rest of the finds.
  let t = start;
  const targets = game.targets.slice();
  const findCount = Math.min(stage.finds, targets.length);
  for (let i = 0; i < findCount; i++) {
    t += i === 0 ? 4200 : 2600;
    guess(game, targets[i].x, targets[i].y, t);
    if (name === 'play' && i === 2) {
      t += 1500;
      guess(game, 480, 120, t); // a deliberate miss high in the sky
    }
  }

  let hintDiff = null;
  if (stage.hint) hintDiff = useHint(game, rng);

  const frozenElapsedMs = stage.finish ? 75400 : 48200;
  if (stage.finish) game.finishedAt = start + frozenElapsedMs;
  return { game, hintDiff, frozenElapsedMs };
}

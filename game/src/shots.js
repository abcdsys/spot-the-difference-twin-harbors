// Deterministic screenshot staging via ?shot=lake|play|market|end.
// Each stage builds a fixed round (seeded deal, fixed clock) so renders are stable.
import { createRound, click } from './game.js';
import { mulberry32 } from './draw.js';
import { scene as harbor } from './scene-harbor.js';
import { scene as market } from './scene-market.js';
import { scene as lake } from './scene-lake.js';

export const SHOT_NAMES = ['lake', 'play', 'market', 'end'];

export function shotFromUrl(search) {
  const name = new URLSearchParams(search).get('shot');
  return SHOT_NAMES.includes(name) ? name : null;
}

/** Click the centers of the first n dealt differences at fixed times. */
function preFind(state, n, startAt, stepMs) {
  for (let i = 0; i < n && i < state.dealt.length; i++) {
    const d = state.dealt[i];
    click(state, d.x, d.y, startAt + i * stepMs);
  }
}

/**
 * Build a staged round for a screenshot.
 * Returns { state, hintDiff, frozenNow, message }.
 */
export function stageShot(name) {
  if (name === 'lake') {
    const state = createRound(lake, 'normal', mulberry32(20261217), 0);
    preFind(state, 3, 4000, 3000);
    return { state, hintDiff: null, frozenNow: 47000, message: 'Found 3 of 8 — keep looking!' };
  }
  if (name === 'play') {
    const state = createRound(harbor, 'hard', mulberry32(777), 0);
    preFind(state, 4, 3000, 2500);
    const hintDiff = state.dealt.find((d) => !state.found.has(d.id)) ?? null;
    if (hintDiff) state.hintsLeft = Math.max(0, state.hintsLeft - 1);
    return { state, hintDiff, frozenNow: 38000, message: 'Streak x4! Hint ring shows one more.' };
  }
  if (name === 'market') {
    const state = createRound(market, 'normal', mulberry32(4242), 0);
    preFind(state, 2, 5000, 4000);
    return { state, hintDiff: null, frozenNow: 29000, message: 'Found 2 of 8 — the night market hides more.' };
  }
  // end: a completed harbor round with a clean win
  const state = createRound(harbor, 'normal', mulberry32(99), 0);
  preFind(state, state.dealt.length, 4000, 2600);
  return { state, hintDiff: null, frozenNow: state.finishedAt ?? 75000, message: 'All differences found!' };
}

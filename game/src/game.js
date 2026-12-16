// Round logic for Twin Harbors: which differences hide, what a click
// earns, when a hint may be spent, and how a finished hunt is rated.
//
// A round is a plain object main.js reads directly:
//   active     the differences hiding this round (subset of scene.diffs)
//   found      Set of found difference ids
//   foundOrder the found differences, in the order they fell
//   score / misses / combo / elapsed / hintsLeft / hintsUsed
//   status     'playing' until the last difference falls, then 'won'
//   hintTarget + hintUntil   the glowing hint, expiring at hintUntil (ms)
//   lastMiss   {x, y, at} of the latest miss, for the fading cross
// Time inside a round is main.js's business: it adds frame dt to
// round.elapsed while playing. guessAt/useHint take `now` in the
// performance.now() clock so combo and hint windows line up with it.

export const DIFFICULTIES = {
  easy: { name: 'Easy', count: 5, hints: 5, slack: 16, parPerDiff: 16 },
  normal: { name: 'Normal', count: 8, hints: 3, slack: 11, parPerDiff: 13 },
  hard: { name: 'Hard', count: 11, hints: 2, slack: 7, parPerDiff: 11 },
};

const BASE_POINTS = 100;
const MISS_PENALTY = 25;
const COMBO_WINDOW_MS = 6000;
const HINT_GLOW_MS = 2600;
const MAX_TIME_BONUS = 240;

/** mulberry32: tiny deterministic PRNG, one stream per seed. */
export function mulberry32(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The differences hiding this round: a seeded shuffle of the scene's pool. */
export function pickDifferences(scene, difficultyKey, seed) {
  const spec = DIFFICULTIES[difficultyKey] ?? DIFFICULTIES.normal;
  const pool = [...scene.diffs];
  const rng = mulberry32(seed);
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(spec.count, pool.length));
}

/** A fresh round on `scene` at the given difficulty, seeded for replay. */
export function createRound(scene, difficultyKey, seed) {
  const spec = DIFFICULTIES[difficultyKey] ?? DIFFICULTIES.normal;
  return {
    sceneId: scene.id,
    difficultyKey,
    active: pickDifferences(scene, difficultyKey, seed),
    found: new Set(),
    foundOrder: [],
    score: 0,
    misses: 0,
    combo: 0,
    lastHitAt: Number.NEGATIVE_INFINITY,
    hintsLeft: spec.hints,
    hintsUsed: 0,
    elapsed: 0,
    status: 'playing',
    hintTarget: null,
    hintUntil: 0,
    lastMiss: null,
  };
}

/** How many differences are still hiding. */
export function remainingCount(round) {
  return round.active.length - round.found.size;
}

/** Click tolerance for a difference: its drawn radius plus difficulty slack. */
export function hitRadius(round, diff) {
  const spec = DIFFICULTIES[round.difficultyKey] ?? DIFFICULTIES.normal;
  return diff.r + spec.slack;
}

/** Extra points a find earns for extending a combo streak. */
export function comboBonus(combo) {
  if (combo < 2) return 0;
  return Math.min(150, (combo - 1) * 25);
}

function nearestWithin(round, x, y, pool) {
  let best = null;
  let bestDist = Number.POSITIVE_INFINITY;
  for (const diff of pool) {
    const dist = Math.hypot(diff.x - x, diff.y - y);
    if (dist <= hitRadius(round, diff) && dist < bestDist) {
      best = diff;
      bestDist = dist;
    }
  }
  return best;
}

function timeBonus(round) {
  const spec = DIFFICULTIES[round.difficultyKey] ?? DIFFICULTIES.normal;
  const par = round.active.length * spec.parPerDiff;
  return Math.max(0, Math.min(MAX_TIME_BONUS, Math.round((par - round.elapsed) * 2)));
}

/**
 * Judge one click at picture-space (x, y).
 * Returns {result:'found', diff, combo, points} on a find,
 * {result:'already', diff} on a repeat click, {result:'miss'} on a
 * miss, and {result:'ignored'} when the round is not in play.
 */
export function guessAt(round, x, y, now) {
  if (round.status !== 'playing') return { result: 'ignored' };
  const hiding = round.active.filter((diff) => !round.found.has(diff.id));
  const hit = nearestWithin(round, x, y, hiding);
  if (hit === null) {
    const repeat = nearestWithin(
      round,
      x,
      y,
      round.active.filter((diff) => round.found.has(diff.id)),
    );
    if (repeat !== null) return { result: 'already', diff: repeat };
    round.misses += 1;
    round.combo = 0;
    round.score = Math.max(0, round.score - MISS_PENALTY);
    round.lastMiss = { x, y, at: now };
    return { result: 'miss' };
  }
  round.combo = now - round.lastHitAt <= COMBO_WINDOW_MS ? round.combo + 1 : 1;
  round.lastHitAt = now;
  const points = BASE_POINTS + comboBonus(round.combo);
  round.score += points;
  round.found.add(hit.id);
  round.foundOrder.push(hit);
  if (round.hintTarget !== null && round.hintTarget.id === hit.id) {
    round.hintTarget = null;
    round.hintUntil = 0;
  }
  if (remainingCount(round) === 0) {
    round.status = 'won';
    round.score += timeBonus(round);
  }
  return { result: 'found', diff: hit, combo: round.combo, points };
}

/**
 * Spend a hint: pick a hiding difference at random and make it glow.
 * Returns the chosen difference, or null when no hint can be spent.
 */
export function useHint(round, now, random = Math.random) {
  if (round.status !== 'playing' || round.hintsLeft <= 0) return null;
  const hiding = round.active.filter((diff) => !round.found.has(diff.id));
  if (hiding.length === 0) return null;
  const index = Math.min(hiding.length - 1, Math.floor(random() * hiding.length));
  const target = hiding[index];
  round.hintsLeft -= 1;
  round.hintsUsed += 1;
  round.hintTarget = target;
  round.hintUntil = now + HINT_GLOW_MS;
  return target;
}

/** 1–3 stars for a finished round, weighing pace, hints and misses. */
export function starRating(round) {
  const spec = DIFFICULTIES[round.difficultyKey] ?? DIFFICULTIES.normal;
  const par = round.active.length * spec.parPerDiff;
  if (round.elapsed <= par && round.hintsUsed === 0 && round.misses <= 2) return 3;
  if (round.elapsed <= par * 1.8 && round.hintsUsed <= 1 && round.misses <= 6) return 2;
  return 1;
}

/** Seconds as m:ss, for the HUD clock and the results card. */
export function formatTime(seconds) {
  const total = Math.floor(Math.max(0, seconds));
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return `${minutes}:${String(rest).padStart(2, '0')}`;
}

// Round state and rules for Twin Harbors: which differences are in play,
// what a guess does, hints, scoring and the win rating.

export const DIFFICULTIES = {
  easy: { name: 'Easy', count: 5, radius: 38, hints: 4 },
  normal: { name: 'Normal', count: 8, radius: 31, hints: 3 },
  hard: { name: 'Hard', count: 11, radius: 25, hints: 2 },
};

/** A small deterministic random generator, so a seed always deals one round. */
export function mulberry32(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The differences a round hides: a seeded shuffle, cut to the difficulty. */
export function pickDifferences(scene, difficultyKey, seed) {
  const difficulty = DIFFICULTIES[difficultyKey];
  const pool = [...scene.diffs];
  const random = mulberry32(seed);
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(difficulty.count, pool.length));
}

/** A fresh round: nothing found, the clock at zero, hints full. */
export function createRound(scene, difficultyKey, seed) {
  const difficulty = DIFFICULTIES[difficultyKey];
  return {
    scene,
    difficultyKey,
    difficulty,
    seed,
    active: pickDifferences(scene, difficultyKey, seed),
    found: new Set(),
    foundOrder: [],
    misses: 0,
    guesses: 0,
    hintsLeft: difficulty.hints,
    hintsUsed: 0,
    score: 0,
    combo: 0,
    bestCombo: 0,
    elapsed: 0,
    status: 'playing',
    hintTarget: null,
    hintUntil: 0,
    lastMiss: null,
    lastFoundAt: 0,
  };
}

/** How many differences are still hiding. */
export function remainingCount(round) {
  return round.active.length - round.found.size;
}

/** The hit radius for one difference at this difficulty. */
export function hitRadius(round, diff) {
  return Math.max(16, round.difficulty.radius * (diff.r / 30));
}

/**
 * A guess at picture coordinates x, y. Returns 'found' with the difference,
 * 'already' when it lands on one already found, or 'miss'.
 */
export function guessAt(round, x, y, now) {
  if (round.status !== 'playing') return { result: 'over' };
  round.guesses += 1;
  let nearest = null;
  let nearestDistance = Infinity;
  for (const diff of round.active) {
    const distance = Math.hypot(x - diff.x, y - diff.y);
    if (distance <= hitRadius(round, diff) && distance < nearestDistance) {
      nearest = diff;
      nearestDistance = distance;
    }
  }
  if (nearest === null) {
    round.misses += 1;
    round.combo = 0;
    round.score = Math.max(0, round.score - 15);
    round.lastMiss = { x, y, at: now };
    return { result: 'miss' };
  }
  if (round.found.has(nearest.id)) return { result: 'already', diff: nearest };
  round.found.add(nearest.id);
  round.foundOrder.push(nearest);
  round.combo += 1;
  round.bestCombo = Math.max(round.bestCombo, round.combo);
  const points = 100 + comboBonus(round.combo);
  round.score += points;
  round.lastFoundAt = now;
  if (round.hintTarget && round.hintTarget.id === nearest.id) round.hintTarget = null;
  if (round.found.size === round.active.length) {
    round.status = 'won';
    round.score += Math.max(0, 300 - Math.floor(round.elapsed) * 2);
    round.score += round.hintsLeft * 25;
  }
  return { result: 'found', diff: nearest, points, combo: round.combo };
}

/**
 * Extra points for a streak of finds with no miss between them: the second
 * find in a row earns +10, the third +20, capped at +50 from the sixth on,
 * so a clean sweep is worth visibly more than a scattered one.
 */
export function comboBonus(combo) {
  if (combo < 2) return 0;
  return Math.min(50, (combo - 1) * 10);
}

/**
 * Spend a hint: pick a random unfound difference and glow around it for a
 * moment. Returns the difference, or null when no hints remain.
 */
export function useHint(round, now, random) {
  if (round.status !== 'playing' || round.hintsLeft <= 0) return null;
  const hiding = round.active.filter((diff) => !round.found.has(diff.id));
  if (hiding.length === 0) return null;
  const target = hiding[Math.floor(random() * hiding.length)];
  round.hintsLeft -= 1;
  round.hintsUsed += 1;
  round.score = Math.max(0, round.score - 30);
  round.hintTarget = target;
  round.hintUntil = now + 1600;
  return target;
}

/** The win rating: 3 stars for a clean sweep, 1 for a long, hint-heavy hunt. */
export function starRating(round) {
  let stars = 3;
  if (round.misses >= 4 || round.hintsUsed >= 2 || round.elapsed > 240) stars = 2;
  if (round.misses >= 9 || round.hintsUsed >= 3 || round.elapsed > 420) stars = 1;
  return stars;
}

/** Seconds as m:ss for the clock. */
export function formatTime(seconds) {
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

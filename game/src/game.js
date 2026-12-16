// Twin Harbors engine: pure round logic with no DOM access, so the same
// module runs in the browser page and in the Node test script.

export const WORLD = { width: 960, height: 600 };

export const DIFFICULTIES = {
  easy: { key: 'easy', label: 'Easy', count: 5, hints: 3, radius: 1.15 },
  normal: { key: 'normal', label: 'Normal', count: 8, hints: 2, radius: 1.0 },
  hard: { key: 'hard', label: 'Hard', count: 11, hints: 1, radius: 0.9 },
  expert: { key: 'expert', label: 'Expert', count: 14, hints: 1, radius: 0.8 },
};

export const BASE_POINTS = 100;
export const MISS_PENALTY = 25;
export const STREAK_WINDOW_MS = 6000;
export const STREAK_STEP = 20;
export const STREAK_BONUS_CAP = 100;

// Fisher-Yates shuffle driven by the caller's rng (Math.random in the page,
// a seeded rng in tests and screenshot staging).
export function shuffled(items, rng) {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Deal a round: pick `count` differences from the scene's pool.
export function dealTargets(scene, difficulty, rng) {
  const pool = shuffled(scene.differences, rng);
  return pool.slice(0, Math.min(difficulty.count, pool.length));
}

export function createGame(scene, difficultyKey, rng, nowMs) {
  const difficulty = DIFFICULTIES[difficultyKey] || DIFFICULTIES.normal;
  const random = rng || Math.random;
  return {
    scene,
    difficulty,
    targets: dealTargets(scene, difficulty, random),
    found: new Set(),
    score: 0,
    chain: 0,
    bestStreak: 0,
    clicks: 0,
    hintsLeft: difficulty.hints,
    startedAt: nowMs || 0,
    lastFindAt: null,
    finishedAt: null,
  };
}

export function isFinished(game) {
  return game.found.size >= game.targets.length;
}

export function remaining(game) {
  return game.targets.filter((d) => !game.found.has(d.id));
}

// The nearest unfound target whose hit circle covers (x, y), or null.
export function targetAt(game, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const d of game.targets) {
    if (game.found.has(d.id)) continue;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r * game.difficulty.radius && dist < bestDist) {
      best = d;
      bestDist = dist;
    }
  }
  return best;
}

// True when (x, y) lands on an already-found target (a wasted click that
// should not count as a miss).
export function foundAt(game, x, y) {
  for (const d of game.targets) {
    if (!game.found.has(d.id)) continue;
    if (Math.hypot(x - d.x, y - d.y) <= d.r * game.difficulty.radius) return d;
  }
  return null;
}

// How close a miss came: the nearest unfound target within 1.6x its hit
// radius, so the page can say "you're warm" instead of a flat miss.
export function nearMiss(game, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const d of game.targets) {
    if (game.found.has(d.id)) continue;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r * game.difficulty.radius * 1.6 && dist < bestDist) {
      best = d;
      bestDist = dist;
    }
  }
  return best;
}

// Register a guess. Returns { result, diff, points, bonus, close } where
// result is 'hit', 'miss', 'already' or 'done'; close marks a warm miss.
export function guess(game, x, y, nowMs) {
  if (isFinished(game)) return { result: 'done', diff: null, points: 0, bonus: 0, close: false };
  const already = foundAt(game, x, y);
  if (already) return { result: 'already', diff: already, points: 0, bonus: 0, close: false };

  game.clicks += 1;
  const hit = targetAt(game, x, y);
  if (!hit) {
    game.score = Math.max(0, game.score - MISS_PENALTY);
    game.chain = 0;
    return { result: 'miss', diff: null, points: -MISS_PENALTY, bonus: 0, close: nearMiss(game, x, y) !== null };
  }

  const chained = game.lastFindAt !== null && nowMs - game.lastFindAt <= STREAK_WINDOW_MS;
  game.chain = chained ? game.chain + 1 : 1;
  game.bestStreak = Math.max(game.bestStreak, game.chain);
  const bonus = Math.min(STREAK_BONUS_CAP, (game.chain - 1) * STREAK_STEP);
  const points = BASE_POINTS + bonus;
  game.score += points;
  game.found.add(hit.id);
  game.lastFindAt = nowMs;
  if (isFinished(game)) game.finishedAt = nowMs;
  return { result: 'hit', diff: hit, points, bonus, close: false };
}

// Spend a hint: returns one unfound target to highlight, or null when no
// hints remain or the round is over.
export function useHint(game, rng) {
  if (isFinished(game) || game.hintsLeft <= 0) return null;
  const left = remaining(game);
  if (left.length === 0) return null;
  game.hintsLeft -= 1;
  const random = rng || Math.random;
  return left[Math.floor(random() * left.length)];
}

export function accuracy(game) {
  if (game.clicks === 0) return 1;
  return game.found.size / game.clicks;
}

export function elapsedMs(game, nowMs) {
  const end = game.finishedAt !== null ? game.finishedAt : nowMs;
  return Math.max(0, end - game.startedAt);
}

export function formatTime(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export function summary(game, nowMs) {
  return {
    score: game.score,
    timeMs: elapsedMs(game, nowMs),
    timeText: formatTime(elapsedMs(game, nowMs)),
    bestStreak: game.bestStreak,
    accuracy: accuracy(game),
    found: game.found.size,
    total: game.targets.length,
    clicks: game.clicks,
  };
}

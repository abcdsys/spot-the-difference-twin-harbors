// Twin Harbors game engine: pure logic, no DOM, so it can be unit-tested in Node.

export const DIFFICULTIES = {
  easy: { key: 'easy', label: 'Easy', count: 5, hints: 3, radius: 1.15 },
  normal: { key: 'normal', label: 'Normal', count: 8, hints: 2, radius: 1.0 },
  hard: { key: 'hard', label: 'Hard', count: 11, hints: 1, radius: 0.9 },
  expert: { key: 'expert', label: 'Expert', count: 14, hints: 1, radius: 0.8 },
};

export const FIND_POINTS = 100;
export const MISS_PENALTY = 25;
export const STREAK_STEP = 20;
export const STREAK_CAP = 100;
export const STREAK_WINDOW_MS = 6000;
/** A miss within this multiple of a hit radius counts as a near miss ("so close"). */
export const NEAR_MISS_FACTOR = 2;

/** Bonus for a find that extends the streak to `streak` (1 = first find, no bonus). */
export function streakBonus(streak) {
  if (streak <= 1) return 0;
  return Math.min(STREAK_CAP, (streak - 1) * STREAK_STEP);
}

/** Fisher-Yates shuffle copy using the given rng (returns [0,1)). */
export function shuffled(items, rng) {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Start a round: deal `difficulty.count` differences from the scene's pool.
 * scene: { key, name, differences: [{id,x,y,r,label}], draw(ctx, alteredIds) }
 */
export function createRound(scene, difficultyKey, rng = Math.random, now = 0) {
  const difficulty = DIFFICULTIES[difficultyKey];
  if (!difficulty) throw new Error(`unknown difficulty: ${difficultyKey}`);
  const dealt = shuffled(scene.differences, rng).slice(0, difficulty.count);
  return {
    scene,
    difficulty,
    dealt,
    dealtIds: new Set(dealt.map((d) => d.id)),
    found: new Set(),
    score: 0,
    streak: 0,
    bestStreak: 0,
    lastFindAt: null,
    clicks: 0,
    finds: 0,
    hintsLeft: difficulty.hints,
    startedAt: now,
    finishedAt: null,
    won: false,
  };
}

export function isWon(state) {
  return state.found.size === state.dealt.length;
}

/** The dealt difference whose (scaled) hit circle contains (x,y), nearest first, or null. */
export function hitTest(state, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const d of state.dealt) {
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r * state.difficulty.radius && dist < bestDist) {
      best = d;
      bestDist = dist;
    }
  }
  return best;
}

/**
 * Register a click at logical (x, y) at time `now` (ms).
 * Returns { result: 'find'|'miss'|'already'|'ignored', diff?, gained?, bonus? }.
 */
export function click(state, x, y, now) {
  if (state.won) return { result: 'ignored' };
  const diff = hitTest(state, x, y);
  if (diff && state.found.has(diff.id)) {
    return { result: 'already', diff };
  }
  state.clicks++;
  if (!diff) {
    state.score = Math.max(0, state.score - MISS_PENALTY);
    state.streak = 0;
    state.lastFindAt = null;
    // Near-miss feedback: the click landed just outside an unfound difference's
    // hit circle (within twice its radius), so the UI can say "so close".
    let nearDiff = null;
    let nearDist = Infinity;
    for (const d of state.dealt) {
      if (state.found.has(d.id)) continue;
      const dist = Math.hypot(x - d.x, y - d.y);
      if (dist <= d.r * state.difficulty.radius * NEAR_MISS_FACTOR && dist < nearDist) {
        nearDiff = d;
        nearDist = dist;
      }
    }
    return { result: 'miss', gained: -MISS_PENALTY, near: nearDiff !== null, nearDiff };
  }
  const chained = state.lastFindAt !== null && now - state.lastFindAt <= STREAK_WINDOW_MS;
  state.streak = chained ? state.streak + 1 : 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  state.lastFindAt = now;
  const bonus = streakBonus(state.streak);
  const gained = FIND_POINTS + bonus;
  state.score += gained;
  state.finds++;
  state.found.add(diff.id);
  if (isWon(state)) {
    state.won = true;
    state.finishedAt = now;
  }
  return { result: 'find', diff, gained, bonus, streak: state.streak };
}

/** Spend a hint: returns one unfound dealt difference, or null when none left / none unfound. */
export function useHint(state, rng = Math.random) {
  if (state.won || state.hintsLeft <= 0) return null;
  const unfound = state.dealt.filter((d) => !state.found.has(d.id));
  if (unfound.length === 0) return null;
  state.hintsLeft--;
  return unfound[Math.floor(rng() * unfound.length)];
}

/** Accuracy as finds / counted clicks (0 when no clicks yet). */
export function accuracy(state) {
  return state.clicks === 0 ? 0 : state.finds / state.clicks;
}

export function elapsedMs(state, now) {
  return (state.finishedAt ?? now) - state.startedAt;
}

export function formatTime(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

// Local progress for Twin Harbors: best score and fastest clear per scene
// and difficulty, kept in localStorage so a returning player can chase
// their own records. Storage failures (private mode, file:// quirks) are
// swallowed: records are a nicety, never a requirement to play.

const STORAGE_KEY = 'twin-harbors-progress-v1';

function emptyProgress() {
  return { records: {}, clears: 0, totalFound: 0 };
}

function loadProgress() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyProgress();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return emptyProgress();
    return {
      records: parsed.records && typeof parsed.records === 'object' ? parsed.records : {},
      clears: Number.isFinite(parsed.clears) ? parsed.clears : 0,
      totalFound: Number.isFinite(parsed.totalFound) ? parsed.totalFound : 0,
    };
  } catch {
    return emptyProgress();
  }
}

function saveProgress(progress) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // A full or blocked store just means records do not persist.
  }
}

function recordKey(sceneId, difficultyKey) {
  return `${sceneId}:${difficultyKey}`;
}

/**
 * The stored record for one scene at one difficulty:
 * { bestScore, bestTime, stars } or null when never cleared.
 */
export function bestRecord(sceneId, difficultyKey) {
  const progress = loadProgress();
  const record = progress.records[recordKey(sceneId, difficultyKey)];
  if (!record || typeof record !== 'object') return null;
  return {
    bestScore: Number.isFinite(record.bestScore) ? record.bestScore : 0,
    bestTime: Number.isFinite(record.bestTime) ? record.bestTime : null,
    stars: Number.isFinite(record.stars) ? record.stars : 0,
  };
}

/**
 * File a finished round. Returns what improved so the win panel can say
 * "new best" honestly: { newBestScore, newBestTime, record }.
 */
export function recordClear(sceneId, difficultyKey, score, seconds, stars) {
  const progress = loadProgress();
  const key = recordKey(sceneId, difficultyKey);
  const previous = progress.records[key] ?? {};
  const newBestScore = !Number.isFinite(previous.bestScore) || score > previous.bestScore;
  const newBestTime = !Number.isFinite(previous.bestTime) || seconds < previous.bestTime;
  progress.records[key] = {
    bestScore: newBestScore ? score : previous.bestScore,
    bestTime: newBestTime ? Math.round(seconds) : previous.bestTime,
    stars: Math.max(Number.isFinite(previous.stars) ? previous.stars : 0, stars),
  };
  progress.clears += 1;
  saveProgress(progress);
  return { newBestScore, newBestTime, record: progress.records[key] };
}

/** Count one found difference toward the lifetime total. */
export function countFound() {
  const progress = loadProgress();
  progress.totalFound += 1;
  saveProgress(progress);
  return progress.totalFound;
}

/** Lifetime totals for the start panel: clears and differences found. */
export function lifetimeTotals() {
  const progress = loadProgress();
  return { clears: progress.clears, totalFound: progress.totalFound };
}

/** Stars earned across every scene and difficulty, out of 18. */
export function totalStars() {
  const progress = loadProgress();
  return Object.values(progress.records).reduce(
    (sum, record) => sum + (Number.isFinite(record?.stars) ? record.stars : 0),
    0,
  );
}

/** A short human line for a record, e.g. "Best 1,240 · 1:36 · ★★☆". */
export function describeRecord(record) {
  if (!record) return 'No clear yet — set the first record.';
  const minutes = Math.floor((record.bestTime ?? 0) / 60);
  const seconds = String((record.bestTime ?? 0) % 60).padStart(2, '0');
  const stars = '★'.repeat(record.stars) + '☆'.repeat(Math.max(0, 3 - record.stars));
  return `Best ${record.bestScore.toLocaleString('en-US')} · ${minutes}:${seconds} · ${stars}`;
}

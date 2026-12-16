// Twin Harbors boot and play: renders both pictures every frame, turns
// clicks and key presses into guesses, and keeps the HUD honest.

import { HARBOR_SCENE } from './scene-harbor.js';
import { MARKET_SCENE } from './scene-market.js';
import {
  DIFFICULTIES, createRound, guessAt, useHint, remainingCount,
  starRating, formatTime,
} from './game.js';
import { playFound, playMiss, playHint, playWin, playClick, playPause, toggleMuted, isMuted } from './audio.js';
import { stageShot } from './shots.js';
import { burstAt, missRippleAt, floatLabel, clearEffects, drawEffects } from './effects.js';
import { bestRecord, recordClear, countFound, describeRecord } from './progress.js';

const SCENES = { harbor: HARBOR_SCENE, market: MARKET_SCENE };
const EMPTY_SET = new Set();
const CONFETTI_COLOURS = ['#ef476f', '#ffd60a', '#2ec4b6', '#4ea8de', '#ff8c69', '#b388ff'];

const canvasLeft = document.getElementById('pictureLeft');
const canvasRight = document.getElementById('pictureRight');
const ctxLeft = canvasLeft.getContext('2d');
const ctxRight = canvasRight.getContext('2d');
const timerEl = document.getElementById('timer');
const scoreEl = document.getElementById('score');
const remainingEl = document.getElementById('remaining');
const dotsEl = document.getElementById('dots');
const chipsEl = document.getElementById('chips');
const hintBtn = document.getElementById('hintBtn');
const hintCountEl = document.getElementById('hintCount');
const statusEl = document.getElementById('status');
const startOverlay = document.getElementById('startOverlay');
const winOverlay = document.getElementById('winOverlay');

let scene = HARBOR_SCENE;
let difficultyKey = 'normal';
let round = createRound(scene, difficultyKey, 20261216);
let screen = 'start';
let paused = false;
let frozenClock = false;
let foundAt = new Map();
let confetti = [];
let winShownAt = 0;
const cursor = { picture: 1, x: 320, y: 240, visible: false };

/** Ease-out-back for the marker pop. */
function popScale(ageMs) {
  const t = Math.min(1, ageMs / 280);
  const c = 1.70158;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
}

/** One found marker: a coral ring with a white halo and its order number. */
function drawMarker(ctx, diff, order, now) {
  const age = now - (foundAt.get(diff.id) ?? now);
  const scale = popScale(Math.max(0, age));
  const radius = diff.r * 0.95 * scale;
  ctx.save();
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.95)';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = '#ef476f';
  ctx.lineWidth = 3.6;
  ctx.stroke();
  const badgeX = diff.x + radius * 0.72;
  const badgeY = diff.y - radius * 0.72;
  ctx.beginPath();
  ctx.arc(badgeX, badgeY, 10.5, 0, Math.PI * 2);
  ctx.fillStyle = '#ef476f';
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(order), badgeX, badgeY + 0.5);
  ctx.restore();
}

/** The pulsing ring a hint leaves around its difference. */
function drawHintRing(ctx, diff, now) {
  const pulse = (now % 1150) / 1150;
  const radius = diff.r + 34 * (1 - pulse) + 4;
  ctx.save();
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, radius, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(255, 214, 90, ${0.16 * (1 - pulse)})`;
  ctx.fill();
  ctx.setLineDash([9, 7]);
  ctx.strokeStyle = `rgba(255, 183, 3, ${1 - pulse * 0.45})`;
  ctx.lineWidth = 3.4;
  ctx.stroke();
  ctx.restore();
}

/** The fading cross a miss leaves behind. */
function drawMissRipple(ctx, miss, now) {
  const age = Math.max(0, now - miss.at);
  if (age > 520) return;
  const t = age / 520;
  ctx.save();
  ctx.globalAlpha = 1 - t;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(miss.x, miss.y, 6 + t * 18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#ef476f';
  ctx.lineWidth = 2.6;
  const arm = 7;
  ctx.beginPath();
  ctx.moveTo(miss.x - arm, miss.y - arm);
  ctx.lineTo(miss.x + arm, miss.y + arm);
  ctx.moveTo(miss.x + arm, miss.y - arm);
  ctx.lineTo(miss.x - arm, miss.y + arm);
  ctx.stroke();
  ctx.restore();
}

/** The keyboard player's ring cursor. */
function drawCursor(ctx) {
  if (!cursor.visible) return;
  ctx.save();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.arc(cursor.x, cursor.y, 17, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#ffb703';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(cursor.x, cursor.y, 17, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  for (const [dx, dy] of [[0, -24], [0, 24], [-24, 0], [24, 0]]) {
    ctx.moveTo(cursor.x + dx * 0.72, cursor.y + dy * 0.72);
    ctx.lineTo(cursor.x + dx, cursor.y + dy);
  }
  ctx.stroke();
  ctx.restore();
}

/** Confetti pieces for the win, stepped and drawn on both pictures. */
function spawnConfetti() {
  confetti = [];
  for (let i = 0; i < 130; i += 1) {
    confetti.push({
      x: Math.random() * 640,
      y: -20 - Math.random() * 180,
      vx: (Math.random() - 0.5) * 46,
      vy: 62 + Math.random() * 88,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 7,
      w: 6 + Math.random() * 6,
      h: 4 + Math.random() * 5,
      colour: CONFETTI_COLOURS[i % CONFETTI_COLOURS.length],
    });
  }
}

function stepConfetti(ctx, dt) {
  for (const piece of confetti) {
    piece.x += piece.vx * dt;
    piece.y += piece.vy * dt;
    piece.rot += piece.vr * dt;
    if (piece.y > 500) piece.y = -14;
    ctx.save();
    ctx.translate(piece.x, piece.y);
    ctx.rotate(piece.rot);
    ctx.fillStyle = piece.colour;
    ctx.fillRect(-piece.w / 2, -piece.h / 2, piece.w, piece.h);
    ctx.restore();
  }
}

/** Draw one picture: the scene, then markers, hint, ripple and cursor. */
function drawPicture(ctx, changed, now, t, dt) {
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  scene.draw(ctx, changed ? new Set(round.active.map((d) => d.id)) : EMPTY_SET, t);
  round.foundOrder.forEach((diff, index) => drawMarker(ctx, diff, index + 1, now));
  if (round.hintTarget && now < round.hintUntil) drawHintRing(ctx, round.hintTarget, now);
  if (round.lastMiss) drawMissRipple(ctx, round.lastMiss, now);
  if ((changed && cursor.picture === 1) || (!changed && cursor.picture === 0)) drawCursor(ctx);
  drawEffects(ctx, dt);
  if (screen === 'won') stepConfetti(ctx, dt);
  if (paused && screen === 'playing') drawPausedVeil(ctx);
}

/** A soft veil and label while the round is paused. */
function drawPausedVeil(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 32, 39, 0.45)';
  ctx.fillRect(0, 0, 640, 480);
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 30px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Paused', 320, 228);
  ctx.font = '600 14px "Segoe UI", Arial, sans-serif';
  ctx.fillStyle = '#9fd8d2';
  ctx.fillText('Press P or the Pause button to keep hunting', 320, 258);
  ctx.restore();
}

/** Refresh every HUD number, dot and chip from the round. */
function updateHud() {
  remainingEl.textContent = String(remainingCount(round));
  scoreEl.textContent = String(round.score);
  timerEl.textContent = formatTime(round.elapsed);
  hintCountEl.textContent = String(round.hintsLeft);
  hintBtn.disabled = round.hintsLeft <= 0 || screen !== 'playing';
  dotsEl.innerHTML = round.active
    .map((diff) => `<span class="dot${round.found.has(diff.id) ? ' found' : ''}"></span>`)
    .join('');
  if (round.foundOrder.length === 0) {
    chipsEl.innerHTML = '<span class="chip chip-empty">Nothing yet — click a difference in either picture</span>';
  } else {
    chipsEl.innerHTML = round.foundOrder
      .map((diff, index) => `<span class="chip"><b>${index + 1}</b>${diff.label}</span>`)
      .join('');
  }
}

/** Show the stored record for the current scene and difficulty. */
function refreshRecordLine() {
  const line = document.getElementById('recordLine');
  if (!line) return;
  line.textContent = `${scene.name} · ${DIFFICULTIES[difficultyKey].name} — ${describeRecord(bestRecord(scene.id, difficultyKey))}`;
}

/** Start a fresh round of the current scene and difficulty. */
function newRound(seed) {
  round = createRound(scene, difficultyKey, seed ?? (Date.now() % 2147483647));
  foundAt = new Map();
  confetti = [];
  paused = false;
  clearEffects();
  const pauseButton = document.getElementById('pauseBtn');
  if (pauseButton) pauseButton.textContent = 'Pause';
  screen = 'playing';
  startOverlay.classList.add('overlay-hidden');
  winOverlay.classList.add('overlay-hidden');
  document.getElementById('sceneNameLeft').textContent = scene.name;
  refreshRecordLine();
  updateHud();
  statusEl.textContent = `New round: find ${round.active.length} differences in ${scene.name}.`;
}

/** Show the win panel with stars and the round's numbers. */
function showWin() {
  screen = 'won';
  winShownAt = performance.now();
  spawnConfetti();
  playWin();
  const stars = starRating(round);
  const filed = recordClear(scene.id, difficultyKey, round.score, round.elapsed, stars);
  const recordLine = document.getElementById('winRecord');
  if (recordLine) {
    const flags = [
      filed.newBestScore ? 'New best score' : null,
      filed.newBestTime ? 'Fastest clear yet' : null,
    ].filter(Boolean);
    recordLine.textContent = flags.length > 0
      ? `${flags.join(' · ')} — ${describeRecord(filed.record)}`
      : describeRecord(filed.record);
  }
  document.getElementById('winStars').innerHTML =
    '★'.repeat(stars) + `<span class="dim">${'★'.repeat(3 - stars)}</span>`;
  document.getElementById('winTitle').textContent =
    scene.id === 'harbor' ? 'Harbor cleared!' : 'Market mastered!';
  document.getElementById('winStats').innerHTML = `
    <div><dt>Time</dt><dd>${formatTime(round.elapsed)}</dd></div>
    <div><dt>Score</dt><dd>${round.score}</dd></div>
    <div><dt>Misses</dt><dd>${round.misses}</dd></div>
    <div><dt>Hints used</dt><dd>${round.hintsUsed}</dd></div>`;
  winOverlay.classList.remove('overlay-hidden');
  statusEl.textContent = `You found every difference in ${formatTime(round.elapsed)}. Score ${round.score}.`;
  updateHud();
}

/** One guess from a click or the keyboard ring. */
function handleGuess(x, y) {
  if (screen !== 'playing' || paused) return;
  const now = performance.now();
  const outcome = guessAt(round, x, y, now);
  if (outcome.result === 'found') {
    foundAt.set(outcome.diff.id, now);
    playFound(outcome.combo);
    burstAt(outcome.diff.x, outcome.diff.y, 1 + Math.min(0.6, outcome.combo * 0.12));
    floatLabel(outcome.diff.x, outcome.diff.y - 14, `+${outcome.points}`, outcome.combo >= 3 ? '#ff8c69' : '#ffd60a');
    if (outcome.combo >= 3) floatLabel(outcome.diff.x, outcome.diff.y + 16, `${outcome.combo} in a row`, '#2ec4b6');
    countFound();
    statusEl.textContent = `Found: ${outcome.diff.label}. ${remainingCount(round)} to find.`;
    updateHud();
    if (round.status === 'won') {
      window.setTimeout(showWin, frozenClock ? 0 : 680);
    }
  } else if (outcome.result === 'miss') {
    playMiss();
    missRippleAt(x, y);
    statusEl.textContent = 'Not there. Keep looking.';
    updateHud();
  }
}

/** Pause or resume the hunt; the clock stops with the pictures. */
function togglePause() {
  if (screen !== 'playing') return;
  paused = !paused;
  const button = document.getElementById('pauseBtn');
  if (button) button.textContent = paused ? 'Resume' : 'Pause';
  statusEl.textContent = paused ? 'Paused.' : 'Hunting again.';
  playPause(paused);
}

/** Spend a hint on a random hiding difference. */
function handleHint() {
  if (screen !== 'playing') return;
  const target = useHint(round, performance.now(), Math.random);
  if (target !== null) {
    playHint();
    statusEl.textContent = 'A hint glows around one hiding difference.';
    updateHud();
  }
}

/** Canvas click coordinates in picture space. */
function picturePoint(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * 640,
    y: (event.clientY - rect.top) / rect.height * 480,
  };
}

canvasLeft.addEventListener('click', (event) => {
  const point = picturePoint(event, canvasLeft);
  cursor.picture = 0;
  handleGuess(point.x, point.y);
});
canvasRight.addEventListener('click', (event) => {
  const point = picturePoint(event, canvasRight);
  cursor.picture = 1;
  handleGuess(point.x, point.y);
});

hintBtn.addEventListener('click', handleHint);
document.getElementById('pauseBtn').addEventListener('click', togglePause);
document.getElementById('restartBtn').addEventListener('click', () => { playClick(); newRound(); });
document.getElementById('soundBtn').addEventListener('click', (event) => {
  event.currentTarget.textContent = toggleMuted() ? 'Sound off' : 'Sound on';
});
document.getElementById('startBtn').addEventListener('click', () => { playClick(); newRound(); });
document.getElementById('againBtn').addEventListener('click', () => { playClick(); newRound(); });
document.getElementById('nextSceneBtn').addEventListener('click', () => {
  playClick();
  switchScene(scene.id === 'harbor' ? 'market' : 'harbor');
});

function switchScene(sceneId) {
  scene = SCENES[sceneId];
  document.querySelectorAll('.scene-tab').forEach((tab) => {
    tab.classList.toggle('is-active', tab.dataset.scene === sceneId);
  });
  newRound();
}

document.querySelectorAll('.scene-tab').forEach((tab) => {
  tab.addEventListener('click', () => { playClick(); switchScene(tab.dataset.scene); });
});
document.querySelectorAll('.difficulty button').forEach((button) => {
  button.addEventListener('click', () => {
    difficultyKey = button.dataset.difficulty;
    document.querySelectorAll('.difficulty button').forEach((other) => {
      other.classList.toggle('is-active', other === button);
    });
    playClick();
    newRound();
  });
});

window.addEventListener('keydown', (event) => {
  const step = event.shiftKey ? 3 : 11;
  if (event.key === 'ArrowLeft') { cursor.x = Math.max(8, cursor.x - step); cursor.visible = true; event.preventDefault(); }
  else if (event.key === 'ArrowRight') { cursor.x = Math.min(632, cursor.x + step); cursor.visible = true; event.preventDefault(); }
  else if (event.key === 'ArrowUp') { cursor.y = Math.max(8, cursor.y - step); cursor.visible = true; event.preventDefault(); }
  else if (event.key === 'ArrowDown') { cursor.y = Math.min(472, cursor.y + step); cursor.visible = true; event.preventDefault(); }
  else if (event.key === 'Tab') { cursor.picture = cursor.picture === 0 ? 1 : 0; cursor.visible = true; event.preventDefault(); }
  else if (event.key === 'Enter' || event.key === ' ') {
    if (screen === 'start') newRound();
    else if (screen === 'won') newRound();
    else handleGuess(cursor.x, cursor.y);
    event.preventDefault();
  }
  else if (event.key === 'h' || event.key === 'H') handleHint();
  else if (event.key === 'p' || event.key === 'P') togglePause();
  else if (event.key === 'r' || event.key === 'R') newRound();
  else if (event.key === 'm' || event.key === 'M') {
    document.getElementById('soundBtn').textContent = toggleMuted() ? 'Sound off' : 'Sound on';
  }
});

/** The staging surface shots.js drives: real guesses, real hints, frozen clock. */
const staging = {
  startRound(sceneId, difficulty, seed) {
    scene = SCENES[sceneId];
    difficultyKey = difficulty;
    document.querySelectorAll('.scene-tab').forEach((tab) => {
      tab.classList.toggle('is-active', tab.dataset.scene === sceneId);
    });
    document.querySelectorAll('.difficulty button').forEach((button) => {
      button.classList.toggle('is-active', button.dataset.difficulty === difficulty);
    });
    frozenClock = true;
    newRound(seed);
  },
  guess(diffId) {
    const diff = round.active.find((d) => d.id === diffId);
    if (diff) handleGuess(diff.x, diff.y);
  },
  missAt(x, y) {
    handleGuess(x, y);
  },
  hint(diffId) {
    const hiding = round.active.filter((d) => !round.found.has(d.id));
    const index = hiding.findIndex((d) => d.id === diffId);
    const target = useHint(round, performance.now(), () => (index + 0.5) / hiding.length);
    if (target !== null) {
      round.hintUntil = Number.POSITIVE_INFINITY;
      updateHud();
    }
  },
  setElapsed(seconds) {
    round.elapsed = seconds;
    updateHud();
  },
  settleMarkers() {
    const past = performance.now() - 2000;
    for (const id of foundAt.keys()) foundAt.set(id, past);
  },
  winNow() {
    if (round.status === 'won' && screen !== 'won') showWin();
  },
};

const params = new URLSearchParams(window.location.search);
if (params.has('shot')) {
  stageShot(params.get('shot'), staging);
} else {
  updateHud();
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (screen === 'playing' && !frozenClock && !paused) {
    round.elapsed += dt;
    timerEl.textContent = formatTime(round.elapsed);
  }
  const t = now / 1000;
  drawPicture(ctxLeft, false, now, t, dt);
  drawPicture(ctxRight, true, now, t, dt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

void DIFFICULTIES;
void isMuted;
void winShownAt;

// Twin Harbors UI wiring: canvases, controls, HUD, effects loop.
import { DIFFICULTIES, createRound, click, useHint, accuracy, elapsedMs, formatTime } from './game.js';
import { W, H } from './draw.js';
import { scene as harbor } from './scene-harbor.js';
import { scene as market } from './scene-market.js';
import { scene as lake } from './scene-lake.js';
import { playFind, playMiss, playHint, playWin, isMuted, setMuted } from './audio.js';
import { shotFromUrl, stageShot } from './shots.js';

const SCENES = { harbor, market, lake };
const SHOT = shotFromUrl(window.location.search);

const els = {
  left: document.getElementById('canvas-left'),
  right: document.getElementById('canvas-right'),
  sceneBtns: [...document.querySelectorAll('[data-scene]')],
  difficulty: document.getElementById('difficulty'),
  newGame: document.getElementById('new-game'),
  hint: document.getElementById('hint'),
  mute: document.getElementById('mute'),
  score: document.getElementById('hud-score'),
  time: document.getElementById('hud-time'),
  streak: document.getElementById('hud-streak'),
  found: document.getElementById('hud-found'),
  hints: document.getElementById('hud-hints'),
  message: document.getElementById('message'),
  win: document.getElementById('win-overlay'),
  winStats: document.getElementById('win-stats'),
  again: document.getElementById('play-again'),
};

for (const c of [els.left, els.right]) {
  c.width = W;
  c.height = H;
}
const lctx = els.left.getContext('2d');
const rctx = els.right.getContext('2d');

let sceneKey = 'harbor';
let state = null;
let ripples = []; // {x, y, t0}
let hintMark = null; // {diff, t0}
let flash = null; // {diff, t0}
let frozenNow = null;

function now() {
  return frozenNow ?? performance.now();
}

function setMessage(text) {
  els.message.textContent = text;
}

function startRound() {
  ripples = [];
  hintMark = null;
  flash = null;
  frozenNow = null;
  els.win.hidden = true;
  if (SHOT) {
    const staged = stageShot(SHOT);
    state = staged.state;
    sceneKey = state.scene.key;
    frozenNow = staged.frozenNow;
    if (staged.hintDiff) hintMark = { diff: staged.hintDiff, t0: frozenNow };
    setMessage(staged.message);
    if (state.won) showWin();
  } else {
    state = createRound(SCENES[sceneKey], els.difficulty.value, Math.random, performance.now());
    setMessage(`Find ${state.dealt.length} differences in ${state.scene.name}. Click either picture!`);
  }
  syncControls();
  updateHud();
}

function syncControls() {
  for (const b of els.sceneBtns) {
    b.classList.toggle('active', b.dataset.scene === sceneKey);
  }
  els.difficulty.value = state.difficulty.key;
  els.mute.textContent = isMuted() ? '🔇 Sound off' : '🔊 Sound on';
}

function updateHud() {
  els.score.textContent = String(state.score);
  els.time.textContent = formatTime(elapsedMs(state, now()));
  els.streak.textContent = state.streak > 1 ? `x${state.streak}` : '—';
  els.found.textContent = `${state.found.size}/${state.dealt.length}`;
  els.hints.textContent = String(state.hintsLeft);
  els.hint.disabled = state.hintsLeft <= 0 || state.won;
}

function showWin() {
  const acc = Math.round(accuracy(state) * 100);
  els.winStats.textContent =
    `Time ${formatTime(elapsedMs(state, now()))} · Score ${state.score} · ` +
    `Best streak x${state.bestStreak} · Accuracy ${acc}%`;
  els.win.hidden = false;
}

function drawFoundRing(ctx, d, t) {
  ctx.strokeStyle = '#ff4757';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(d.x, d.y, d.r * 0.72, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(d.x, d.y, d.r * 0.72 + 3.5, 0, Math.PI * 2);
  ctx.stroke();
  void t;
}

function render() {
  const t = now();
  state.scene.draw(lctx, new Set());
  state.scene.draw(rctx, state.dealtIds);
  for (const d of state.dealt) {
    if (!state.found.has(d.id)) continue;
    drawFoundRing(lctx, d, t);
    drawFoundRing(rctx, d, t);
  }
  if (flash && t - flash.t0 < 450) {
    const p = (t - flash.t0) / 450;
    for (const ctx of [lctx, rctx]) {
      ctx.strokeStyle = `rgba(46, 204, 113, ${1 - p})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(flash.diff.x, flash.diff.y, flash.diff.r * (0.7 + p * 0.7), 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  if (hintMark) {
    const age = t - hintMark.t0;
    const phase = SHOT ? 0.5 : (Math.sin(age / 160) + 1) / 2;
    for (const ctx of [lctx, rctx]) {
      ctx.strokeStyle = `rgba(241, 196, 15, ${0.55 + phase * 0.45})`;
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 7]);
      ctx.beginPath();
      ctx.arc(hintMark.diff.x, hintMark.diff.y, hintMark.diff.r * (0.95 + phase * 0.25), 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if (!SHOT && age > 2600) hintMark = null;
  }
  ripples = ripples.filter((r) => t - r.t0 < 550);
  for (const r of ripples) {
    const p = (t - r.t0) / 550;
    for (const ctx of [lctx, rctx]) {
      ctx.strokeStyle = `rgba(52, 152, 219, ${1 - p})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(r.x, r.y, 6 + p * 30, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  updateHud();
  if (!SHOT) requestAnimationFrame(render);
}

function logicalPos(canvas, ev) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - r.left) / r.width) * W,
    y: ((ev.clientY - r.top) / r.height) * H,
  };
}

function onCanvasClick(ev) {
  if (SHOT || !state || state.won) return;
  const { x, y } = logicalPos(ev.currentTarget, ev);
  const res = click(state, x, y, performance.now());
  if (res.result === 'find') {
    flash = { diff: res.diff, t0: performance.now() };
    if (hintMark && hintMark.diff.id === res.diff.id) hintMark = null;
    playFind(res.streak);
    setMessage(
      res.bonus > 0
        ? `Found: ${res.diff.label} (+${res.gained}, streak bonus +${res.bonus})`
        : `Found: ${res.diff.label} (+${res.gained})`,
    );
    if (state.won) {
      playWin();
      setMessage('All differences found — you win!');
      showWin();
    }
  } else if (res.result === 'miss') {
    ripples.push({ x, y, t0: performance.now() });
    playMiss();
    setMessage(
      res.near
        ? 'So close — a difference is just beside that spot! (−25, streak reset)'
        : 'Not there — −25 points, streak reset.',
    );
  } else if (res.result === 'already') {
    setMessage(`Already found: ${res.diff.label}.`);
  }
  updateHud();
}

for (const b of els.sceneBtns) {
  b.addEventListener('click', () => {
    if (SHOT) return;
    sceneKey = b.dataset.scene;
    startRound();
  });
}
els.difficulty.addEventListener('change', () => {
  if (!SHOT) startRound();
});
els.newGame.addEventListener('click', () => {
  if (!SHOT) startRound();
});
els.again.addEventListener('click', () => {
  if (!SHOT) startRound();
});
els.hint.addEventListener('click', () => {
  if (SHOT || !state) return;
  const d = useHint(state);
  if (d) {
    hintMark = { diff: d, t0: performance.now() };
    playHint();
    setMessage('Hint: look inside the dashed ring.');
  } else {
    setMessage('No hints left.');
  }
  updateHud();
});
els.mute.addEventListener('click', () => {
  setMuted(!isMuted());
  syncControls();
});
els.left.addEventListener('click', onCanvasClick);
els.right.addEventListener('click', onCanvasClick);

void DIFFICULTIES;
startRound();
render();

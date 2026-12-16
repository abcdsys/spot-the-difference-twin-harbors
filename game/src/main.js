// Twin Harbors page wiring: canvases, HUD, clicks and the render loop.

import { scene as harbor } from './scene-harbor.js';
import { scene as market } from './scene-market.js';
import { scene as lake } from './scene-lake.js';
import {
  DIFFICULTIES, WORLD, createGame, elapsedMs, formatTime, guess,
  isFinished, summary, useHint,
} from './game.js';
import { isMuted, playFind, playHint, playMiss, playWin, setMuted } from './audio.js';
import { shotName, stageShot } from './shots.js';

const SCENES = { harbor, market, lake };

const els = {
  scene: document.getElementById('scene-select'),
  difficulty: document.getElementById('difficulty-select'),
  newGame: document.getElementById('new-game'),
  hint: document.getElementById('hint-btn'),
  mute: document.getElementById('mute-btn'),
  score: document.getElementById('hud-score'),
  time: document.getElementById('hud-time'),
  streak: document.getElementById('hud-streak'),
  found: document.getElementById('hud-found'),
  hints: document.getElementById('hud-hints'),
  message: document.getElementById('message'),
  left: document.getElementById('canvas-left'),
  right: document.getElementById('canvas-right'),
  overlay: document.getElementById('win-overlay'),
  winStats: document.getElementById('win-stats'),
  playAgain: document.getElementById('play-again'),
};

const ctxLeft = els.left.getContext('2d');
const ctxRight = els.right.getContext('2d');

let game = null;
let hintDiff = null;
let hintUntil = 0;
let ripples = [];
let pops = [];
let frozenElapsedMs = null;
let winShown = false;

function activeSet() {
  return new Set(game.targets.map((d) => d.id));
}

function drawScene(ctx, altered) {
  game.scene.draw(ctx, altered ? activeSet() : new Set());
  // Found markers on both panels.
  for (const d of game.targets) {
    if (!game.found.has(d.id)) continue;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r + 6, 0, Math.PI * 2);
    ctx.strokeStyle = '#2ecc71';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r + 6, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  // Hint pulse.
  if (hintDiff && performance.now() < hintUntil) {
    const pulse = 1 + 0.18 * Math.sin(performance.now() / 140);
    ctx.beginPath();
    ctx.arc(hintDiff.x, hintDiff.y, (hintDiff.r + 10) * pulse, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 7]);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // Hit pops.
  const now = performance.now();
  for (const pop of pops) {
    const age = (now - pop.at) / 450;
    if (age >= 1) continue;
    ctx.beginPath();
    ctx.arc(pop.x, pop.y, pop.r + age * 26, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(46, 204, 113, ${1 - age})`;
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  // Miss ripples.
  for (const ripple of ripples) {
    const age = (now - ripple.at) / 550;
    if (age >= 1) continue;
    ctx.beginPath();
    ctx.arc(ripple.x, ripple.y, 6 + age * 30, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(231, 76, 60, ${1 - age})`;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ripple.x, ripple.y, 3 + age * 16, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(231, 76, 60, ${(1 - age) * 0.6})`;
    ctx.stroke();
  }
}

function render() {
  if (!game) return;
  drawScene(ctxLeft, false);
  drawScene(ctxRight, true);
  const now = performance.now();
  ripples = ripples.filter((r) => now - r.at < 550);
  pops = pops.filter((p) => now - p.at < 450);
  updateHud();
  requestAnimationFrame(render);
}

function updateHud() {
  els.score.textContent = String(game.score);
  const elapsed = frozenElapsedMs !== null ? frozenElapsedMs : elapsedMs(game, performance.now());
  els.time.textContent = formatTime(elapsed);
  els.streak.textContent = game.chain > 1 ? `x${game.chain}` : '—';
  els.found.textContent = `${game.found.size}/${game.targets.length}`;
  els.hints.textContent = String(game.hintsLeft);
  els.hint.disabled = game.hintsLeft <= 0 || isFinished(game);
}

function say(text) {
  els.message.textContent = text;
}

function showWin() {
  if (winShown) return;
  winShown = true;
  const s = summary(game, performance.now());
  els.winStats.innerHTML = [
    `<div><span>Score</span><strong>${s.score}</strong></div>`,
    `<div><span>Time</span><strong>${s.timeText}</strong></div>`,
    `<div><span>Best streak</span><strong>x${s.bestStreak}</strong></div>`,
    `<div><span>Accuracy</span><strong>${Math.round(s.accuracy * 100)}%</strong></div>`,
  ].join('');
  els.overlay.hidden = false;
  playWin();
}

function logicalPoint(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * WORLD.width,
    y: ((event.clientY - rect.top) / rect.height) * WORLD.height,
  };
}

function onCanvasClick(event) {
  if (!game || isFinished(game) || frozenElapsedMs !== null) return;
  const { x, y } = logicalPoint(event, event.currentTarget);
  const outcome = guess(game, x, y, performance.now());
  if (outcome.result === 'hit') {
    pops.push({ x: outcome.diff.x, y: outcome.diff.y, r: outcome.diff.r, at: performance.now() });
    if (hintDiff && hintDiff.id === outcome.diff.id) hintDiff = null;
    playFind();
    say(outcome.bonus > 0
      ? `Found the ${outcome.diff.label.toLowerCase()}! +${outcome.points} (streak bonus +${outcome.bonus})`
      : `Found the ${outcome.diff.label.toLowerCase()}! +${outcome.points}`);
    if (isFinished(game)) showWin();
  } else if (outcome.result === 'miss') {
    ripples.push({ x, y, at: performance.now() });
    playMiss();
    say(outcome.close
      ? 'So close — you are warm! Still −25 and the streak resets.'
      : 'Not there — miss, −25 points. Streak reset.');
  } else if (outcome.result === 'already') {
    say('You already found that one.');
  }
  updateHud();
}

function startGame() {
  const scene = SCENES[els.scene.value] || harbor;
  game = createGame(scene, els.difficulty.value, Math.random, performance.now());
  hintDiff = null;
  ripples = [];
  pops = [];
  frozenElapsedMs = null;
  winShown = false;
  els.overlay.hidden = true;
  say(`${scene.name} — find ${game.targets.length} differences. Click either picture.`);
  updateHud();
}

function onHint() {
  const diff = useHint(game, Math.random);
  if (!diff) {
    say('No hints left.');
    return;
  }
  hintDiff = diff;
  hintUntil = performance.now() + 2600;
  playHint();
  say('Hint: look inside the dashed circle.');
  updateHud();
}

function syncMuteButton() {
  els.mute.textContent = isMuted() ? 'Sound: off' : 'Sound: on';
  els.mute.setAttribute('aria-pressed', String(isMuted()));
}

function init() {
  for (const scene of Object.values(SCENES)) {
    const option = document.createElement('option');
    option.value = scene.id;
    option.textContent = scene.name;
    els.scene.appendChild(option);
  }
  for (const difficulty of Object.values(DIFFICULTIES)) {
    const option = document.createElement('option');
    option.value = difficulty.key;
    option.textContent = `${difficulty.label} (${difficulty.count})`;
    els.difficulty.appendChild(option);
  }
  els.difficulty.value = 'normal';

  els.left.addEventListener('click', onCanvasClick);
  els.right.addEventListener('click', onCanvasClick);
  els.newGame.addEventListener('click', startGame);
  els.playAgain.addEventListener('click', startGame);
  els.hint.addEventListener('click', onHint);
  els.mute.addEventListener('click', () => {
    setMuted(!isMuted());
    syncMuteButton();
  });
  els.scene.addEventListener('change', startGame);
  els.difficulty.addEventListener('change', startGame);
  syncMuteButton();

  const shot = shotName(window.location.search);
  if (shot) {
    const staged = stageShot(shot, SCENES);
    if (staged) {
      game = staged.game;
      hintDiff = staged.hintDiff;
      hintUntil = performance.now() + 60000;
      frozenElapsedMs = staged.frozenElapsedMs;
      els.scene.value = game.scene.id;
      els.difficulty.value = game.difficulty.key;
      say(shot === 'end' ? 'All differences found — round complete!' : 'Find the differences between the two pictures.');
      if (shot === 'end') showWin();
      updateHud();
      requestAnimationFrame(render);
      return;
    }
  }

  startGame();
  requestAnimationFrame(render);
}

init();

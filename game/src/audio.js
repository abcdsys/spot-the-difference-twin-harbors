// Twin Harbors sound effects: tiny WebAudio beeps, no audio assets.
// The mute choice persists in localStorage under a namespaced key.

const MUTE_KEY = 'twin-harbors-muted';

let audioCtx = null;
let muted = false;

try {
  muted = typeof localStorage !== 'undefined' && localStorage.getItem(MUTE_KEY) === '1';
} catch {
  muted = false;
}

export function isMuted() {
  return muted;
}

export function setMuted(value) {
  muted = Boolean(value);
  try {
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch {
    // Storage may be unavailable (private mode); the toggle still works.
  }
  return muted;
}

function context() {
  if (typeof window === 'undefined') return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!audioCtx) audioCtx = new AC();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

// One oscillator note with a short decay envelope.
function tone(freq, startAt, duration, type, gainPeak) {
  const ctx = context();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, startAt);
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(gainPeak || 0.16, startAt + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startAt);
  osc.stop(startAt + duration + 0.05);
}

function now() {
  const ctx = context();
  return ctx ? ctx.currentTime : 0;
}

export function playFind() {
  if (muted) return;
  const t = now();
  tone(880, t, 0.12, 'sine', 0.16);
  tone(1318, t + 0.07, 0.16, 'sine', 0.14);
}

export function playMiss() {
  if (muted) return;
  const t = now();
  tone(196, t, 0.18, 'triangle', 0.18);
  tone(147, t + 0.08, 0.2, 'triangle', 0.14);
}

export function playHint() {
  if (muted) return;
  const t = now();
  tone(659, t, 0.1, 'sine', 0.12);
  tone(988, t + 0.09, 0.14, 'sine', 0.12);
}

export function playWin() {
  if (muted) return;
  const t = now();
  const notes = [523, 659, 784, 1046, 1318];
  notes.forEach((freq, i) => tone(freq, t + i * 0.11, 0.22, 'sine', 0.15));
}

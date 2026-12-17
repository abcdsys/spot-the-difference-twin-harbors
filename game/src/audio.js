// Tiny WebAudio beeps for Twin Harbors. Mute state persists in localStorage.

const MUTE_KEY = 'twin-harbors-muted';

let ctx = null;
let muted = false;
try {
  muted = typeof localStorage !== 'undefined' && localStorage.getItem(MUTE_KEY) === '1';
} catch {
  muted = false;
}

function ensureCtx() {
  if (ctx) return ctx;
  const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function tone(freq, durMs, { type = 'sine', gain = 0.16, delay = 0, slideTo = null } = {}) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  if (ac.state === 'suspended') ac.resume();
  const t0 = ac.currentTime + delay / 1000;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + durMs / 1000);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + durMs / 1000);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + durMs / 1000 + 0.02);
}

export function playFind(streak = 1) {
  const base = 660 + Math.min(streak, 8) * 40;
  tone(base, 140, { type: 'triangle', gain: 0.2 });
  tone(base * 1.5, 180, { type: 'triangle', gain: 0.14, delay: 60 });
}

export function playMiss() {
  tone(180, 220, { type: 'sawtooth', gain: 0.08, slideTo: 110 });
}

export function playHint() {
  tone(880, 120, { type: 'sine', gain: 0.14 });
  tone(1174, 160, { type: 'sine', gain: 0.12, delay: 90 });
}

export function playWin() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, 260, { type: 'triangle', gain: 0.16, delay: i * 110 }));
}

export function isMuted() {
  return muted;
}

export function setMuted(value) {
  muted = Boolean(value);
  try {
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch {
    // storage unavailable; mute still applies for this session
  }
  return muted;
}

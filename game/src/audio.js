// Twin Harbors sound kit.
//
// Every effect is synthesized with oscillators — no audio files ship with
// the game. The AudioContext is created lazily on the first sound request
// (which always follows a user gesture: a click, a tap, a key press), and
// resumed whenever the browser has parked it in the suspended state.
// All entry points swallow their own errors: a silent game is fine, a
// crashed game is not.

const STORAGE_KEY = 'twin-harbors-muted';
const MASTER_LEVEL = 0.42;

let context = null;
let masterGain = null;
let muted = readStoredMute();

function readStoredMute() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function storeMute() {
  try {
    window.localStorage.setItem(STORAGE_KEY, muted ? '1' : '0');
  } catch {
    // Private mode and friends: the in-memory flag still applies.
  }
}

/** Build (or revive) the shared context; returns null when audio is unavailable. */
function ensureContext() {
  try {
    if (context === null) {
      const Constructor = window.AudioContext || window.webkitAudioContext;
      if (!Constructor) return null;
      context = new Constructor();
      masterGain = context.createGain();
      masterGain.gain.value = muted ? 0 : MASTER_LEVEL;
      masterGain.connect(context.destination);
    }
    if (context.state === 'suspended') {
      void context.resume();
    }
    return context;
  } catch {
    return null;
  }
}

/**
 * One enveloped oscillator blip.
 * freq glides to freqEnd (defaults to freq); delay is seconds from now.
 */
function blip({ freq, freqEnd = freq, type = 'sine', delay = 0, dur = 0.15, vol = 0.5 }) {
  const ctx = ensureContext();
  if (ctx === null || muted) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), start + dur);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(vol, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

/** A find: two rising notes, pitched up a step for each link in the combo. */
export function playFound(combo = 1) {
  const steps = Math.min(Math.max(combo, 1), 9) - 1;
  const base = 523.25 * Math.pow(2, steps / 12); // C5, climbing by semitones
  blip({ freq: base, type: 'triangle', dur: 0.14, vol: 0.55 });
  blip({ freq: base * 1.335, type: 'triangle', delay: 0.07, dur: 0.2, vol: 0.5 });
}

/** A miss: one low, slightly sagging thud. */
export function playMiss() {
  blip({ freq: 175, freqEnd: 105, type: 'sine', dur: 0.18, vol: 0.45 });
}

/** A hint: a soft, high ping that glides upward. */
export function playHint() {
  blip({ freq: 880, freqEnd: 1318, type: 'sine', dur: 0.28, vol: 0.3 });
}

/** Victory: a short C-major arpeggio with a sparkle on top. */
export function playWin() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => {
    blip({ freq, type: 'triangle', delay: i * 0.09, dur: 0.32, vol: 0.5 });
  });
  blip({ freq: 1567.98, type: 'sine', delay: 0.38, dur: 0.4, vol: 0.22 });
}

/** UI click: barely-there tick. */
export function playClick() {
  blip({ freq: 740, type: 'triangle', dur: 0.045, vol: 0.18 });
}

/** Pause toggle: falling pair when pausing, rising pair when resuming. */
export function playPause(nowPaused) {
  if (nowPaused) {
    blip({ freq: 494, type: 'sine', dur: 0.12, vol: 0.3 });
    blip({ freq: 370, type: 'sine', delay: 0.1, dur: 0.16, vol: 0.3 });
  } else {
    blip({ freq: 370, type: 'sine', dur: 0.12, vol: 0.3 });
    blip({ freq: 494, type: 'sine', delay: 0.1, dur: 0.16, vol: 0.3 });
  }
}

/** Flip the mute switch; returns the new muted state for button labels. */
export function toggleMuted() {
  muted = !muted;
  storeMute();
  if (masterGain !== null && context !== null) {
    masterGain.gain.setValueAtTime(muted ? 0 : MASTER_LEVEL, context.currentTime);
  }
  return muted;
}

export function isMuted() {
  return muted;
}

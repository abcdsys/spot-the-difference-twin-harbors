// Twin Harbors sound: a small WebAudio synth with a master gain so every
// effect shares one volume and one mute. No audio files are loaded; each
// sound is a handful of oscillators shaped by short gain envelopes. The
// context is created lazily on the first user gesture, as browsers require.

let context = null;
let master = null;
let muted = false;

/** The shared context and master gain, created once on first use. */
function ensureGraph() {
  if (context !== null) {
    if (context.state === 'suspended') context.resume();
    return context;
  }
  const Factory = window.AudioContext || window.webkitAudioContext;
  if (!Factory) return null;
  context = new Factory();
  master = context.createGain();
  master.gain.value = muted ? 0 : 0.9;
  master.connect(context.destination);
  return context;
}

/**
 * One note: an oscillator with a fast attack and an exponential decay,
 * optionally gliding to a second pitch for a little character.
 */
function note({ frequency, glideTo = null, delay = 0, length = 0.25, type = 'sine', volume = 0.15 }) {
  const ctx = ensureGraph();
  if (ctx === null) return;
  const start = ctx.currentTime + delay;
  const oscillator = ctx.createOscillator();
  const envelope = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  if (glideTo !== null) {
    oscillator.frequency.exponentialRampToValueAtTime(glideTo, start + length * 0.8);
  }
  envelope.gain.setValueAtTime(0, start);
  envelope.gain.linearRampToValueAtTime(volume, start + 0.012);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + length);
  oscillator.connect(envelope);
  envelope.connect(master);
  oscillator.start(start);
  oscillator.stop(start + length + 0.05);
}

/** A short sequence of notes, each described by [frequency, delay, length]. */
function arpeggio(steps, type = 'sine', volume = 0.13) {
  for (const [frequency, delay, length] of steps) {
    note({ frequency, delay, length, type, volume });
  }
}

/** Found: a bright major third that rises with the combo streak. */
export function playFound(combo = 1) {
  const lift = Math.min(6, Math.max(0, combo - 1)) * 40;
  note({ frequency: 880 + lift, length: 0.2, volume: 0.15 });
  note({ frequency: 1318 + lift, delay: 0.06, length: 0.28, volume: 0.12 });
  if (combo >= 3) note({ frequency: 1760 + lift, delay: 0.12, length: 0.3, volume: 0.08 });
}

/** Miss: a soft downward thud, deliberately unalarming. */
export function playMiss() {
  note({ frequency: 220, glideTo: 140, length: 0.18, type: 'triangle', volume: 0.11 });
}

/** Hint: a gentle two-note sparkle, high and quiet. */
export function playHint() {
  arpeggio([[1046, 0, 0.16], [1568, 0.06, 0.22]], 'sine', 0.08);
}

/** Win: a rising arpeggio with a held top note. */
export function playWin() {
  arpeggio([[523, 0, 0.3], [659, 0.09, 0.3], [784, 0.18, 0.3], [1046, 0.27, 0.34]], 'sine', 0.13);
  note({ frequency: 1318, delay: 0.4, length: 0.55, volume: 0.11 });
  note({ frequency: 659, delay: 0.4, length: 0.55, type: 'triangle', volume: 0.05 });
}

/** Interface click: one short tick. */
export function playClick() {
  note({ frequency: 660, length: 0.06, volume: 0.06 });
}

/** Pause: a neutral two-tone drop; resume rises back. */
export function playPause(nowPaused) {
  if (nowPaused) arpeggio([[440, 0, 0.12], [330, 0.08, 0.16]], 'triangle', 0.09);
  else arpeggio([[330, 0, 0.12], [440, 0.08, 0.16]], 'triangle', 0.09);
}

/** Mute or unmute the master gain; returns the new muted state. */
export function toggleMuted() {
  muted = !muted;
  if (master !== null && context !== null) {
    master.gain.setTargetAtTime(muted ? 0 : 0.9, context.currentTime, 0.02);
  }
  return muted;
}

/** Whether sound is currently muted. */
export function isMuted() {
  return muted;
}

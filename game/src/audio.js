// Tiny WebAudio synth for Twin Harbors: no audio files, every sound is a
// few oscillators. The context starts on the first user gesture.

let context = null;
let muted = false;

/** Create (once) and resume the shared audio context. */
function audioContext() {
  if (context === null) {
    const Factory = window.AudioContext || window.webkitAudioContext;
    if (!Factory) return null;
    context = new Factory();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

/** One enveloped tone. */
function tone(frequency, start, length, type, volume) {
  const ctx = audioContext();
  if (ctx === null || muted) return;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  const at = ctx.currentTime + start;
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(volume, at + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(at);
  oscillator.stop(at + length + 0.05);
}

/** A bright two-note chime when a difference is found. */
export function playFound() {
  tone(880, 0, 0.22, 'sine', 0.16);
  tone(1318, 0.07, 0.3, 'sine', 0.14);
}

/** A soft low thud for a miss. */
export function playMiss() {
  tone(160, 0, 0.16, 'triangle', 0.12);
}

/** A gentle sparkle when a hint glows. */
export function playHint() {
  tone(1046, 0, 0.18, 'sine', 0.1);
  tone(1568, 0.06, 0.24, 'sine', 0.08);
}

/** A short rising arpeggio for the win. */
export function playWin() {
  [523, 659, 784, 1046].forEach((frequency, index) => {
    tone(frequency, index * 0.09, 0.34, 'sine', 0.14);
  });
  tone(1318, 0.4, 0.5, 'sine', 0.12);
}

/** A plain interface click. */
export function playClick() {
  tone(660, 0, 0.07, 'sine', 0.07);
}

/** Mute or unmute every sound; returns the new muted state. */
export function toggleMuted() {
  muted = !muted;
  return muted;
}

/** Whether sound is currently muted. */
export function isMuted() {
  return muted;
}

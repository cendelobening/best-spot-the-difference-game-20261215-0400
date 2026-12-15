// Synthesized WebAudio chimes — no audio files, everything is oscillators.
let audioContext = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (muted) return null;
  if (!audioContext) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
  }
  if (audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}

function tone(freq, start, duration, type = 'sine', volume = 0.16) {
  const ctx = ensureContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const t0 = ctx.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

// A find rings brighter the longer the streak runs.
export function playFindChime(streak) {
  const base = 523.25 * Math.pow(2, Math.min(streak, 8) / 12);
  tone(base, 0, 0.34, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.4, 'sine', 0.14);
  tone(base * 2, 0.14, 0.46, 'triangle', 0.1);
}

export function playWrongThud() {
  tone(130, 0, 0.22, 'triangle', 0.2);
  tone(92, 0.03, 0.28, 'sine', 0.18);
}

export function playHintShimmer() {
  tone(880, 0, 0.3, 'sine', 0.1);
  tone(1174.66, 0.09, 0.36, 'sine', 0.1);
  tone(1567.98, 0.18, 0.42, 'sine', 0.08);
}

export function playTickWarning() {
  tone(1046.5, 0, 0.09, 'square', 0.045);
}

export function playSceneFanfare() {
  const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
  notes.forEach((freq, i) => tone(freq, i * 0.13, 0.5, 'triangle', 0.16));
  tone(261.63, 0, 1.1, 'sine', 0.1);
  tone(392, 0.26, 0.9, 'sine', 0.1);
}

export function playTimeUp() {
  tone(392, 0, 0.4, 'triangle', 0.16);
  tone(329.63, 0.22, 0.4, 'triangle', 0.16);
  tone(261.63, 0.44, 0.7, 'triangle', 0.16);
}

// Tiny synthesized WebAudio: chimes, pops and a gentle music-box loop.
// No audio files, no network — everything is oscillators.

let ctx = null;
let muted = false;
let musicTimer = null;
let step = 0;
// C major music-box melody (Hz), one note per beat with rests as 0.
const MELODY = [523, 659, 784, 659, 880, 784, 659, 587, 523, 659, 784, 1047,
                880, 784, 659, 587, 523, 0, 659, 0, 784, 659, 587, 0];

export function ensureAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur = 0.18, type = 'sine', gain = 0.12, when = 0) {
  if (!ctx || muted || !freq) return;
  const t = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sfx = {
  pop: () => tone(660, 0.1, 'triangle', 0.14),
  star: () => { tone(1047, 0.16, 'sine', 0.16); tone(1568, 0.22, 'sine', 0.12, 0.07); },
  quest: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.24, 'triangle', 0.15, i * 0.1)),
  mount: () => { tone(392, 0.12, 'triangle', 0.14); tone(587, 0.16, 'triangle', 0.14, 0.09); },
  lamp: () => tone(880, 0.3, 'sine', 0.14),
  gem: (n = 0) => { const base = 784 + n * 98; tone(base, 0.2, 'sine', 0.16); tone(base * 1.5, 0.3, 'sine', 0.13, 0.08); },
  rainbow: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, 0.42, 'triangle', 0.15, i * 0.11)),
  win: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, 0.4, 'triangle', 0.16, i * 0.16)),
  step: () => tone(220 + Math.random() * 60, 0.05, 'sine', 0.03),
};

export function startMusic() {
  if (musicTimer || !ensureAudio()) return;
  musicTimer = setInterval(() => {
    if (!muted) tone(MELODY[step % MELODY.length], 0.42, 'sine', 0.045);
    step++;
  }, 430);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

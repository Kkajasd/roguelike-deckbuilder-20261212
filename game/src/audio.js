// audio.js — tiny synthesized sound effects (WebAudio, no audio files).
// Every sound is a short oscillator envelope; M or the top-bar button mutes.
// The context is created lazily on the first sound, after a user gesture,
// so browsers never block it and the game stays silent until played.

import { G } from './state.js';

let ctx = null;

function audioCtx() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  const ac = audioCtx();
  if (!ac || G.muted) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

const SOUNDS = {
  attack: () => tone(220, 0.16, 'sawtooth', 0.1, 70),
  skill: () => tone(520, 0.14, 'triangle', 0.1, 780),
  power: () => { tone(330, 0.3, 'triangle', 0.12, 660); tone(660, 0.34, 'sine', 0.08, 990, 0.08); },
  hurt: () => tone(160, 0.22, 'square', 0.09, 80),
  kill: () => { tone(420, 0.18, 'sawtooth', 0.1, 60); tone(840, 0.22, 'triangle', 0.07, 1200, 0.05); },
  hex: () => tone(740, 0.3, 'sine', 0.09, 240),
  deny: () => tone(140, 0.12, 'square', 0.07),
  endturn: () => tone(392, 0.16, 'triangle', 0.1, 262),
  coin: () => { tone(988, 0.1, 'square', 0.05); tone(1319, 0.18, 'square', 0.05, null, 0.07); },
  victory: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 'triangle', 0.11, null, i * 0.11)),
  defeat: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.42, 'triangle', 0.11, null, i * 0.16)),
  click: () => tone(660, 0.06, 'triangle', 0.05),
  heal: () => tone(523, 0.28, 'sine', 0.1, 784),
};

export function playSound(name) {
  if (G.muted) return;
  try { (SOUNDS[name] || SOUNDS.click)(); } catch { /* audio is decoration */ }
}

// Tiny WebAudio synth: card snaps, hits, coins and a low ember drone.
// No audio files — every sound is generated, so the game needs no network.
let ctx = null, drone = null;
function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0) {
  try {
    const a = ac(), o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), a.currentTime + dur);
    g.gain.setValueAtTime(gain, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
    o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + dur);
  } catch (e) { /* audio is optional */ }
}
export const sfx = {
  card() { tone(660, 0.09, 'triangle', 0.1, 240); },
  hit() { tone(160, 0.16, 'sawtooth', 0.14, -90); },
  block() { tone(320, 0.12, 'square', 0.07, -60); },
  hurt() { tone(220, 0.2, 'sawtooth', 0.12, -130); },
  coin() { tone(1180, 0.1, 'sine', 0.1); setTimeout(() => tone(1560, 0.14, 'sine', 0.1), 70); },
  win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.32, 'triangle', 0.12), i * 130)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'triangle', 0.12), i * 170)); },
  turn() { tone(440, 0.1, 'triangle', 0.08, 110); },
};
export function startDrone() {
  try {
    if (drone) return;
    const a = ac(), o = a.createOscillator(), g = a.createGain(), lfo = a.createOscillator(), lg = a.createGain();
    o.type = 'sine'; o.frequency.value = 82;
    lfo.frequency.value = 0.14; lg.gain.value = 0.012;
    g.gain.value = 0.028;
    lfo.connect(lg).connect(g.gain);
    o.connect(g).connect(a.destination); o.start(); lfo.start();
    drone = { o, g };
  } catch (e) { /* optional */ }
}

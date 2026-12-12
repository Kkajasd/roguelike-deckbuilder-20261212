// config.js — shared constants and the seeded random generator.
// One seed drives the whole run (map, shuffles, rewards), so a run is
// reproducible and every draw makes the next run feel different.

export const STAGE_W = 1280;
export const STAGE_H = 720;
export const PLAYER_MAX_HP = 72;
export const START_GOLD = 99;
export const ENERGY_PER_TURN = 3;
export const HAND_SIZE = 5;
export const MAX_HAND = 10; // draw engines can overflow the fan, to a point
export const MAP_FLOORS = 9; // floors 0..8 of rooms, then the boss floor

// mulberry32: tiny deterministic PRNG, good enough for shuffles and maps.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(rng, list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

export function randInt(rng, lo, hi) {
  return lo + Math.floor(rng() * (hi - lo + 1));
}

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// map.js — the burning archive as a branching tower of rooms. Floors run
// bottom to top; each room links to one or two rooms above it, so the road
// to the Archivist is a choice: safe rests and shops, or elites for relics.

import { MAP_FLOORS, pick, randInt } from './config.js';

export const NODE_KINDS = {
  battle: { glyph: '⚔', label: 'Battle' },
  elite: { glyph: '💀', label: 'Elite' },
  rest: { glyph: '🕯', label: 'Rest' },
  shop: { glyph: '🪙', label: 'Shop' },
  event: { glyph: '?', label: 'Unknown' },
  treasure: { glyph: '🎁', label: 'Treasure' },
  boss: { glyph: '👑', label: 'BOSS' },
  start: { glyph: '🚪', label: 'Entry' },
};

function kindForFloor(rng, floor) {
  if (floor === 0) return 'battle';
  if (floor === MAP_FLOORS - 1) return rng() < 0.6 ? 'rest' : 'shop'; // breathe before the boss
  const roll = rng();
  if (floor >= 3 && roll < 0.14) return 'elite';
  if (roll < 0.52) return 'battle';
  if (roll < 0.66) return 'event';
  if (roll < 0.78) return 'rest';
  if (roll < 0.9) return 'shop';
  return 'treasure';
}

// Nodes carry pixel positions for the map screen (1280x720 stage, map area
// below the 52px top bar). Floor 0 sits near the bottom (centre y=646 on
// the stage), each floor 52px higher, the boss at y=178 near the top.
export function generateMap(rng) {
  const floors = [];
  for (let floor = 0; floor < MAP_FLOORS; floor++) {
    const count = floor === 0 ? 3 : randInt(rng, 3, 4);
    const row = [];
    for (let i = 0; i < count; i++) {
      const spread = count === 1 ? 0.5 : i / (count - 1);
      row.push({
        id: `f${floor}n${i}`,
        floor,
        kind: kindForFloor(rng, floor),
        x: 252 + spread * 776 + randInt(rng, -30, 30),
        y: 646 - floor * 52,
        next: [],
        done: false,
      });
    }
    floors.push(row);
  }
  // Guarantee at least one elite and one shop somewhere in the middle.
  const mid = floors.slice(3, 7).flat();
  if (!mid.some((n) => n.kind === 'elite')) pick(rng, mid).kind = 'elite';
  if (!floors.flat().some((n) => n.kind === 'shop')) pick(rng, mid).kind = 'shop';

  const boss = { id: 'boss', floor: MAP_FLOORS, kind: 'boss', x: 640, y: 646 - MAP_FLOORS * 52, next: [], done: false };
  const all = [...floors.flat(), boss];
  const byId = Object.fromEntries(all.map((n) => [n.id, n]));

  // Link each room upward to the nearest room(s) on the next floor, then
  // make sure every room above has at least one road leading into it.
  for (let floor = 0; floor < MAP_FLOORS; floor++) {
    const above = floor === MAP_FLOORS - 1 ? [boss] : floors[floor + 1];
    for (const node of floors[floor]) {
      const sorted = above.slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng() < 0.55 && Math.abs(sorted[1].x - node.x) < 300) node.next.push(sorted[1].id);
    }
    for (const target of above) {
      if (!floors[floor].some((n) => n.next.includes(target.id))) {
        const nearest = floors[floor].slice().sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.next.push(target.id);
      }
    }
  }
  return { floors, boss, byId };
}

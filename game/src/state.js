// Run state: seeded RNG, the branching 10-floor map, and hero progression.
import { STARTER_DECK } from './cards.js';

export function makeRng(seed) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
export const FLOORS = 10;
const NODE_TYPES = ['battle','battle','battle','elite','shop','rest','event','treasure'];

export function generateMap(rng) {
  // floors[0] is the entry row; floors[FLOORS-1] holds only the boss.
  const floors = [];
  for (let f = 0; f < FLOORS - 1; f++) {
    const count = f === 0 ? 3 : 3 + Math.floor(rng() * 2); // 3-4 rooms
    const row = [];
    for (let i = 0; i < count; i++) {
      let type = NODE_TYPES[Math.floor(rng() * NODE_TYPES.length)];
      if (f < 2 && type === 'elite') type = 'battle';
      if (f === FLOORS - 2) type = i === 1 ? 'rest' : 'battle'; // breather before boss
      row.push({ id: `${f}-${i}`, floor: f, col: i, type, next: [], done: false });
    }
    floors.push(row);
  }
  floors.push([{ id: 'boss', floor: FLOORS - 1, col: 0, type: 'boss', next: [], done: false }]);
  for (let f = 0; f < FLOORS - 1; f++) {
    const cur = floors[f], nxt = floors[f + 1];
    cur.forEach((node, i) => {
      const targets = new Set();
      const near = Math.round((i / Math.max(1, cur.length - 1)) * (nxt.length - 1));
      targets.add(near);
      if (rng() < 0.55) targets.add(Math.max(0, Math.min(nxt.length - 1, near + (rng() < 0.5 ? -1 : 1))));
      node.next = [...targets].map(j => nxt[j].id);
    });
    // guarantee every next-row room is reachable
    nxt.forEach((node, j) => {
      if (!cur.some(n => n.next.includes(node.id))) {
        const i = Math.round((j / Math.max(1, nxt.length - 1)) * (cur.length - 1));
        cur[i].next.push(node.id);
      }
    });
  }
  return floors;
}
export function nodeById(map, id) {
  for (const row of map) for (const n of row) if (n.id === id) return n;
  return null;
}
export function newRun(seed) {
  const rng = makeRng(seed);
  return {
    seed, rng,
    hp: 80, maxHp: 80, gold: 99,
    deck: STARTER_DECK.map(id => ({ id, up: false })),
    relics: ['ember_locket'],
    map: generateMap(rng),
    currentNode: null, floor: 0,
    screen: 'title', combat: null, pendingReward: null,
    sound: true, log: [],
  };
}
export function shuffle(rng, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function pick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }

// state.js — the run: Wren's health, gold, deck, relics and place in the
// tower. One plain object (G) that every screen reads; combat adds its own
// sub-state while a fight is on. Drafting lives here too (rewards, shop).

import { PLAYER_MAX_HP, START_GOLD, makeRng, pick, shuffle } from './config.js';
import { CARDS, DRAFT_POOL, RELICS, STARTER_DECK } from './cards.js';
import { generateMap } from './map.js';

export const G = {
  screen: 'title', // title | map | combat | reward | shop | rest | event | treasure | end
  seed: 1,
  rng: makeRng(1),
  hp: PLAYER_MAX_HP,
  maxHp: PLAYER_MAX_HP,
  gold: START_GOLD,
  deck: [],
  relics: [],
  map: null,
  currentNodeId: null, // null before the first room is chosen
  floor: -1,
  combat: null,
  pending: null, // screen-specific payload (reward choices, shop stock...)
  stats: { fights: 0, elites: 0, cardsDrafted: 0, turns: 0 },
  muted: false,
  won: false,
};

export function newRun(seed) {
  G.seed = seed;
  G.rng = makeRng(seed);
  G.hp = PLAYER_MAX_HP;
  G.maxHp = PLAYER_MAX_HP;
  G.gold = START_GOLD;
  G.deck = STARTER_DECK.map((id) => ({ id, up: false }));
  G.relics = [];
  G.map = generateMap(G.rng);
  G.currentNodeId = null;
  G.floor = -1;
  G.combat = null;
  G.pending = null;
  G.stats = { fights: 0, elites: 0, cardsDrafted: 0, turns: 0 };
  G.won = false;
  G.screen = 'map';
}

export function hasRelic(id) {
  return G.relics.includes(id);
}

export function gainRelic(id) {
  if (hasRelic(id)) return false;
  G.relics.push(id);
  if (id === 'iron-spine') {
    G.maxHp += 12;
    healPlayer(12);
  }
  return true;
}

export function randomRelic() {
  const unowned = Object.keys(RELICS).filter((id) => !hasRelic(id));
  return unowned.length ? pick(G.rng, unowned) : null;
}

export function healPlayer(amount) {
  G.hp = Math.min(G.maxHp, G.hp + amount);
}

export function gainGold(amount) {
  const boosted = hasRelic('gilded-margin') ? Math.round(amount * 1.3) : amount;
  G.gold += boosted;
  return boosted;
}

// Draft choices: rarity-weighted, never the same card twice in one offer.
export function draftChoices(count, rareBoost = 0) {
  const choices = [];
  let guard = 0;
  while (choices.length < count && guard++ < 200) {
    const roll = G.rng();
    const rarity = roll < 0.07 + rareBoost ? 'rare' : roll < 0.42 + rareBoost ? 'uncommon' : 'common';
    const pool = DRAFT_POOL.filter((id) => CARDS[id].rarity === rarity && !choices.includes(id));
    if (pool.length) choices.push(pick(G.rng, pool));
  }
  while (choices.length < count) choices.push(pick(G.rng, DRAFT_POOL));
  return choices.map((id) => ({ id, up: false }));
}

export function addCardToDeck(inst) {
  G.deck.push({ id: inst.id, up: !!inst.up });
  G.stats.cardsDrafted += 1;
}

export function shuffledDeck() {
  return shuffle(G.rng, G.deck.map((c) => ({ ...c })));
}

// Rooms the player may enter next: floor 0 at the start, else the roads
// out of the room just cleared.
export function openNodeIds() {
  if (!G.map) return [];
  if (G.currentNodeId === null) return G.map.floors[0].map((n) => n.id);
  const here = G.map.byId[G.currentNodeId];
  return here ? here.next.slice() : [];
}

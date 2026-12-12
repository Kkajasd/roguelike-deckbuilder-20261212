// shots.js — staged scenes for screenshots (?shot=combat|map|reward|boss).
// Each builds a real mid-run state through the same state/combat code the
// game uses, then render() paints it — the screenshots are the game itself,
// caught at its most legible moments.

import { startCombat } from './combat.js';
import { G, gainRelic, newRun } from './state.js';

const inst = (id, up = false) => ({ id, up });

function richDeck() {
  G.deck = [
    inst('ember-strike', true), inst('ember-strike'), inst('ward-page', true), inst('ward-page'),
    inst('catalogue'), inst('kindle-spark', true), inst('immolation-verse'), inst('glass-ward'),
    inst('venom-ink'), inst('double-quill', true), inst('paper-shield'), inst('soot-bomb'),
    inst('thorn-binding'), inst('quick-index'), inst('fan-flames'), inst('brace'),
  ];
}

function stageCombat(kind, floor, hand, tweak) {
  richDeck();
  G.hp = 54;
  G.gold = 143;
  G.floor = floor;
  gainRelic('ember-locket');
  gainRelic('wax-seal');
  G.screen = 'combat';
  startCombat(kind, floor);
  const c = G.combat;
  c.hand = hand;
  c.drawPile = G.deck.slice(0, 9).map((x) => ({ ...x }));
  c.discard = G.deck.slice(9, 15).map((x) => ({ ...x }));
  c.exhaustPile = [inst('kindling-heart')];
  c.energy = 3;
  c.turn = 3;
  tweak(c);
  G.fxQueue = [{ anchor: c.enemies[0].uid, text: '-12', cls: 'hurt' }];
}

export function applyShotScene(name, seed) {
  newRun(seed);
  if (name === 'combat') {
    // Cover: mid-fight, two intents to read, a full hand, energy to spend.
    stageCombat('battle', 5,
      [inst('immolation-verse'), inst('glass-ward'), inst('venom-ink'), inst('double-quill', true), inst('phoenix-margin')],
      (c) => {
        c.enemies = [
          { uid: 'shot-knight', id: 'furnace-knight', name: 'Furnace Knight', shape: 'knight', body: '#5c3a3a', accent: '#ff9a3d', hp: 41, maxHp: 72, block: 0, status: { burn: 4, vuln: 2 }, moveIdx: 0, elite: false, boss: false },
          { uid: 'shot-moth', id: 'dust-moth', name: 'Dust Moth', shape: 'moth', body: '#a8875c', accent: '#e8d9b0', hp: 18, maxHp: 29, block: 6, status: { poison: 3 }, moveIdx: 1, elite: false, boss: false },
        ];
        c.playerBlock = 8;
        c.playerStatus = { strength: 1, thorns: 3 };
        c.banner = 'Turn 3 — the Knight winds up for <b>11</b>. Block it, or burn him down first?';
      });
  } else if (name === 'map') {
    richDeck();
    G.hp = 58;
    G.gold = 121;
    gainRelic('brass-bookmark');
    // Walk a plausible road so the map shows progress and open choices.
    let node = G.map.floors[0][1];
    for (let step = 0; step < 4; step++) {
      node.done = true;
      G.currentNodeId = node.id;
      G.floor = node.floor;
      node = G.map.byId[node.next[0]];
    }
    G.screen = 'map';
  } else if (name === 'reward') {
    richDeck();
    G.hp = 47;
    G.gold = 196;
    G.floor = 5;
    gainRelic('cinder-crown');
    G.pending = {
      gold: 68, elite: true, relic: 'cinder-crown', healed: false,
      choices: [inst('phoenix-margin'), inst('grand-catalogue'), inst('storm-of-pages')],
    };
    G.screen = 'reward';
  } else if (name === 'boss') {
    stageCombat('boss', 9,
      [inst('final-edition', true), inst('mirror-ward'), inst('acid-margin'), inst('dawn-chorus'), inst('kindling-heart')],
      (c) => {
        c.enemies[0].hp = 96;
        c.enemies[0].status = { burn: 6, poison: 5, vuln: 1 };
        c.enemies[0].moveIdx = 5; // the 22-damage slam
        c.enemies.push({ uid: 'shot-bat', id: 'bookmark-bat', name: 'Bookmark Bat', shape: 'bat', body: '#4a3566', accent: '#b89ae0', hp: 24, maxHp: 27, block: 0, status: {}, moveIdx: 2, elite: false, boss: false });
        c.playerBlock = 12;
        c.playerStatus = { strength: 2, dex: 1 };
        c.banner = 'The Archivist raises a burning fist — <b>ATTACK 22</b> incoming. Spend everything wisely.';
      });
    G.hp = 39;
  } else {
    G.screen = 'title';
  }
}

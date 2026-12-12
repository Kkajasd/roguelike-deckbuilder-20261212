// combat.js — turn-based card combat. Your turn: 3 Energy, a hand of 5,
// enemies telegraphing their next move. End the turn and they act on their
// intents in order. Burn and Poison tick at the start of the owner's turn;
// Vulnerable and Weak make every number a decision.

import { ENERGY_PER_TURN, HAND_SIZE, MAX_HAND, clamp, randInt } from './config.js';
import { cardDef } from './cards.js';
import { ENEMIES, encounterFor } from './enemies.js';
import { G, gainGold, hasRelic, healPlayer, shuffledDeck } from './state.js';
import { playSound } from './audio.js';

let uidCounter = 1;

function fx(anchor, text, cls = '') {
  G.fxQueue.push({ anchor, text, cls });
}

function makeEnemy(id, floor) {
  const def = ENEMIES[id];
  const scale = def.boss ? 1 : 1 + Math.max(0, floor - 2) * 0.06;
  const hp = Math.round(def.hp * scale) + randInt(G.rng, 0, 4);
  return {
    uid: `e${uidCounter++}`,
    id, name: def.name, shape: def.shape, body: def.body, accent: def.accent,
    hp, maxHp: hp, block: 0, status: {}, moveIdx: 0, elite: !!def.elite, boss: !!def.boss,
  };
}

export function startCombat(kind, floor) {
  const ids = encounterFor(G.rng, floor, kind);
  G.combat = {
    kind, floor,
    enemies: ids.map((id) => makeEnemy(id, floor)),
    drawPile: shuffledDeck(),
    hand: [], discard: [], exhaustPile: [],
    energy: 0, turn: 0, busy: false, over: false,
    playerBlock: hasRelic('wax-seal') ? 8 : 0,
    playerStatus: hasRelic('cinder-crown') ? { strength: 1 } : {},
    selected: -1,
    banner: kind === 'boss' ? 'The Ashen Archivist bars the last door.'
      : kind === 'elite' ? 'An elite guardian! Win a relic.' : 'Enemies approach through the smoke…',
  };
  G.fxQueue = [];
  beginPlayerTurn(true);
}

export function currentMove(enemy) {
  const moves = ENEMIES[enemy.id].moves;
  return moves[enemy.moveIdx % moves.length];
}

function drawCards(count) {
  const c = G.combat;
  for (let i = 0; i < count; i++) {
    if (c.drawPile.length === 0) {
      if (c.discard.length === 0) return;
      c.drawPile = c.discard.splice(0).sort(() => G.rng() - 0.5);
      fx('player', 'Reshuffle!', 'status');
    }
    if (c.hand.length < MAX_HAND) c.hand.push(c.drawPile.pop());
  }
}

function beginPlayerTurn(first = false) {
  const c = G.combat;
  c.turn += 1;
  G.stats.turns += 1;
  if (!first) c.playerBlock = 0;
  const bonusEnergy = (c.playerStatus.energyPerTurn || 0) + (first && hasRelic('inkwell') ? 1 : 0);
  c.energy = ENERGY_PER_TURN + bonusEnergy;
  const bonusDraw = (c.playerStatus.drawPerTurn || 0) + (first && hasRelic('brass-bookmark') ? 1 : 0);
  drawCards(HAND_SIZE + bonusDraw);
  c.busy = false;
  c.selected = -1;
  if (!first) c.banner = `Turn ${c.turn} — read their intents, then play your hand.`;
}

function attackDamage(base, attackerStatus, targetStatus) {
  let dmg = base + (attackerStatus.strength || 0);
  if (attackerStatus.weak) dmg = Math.floor(dmg * 0.75);
  if (targetStatus.vuln) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

export function damageEnemy(enemy, raw, { ignoreBlock = false, silent = false } = {}) {
  if (enemy.hp <= 0) return 0;
  let remaining = raw;
  if (!ignoreBlock && enemy.block > 0) {
    const absorbed = Math.min(enemy.block, remaining);
    enemy.block -= absorbed;
    remaining -= absorbed;
    if (!silent && absorbed > 0) fx(enemy.uid, `🛡 ${absorbed}`, 'block');
  }
  enemy.hp -= remaining;
  if (!silent && remaining > 0) fx(enemy.uid, `-${remaining}`, 'hurt');
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    fx(enemy.uid, 'SLAIN!', 'status');
    playSound('kill');
  }
  return remaining;
}

export function damagePlayer(raw, { ignoreBlock = false } = {}) {
  const c = G.combat;
  let remaining = raw;
  if (!ignoreBlock && c.playerBlock > 0) {
    const absorbed = Math.min(c.playerBlock, remaining);
    c.playerBlock -= absorbed;
    remaining -= absorbed;
    if (absorbed > 0) fx('player', `🛡 ${absorbed}`, 'block');
  }
  if (remaining > 0) {
    G.hp -= remaining;
    fx('player', `-${remaining}`, 'hurt');
    G.shake = true;
    playSound('hurt');
  }
  return remaining;
}

function applyStatus(target, key, amount, anchor) {
  target.status[key] = (target.status[key] || 0) + amount;
  const names = { burn: '🔥 Burn', poison: '☠ Poison', vuln: '◎ Vulnerable', weak: '▽ Weak', frail: '◇ Frail', strength: '⬆ Strength' };
  fx(anchor, `${names[key] || key} +${amount}`, 'status');
}

function checkCombatEnd() {
  const c = G.combat;
  if (c.over) return true;
  if (G.hp <= 0) {
    c.over = true;
    G.hp = 0;
    playSound('defeat');
    setTimeout(() => G.onCombatEnd && G.onCombatEnd('defeat'), 900);
    return true;
  }
  if (c.enemies.every((e) => e.hp <= 0)) {
    c.over = true;
    playSound('victory');
    setTimeout(() => G.onCombatEnd && G.onCombatEnd('victory'), 900);
    return true;
  }
  return false;
}

// Play hand[handIdx] at targetUid (required for target:'enemy' cards).
// Returns true if the card was played.
export function playCard(handIdx, targetUid = null) {
  const c = G.combat;
  if (!c || c.busy || c.over) return false;
  const inst = c.hand[handIdx];
  if (!inst) return false;
  const def = cardDef(inst);
  if (def.cost > c.energy) {
    fx('player', 'Not enough Energy!', 'status');
    playSound('deny');
    return false;
  }
  const living = c.enemies.filter((e) => e.hp > 0);
  let targets = [];
  if (def.target === 'enemy') {
    const target = living.find((e) => e.uid === targetUid) || (living.length === 1 ? living[0] : null);
    if (!target) { c.selected = handIdx; return false; } // wait for a target click
    targets = [target];
  } else if (def.target === 'all') {
    targets = living;
  }

  c.energy -= def.cost;
  c.hand.splice(handIdx, 1);
  c.selected = -1;
  const f = def.fx;
  playSound(def.type === 'attack' ? 'attack' : def.type === 'power' ? 'power' : 'skill');

  if (f.block) {
    let block = f.block + (c.playerStatus.dex || 0);
    if (c.playerStatus.frail) block = Math.floor(block * 0.75);
    c.playerBlock += block;
    fx('player', `🛡 +${block}`, 'block');
  }
  if (f.strength) { c.playerStatus.strength = (c.playerStatus.strength || 0) + f.strength; fx('player', `⬆ Strength +${f.strength}`, 'status'); }
  if (f.dex) { c.playerStatus.dex = (c.playerStatus.dex || 0) + f.dex; fx('player', `Dexterity +${f.dex}`, 'status'); }
  if (f.thorns) { c.playerStatus.thorns = (c.playerStatus.thorns || 0) + f.thorns; fx('player', `Thorns +${f.thorns}`, 'status'); }
  if (f.drawPerTurn) { c.playerStatus.drawPerTurn = (c.playerStatus.drawPerTurn || 0) + f.drawPerTurn; fx('player', 'Draw +1 / turn', 'status'); }
  if (f.energyPerTurn) { c.playerStatus.energyPerTurn = (c.playerStatus.energyPerTurn || 0) + f.energyPerTurn; fx('player', 'Energy +1 / turn', 'status'); }
  if (f.energy) { c.energy += f.energy; fx('player', `⚡ +${f.energy}`, 'status'); }
  if (f.heal) { healPlayer(f.heal); fx('player', `+${f.heal} HP`, 'heal'); }

  for (const enemy of targets) {
    if (f.burn) applyStatus(enemy, 'burn', f.burn + (hasRelic('ember-locket') ? 1 : 0), enemy.uid);
    if (f.poison) applyStatus(enemy, 'poison', f.poison, enemy.uid);
    if (f.vuln) applyStatus(enemy, 'vuln', f.vuln, enemy.uid);
    if (f.weak) applyStatus(enemy, 'weak', f.weak, enemy.uid);
    if (f.dmg) {
      const hits = f.hits || 1;
      for (let h = 0; h < hits && enemy.hp > 0; h++) {
        let base = f.dmg;
        if (def.special === 'finisher' && enemy.status.vuln) base += 8;
        if (def.special === 'block-slam') base += c.playerBlock;
        damageEnemy(enemy, attackDamage(base, c.playerStatus, enemy.status));
      }
      if (def.special === 'revenant' && enemy.hp <= 0) {
        c.playerStatus.strength = (c.playerStatus.strength || 0) + 2;
        fx('player', '⬆ Strength +2', 'status');
      }
    }
  }
  if (f.draw) drawCards(f.draw);

  if (def.type === 'power' || f.exhaust) c.exhaustPile.push(inst);
  else c.discard.push(inst);
  checkCombatEnd();
  return true;
}

function tickDamageOverTime(enemy) {
  if (enemy.status.poison > 0) {
    fx(enemy.uid, `☠ ${enemy.status.poison}`, 'status');
    damageEnemy(enemy, enemy.status.poison, { ignoreBlock: true, silent: true });
    enemy.status.poison -= 1;
    if (enemy.status.poison <= 0) delete enemy.status.poison;
  }
  if (enemy.hp > 0 && enemy.status.burn > 0) {
    fx(enemy.uid, `🔥 ${enemy.status.burn}`, 'status');
    damageEnemy(enemy, enemy.status.burn, { silent: true });
    enemy.status.burn = Math.floor(enemy.status.burn / 2);
    if (enemy.status.burn <= 0) delete enemy.status.burn;
  }
}

function decayStatuses(status) {
  for (const key of ['vuln', 'weak', 'frail']) {
    if (status[key]) {
      status[key] -= 1;
      if (status[key] <= 0) delete status[key];
    }
  }
}

function enemyAct(enemy) {
  const c = G.combat;
  const move = currentMove(enemy);
  enemy.moveIdx += 1;
  if (move.kind === 'attack') {
    const hits = move.hits || 1;
    for (let h = 0; h < hits; h++) {
      damagePlayer(attackDamage(move.dmg, enemy.status, {}));
      if (c.playerStatus.thorns) damageEnemy(enemy, c.playerStatus.thorns);
      if (G.hp <= 0) return;
    }
    if (move.apply) for (const [k, v] of Object.entries(move.apply)) applyStatus({ status: c.playerStatus }, k, v, 'player');
  } else if (move.kind === 'defend') {
    enemy.block += move.block || 0;
    fx(enemy.uid, `🛡 +${move.block || 0}`, 'block');
    if (move.strength) applyStatus(enemy, 'strength', move.strength, enemy.uid);
  } else if (move.kind === 'buff') {
    if (move.strength) applyStatus(enemy, 'strength', move.strength, enemy.uid);
    if (move.block) { enemy.block += move.block; fx(enemy.uid, `🛡 +${move.block}`, 'block'); }
  } else if (move.kind === 'hex') {
    for (const [k, v] of Object.entries(move.apply || {})) applyStatus({ status: c.playerStatus }, k, v, 'player');
    playSound('hex');
  } else if (move.kind === 'summon') {
    if (c.enemies.filter((e) => e.hp > 0).length < 3) {
      const ally = makeEnemy(move.summon, c.floor);
      c.enemies.push(ally);
      fx(ally.uid, 'Summoned!', 'status');
    } else {
      enemy.block += 10;
      fx(enemy.uid, '🛡 +10', 'block');
    }
  }
}

// End turn: discard the hand, enemies act on their intents one by one
// (with pauses so damage numbers land), then a fresh hand is drawn.
export function endTurn(onStep) {
  const c = G.combat;
  if (!c || c.busy || c.over) return;
  c.busy = true;
  c.selected = -1;
  c.discard.push(...c.hand.splice(0));
  c.banner = 'Enemy turn — their intents come due…';
  playSound('endturn');
  onStep();

  const actors = c.enemies.filter((e) => e.hp > 0);
  let i = 0;
  const step = () => {
    if (checkCombatEnd()) { onStep(); return; }
    if (i >= actors.length) {
      decayStatuses(c.playerStatus);
      beginPlayerTurn(false);
      onStep();
      return;
    }
    const enemy = actors[i++];
    if (enemy.hp > 0) {
      enemy.block = 0;
      tickDamageOverTime(enemy);
      if (enemy.hp > 0) enemyAct(enemy);
      decayStatuses(enemy.status);
    }
    onStep();
    setTimeout(step, 620);
  };
  setTimeout(step, 420);
}

// Gold and healing paid out when a fight is won.
export function combatRewards(kind, floor) {
  const base = kind === 'boss' ? 120 : kind === 'elite' ? randInt(G.rng, 55, 80) : randInt(G.rng, 18, 32) + floor * 2;
  const gold = gainGold(base);
  if (hasRelic('paper-crane')) healPlayer(7);
  return { gold };
}

export { clamp };

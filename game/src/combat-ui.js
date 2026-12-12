// combat-ui.js — the fight screen: Wren on the left, enemies on the right
// with intent pills over their heads, energy orb, draw/discard/exhaust
// piles, and the fanned hand along the bottom. Everything a screenshot
// needs to prove "roguelike deckbuilder" is on this one screen.

import { cardDef } from './cards.js';
import { currentMove } from './combat.js';
import { intentLabel } from './enemies.js';
import { G } from './state.js';
import { enemySvg, wrenSvg } from './art.js';
import { blockChipHtml, cardHtml, hpBarHtml, statusChipsHtml } from './cards-ui.js';

function enemyPositions(count) {
  if (count === 1) return [880];
  if (count === 2) return [760, 1010];
  return [660, 880, 1100];
}

function fighterHtml() {
  const c = G.combat;
  const player = `<div class="fighter" data-anchor="player" style="left:70px;top:112px">
    <div class="sprite">${wrenSvg(198)}</div>
    <div class="fname">Wren, Ledger-Keeper</div>
    ${hpBarHtml(G.hp, G.maxHp, true)}
    ${blockChipHtml(c.playerBlock)}
    ${statusChipsHtml(c.playerStatus)}
  </div>`;
  const xs = enemyPositions(c.enemies.length);
  const enemies = c.enemies.map((enemy, i) => {
    const move = currentMove(enemy);
    const targetable = c.selected >= 0 && enemy.hp > 0;
    return `<div class="fighter${enemy.hp <= 0 ? ' dead' : ''}${targetable ? ' targetable' : ''}"
        data-anchor="${enemy.uid}" data-act="target" data-arg="${enemy.uid}"
        style="left:${xs[i] - 115}px;top:100px">
      <div><span class="intent ${move.kind}">${intentLabel(move, enemy)}</span></div>
      <div class="sprite">${enemySvg(enemy, enemy.boss ? 226 : 192)}</div>
      <div class="fname">${enemy.name}${enemy.elite ? ' ★' : ''}</div>
      ${hpBarHtml(enemy.hp, enemy.maxHp)}
      ${blockChipHtml(enemy.block)}
      ${statusChipsHtml(enemy.status)}
    </div>`;
  }).join('');
  return player + enemies;
}

function handHtml() {
  const c = G.combat;
  const n = c.hand.length;
  const cards = c.hand.map((inst, i) => {
    const def = cardDef(inst);
    const playable = !c.busy && !c.over && def.cost <= c.energy;
    const tilt = n > 1 ? (i - (n - 1) / 2) * 4.5 : 0;
    const lift = n > 1 ? Math.abs(i - (n - 1) / 2) * 7 : 0;
    return cardHtml(inst, {
      playable,
      selected: c.selected === i,
      keyHint: i < 9 ? String(i + 1) : '0',
      act: 'play-card',
      arg: String(i),
      style: `transform:rotate(${tilt}deg) translateY(${lift}px)`,
    });
  }).join('');
  return `<div class="hand">${cards}</div>`;
}

export function combatScreenHtml() {
  const c = G.combat;
  const targeting = c.selected >= 0
    ? ' — <b>choose a target</b> (click an enemy, Esc to cancel)' : '';
  return `<div class="arena${G.shake ? ' shake' : ''}">
    <div class="turn-banner">${c.banner}${targeting}</div>
    <div class="floor-line"></div>
    ${fighterHtml()}
    <div class="energy-orb" title="Energy: spend it to play cards; refills each turn">
      <div class="enum">${c.energy}</div><div class="elabel">ENERGY</div>
    </div>
    <div class="pile draw" data-act="view-pile" data-arg="draw" title="Your draw pile — click to look">
      <div class="pnum">${c.drawPile.length}</div><div class="plabel">DRAW PILE</div></div>
    <div class="pile exhaust" data-act="view-pile" data-arg="exhaust" title="Exhausted cards are gone for this fight">
      <div class="pnum">${c.exhaustPile.length}</div><div class="plabel">EXHAUST</div></div>
    <div class="pile discard" data-act="view-pile" data-arg="discard" title="Discard pile — reshuffled when the draw pile runs out">
      <div class="pnum">${c.discard.length}</div><div class="plabel">DISCARD</div></div>
    <button class="end-turn" data-act="end-turn" ${c.busy || c.over ? 'disabled' : ''}>END TURN ▸</button>
    ${handHtml()}
  </div>`;
}

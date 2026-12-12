// Combat engine + combat screen: energy, hand, block, Burn/Poison/
// Vulnerable/Weak, enemy intents, relic hooks, damage floaters.
import { cardDef, cardText, cardCost } from './cards.js';
import { ENEMIES, NORMAL_POOL, ELITE_POOL } from './enemies.js';
import { heroSVG, enemySVG, cardArtSVG } from './art.js';
import { shuffle, pick } from './state.js';
import { sfx } from './audio.js';

function spawnEnemy(run, key) {
  const d = ENEMIES[key];
  const hp = d.hp[0] + Math.floor(run.rng() * (d.hp[1] - d.hp[0] + 1));
  return { key, name: d.name, art: d.art, scale: d.scale, hp, maxHp: hp, block: 0,
    str: 0, burn: 0, poison: 0, vuln: 0, weak: 0, moveIdx: Math.floor(run.rng() * d.moves.length) };
}
export function intentOf(e) { return ENEMIES[e.key].moves[e.moveIdx % ENEMIES[e.key].moves.length]; }

export function startCombat(run, nodeType) {
  const f = run.floor;
  let keys;
  if (nodeType === 'boss') keys = ['ashen_archivist', 'bookmark_bat'];
  else if (nodeType === 'elite') keys = [pick(run.rng, ELITE_POOL)];
  else {
    const n = f >= 4 && run.rng() < 0.45 ? 2 : (run.rng() < 0.2 ? 2 : 1);
    keys = Array.from({ length: n }, () => pick(run.rng, NORMAL_POOL));
    if (keys.length === 2 && keys[0] === keys[1]) keys[1] = pick(run.rng, NORMAL_POOL);
  }
  const c = {
    nodeType, turn: 0, over: false, won: false, selected: -1,
    enemies: keys.map(k => spawnEnemy(run, k)),
    drawPile: shuffle(run.rng, run.deck), hand: [], discard: [], exhaust: [],
    hero: { block: 0, str: 0, dex: 0, thorns: 0, weak: 0, vuln: 0, energy: 3, drawPower: 0, burnPower: 0 },
    log: '',
  };
  if (run.relics.includes('ember_locket')) c.hero.str += 1;
  if (run.relics.includes('wax_seal')) c.hero.block += 8;
  run.combat = c;
  beginTurn(run, true);
  c.log = nodeType === 'boss' ? 'The Ashen Archivist raises a burning fist — spend everything wisely.'
    : `${c.enemies.map(e => e.name).join(' and ')} block${c.enemies.length > 1 ? '' : 's'} the aisle. Read the intents, then strike.`;
  return c;
}
function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = shuffle(run.rng, c.discard); c.discard = [];
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}
function beginTurn(run, first = false) {
  const c = run.combat, h = c.hero;
  c.turn++;
  h.block = first ? h.block : 0;
  h.energy = 3 + (run.relics.includes('inkwell') && c.turn % 3 === 0 ? 1 : 0);
  if (h.burnPower) c.enemies.forEach(e => { if (e.hp > 0) e.burn += h.burnPower; });
  // damage-over-time ticks at the start of the owner's turn
  c.enemies.forEach(e => {
    if (e.hp <= 0) return;
    if (e.burn > 0) { hurtEnemy(run, e, e.burn, true); e.burn = Math.max(0, e.burn - 1); }
    if (e.hp > 0 && e.poison > 0) { hurtEnemy(run, e, e.poison, true); e.poison = Math.max(0, e.poison - 1); }
  });
  let n = 5 + h.drawPower + (first && run.relics.includes('brass_bookmark') ? 1 : 0);
  drawCards(run, n);
  c.selected = -1;
  checkEnd(run);
}
function hurtEnemy(run, e, raw, pierce = false) {
  let dmg = raw;
  if (!pierce && e.vuln > 0) dmg = Math.floor(dmg * 1.5);
  if (!pierce && e.block > 0) { const absorbed = Math.min(e.block, dmg); e.block -= absorbed; dmg -= absorbed; }
  e.hp = Math.max(0, e.hp - dmg);
  pushFx(run, e, dmg > 0 ? `-${dmg}` : 'BLOCKED', dmg > 0 ? '#ffd34d' : '#bcd7ff', dmg >= 20 ? 46 : 36);
  return dmg;
}
function hurtHero(run, raw) {
  const c = run.combat, h = c.hero;
  let dmg = raw;
  if (h.vuln > 0) dmg = Math.floor(dmg * 1.5);
  if (run.relics.includes('ash_amulet')) dmg = Math.max(0, dmg - 2);
  if (h.block > 0) { const absorbed = Math.min(h.block, dmg); h.block -= absorbed; dmg -= absorbed; }
  run.hp = Math.max(0, run.hp - dmg);
  pushFx(run, 'hero', dmg > 0 ? `-${dmg}` : 'BLOCKED', dmg > 0 ? '#ff8f8f' : '#bcd7ff', 38);
  if (dmg > 0 && run.sound) sfx.hurt();
  return dmg;
}
function pushFx(run, who, text, color, size) {
  run.fx = run.fx || [];
  run.fx.push({ who: who === 'hero' ? 'hero' : run.combat.enemies.indexOf(who), text, color, size, id: Math.random() });
}
function checkEnd(run) {
  const c = run.combat;
  if (run.hp <= 0) { c.over = true; c.won = false; }
  else if (c.enemies.every(e => e.hp <= 0)) { c.over = true; c.won = true; }
  return c.over;
}
export function playCard(run, handIdx, targetIdx = 0) {
  const c = run.combat, h = c.hero;
  const inst = c.hand[handIdx];
  if (!inst || c.over) return false;
  const d = cardDef(inst), cost = cardCost(inst);
  if (cost > h.energy) { c.log = 'Not enough Energy for that card.'; return false; }
  const living = c.enemies.filter(e => e.hp > 0);
  let target = c.enemies[targetIdx];
  if (d.target === 'enemy' && (!target || target.hp <= 0)) target = living[0];
  h.energy -= cost;
  c.hand.splice(handIdx, 1);
  const fx = d.fx;
  const targets = d.target === 'all' ? living : d.target === 'enemy' ? [target] : [];
  let dealt = 0, killed = false;
  for (const e of targets) {
    if (fx.dmg) {
      const hits = fx.hits || 1;
      for (let i = 0; i < hits && e.hp > 0; i++) {
        let raw = fx.dmg + h.str;
        if (h.weak > 0) raw = Math.floor(raw * 0.75);
        dealt += hurtEnemy(run, e, Math.max(0, raw));
      }
      if (run.sound) sfx.hit();
    }
    if (e.hp > 0) {
      if (fx.burn) e.burn += fx.burn;
      if (fx.poison) e.poison += fx.poison;
      if (fx.vuln) e.vuln += fx.vuln;
      if (fx.weak) e.weak += fx.weak;
    }
    if (e.hp <= 0) killed = true;
  }
  if (d.id === 'colophon' || inst.id === 'colophon') h.block += dealt;
  if (fx.block) { h.block += fx.block + h.dex; if (run.sound) sfx.block(); }
  if (fx.thorns) h.thorns += fx.thorns;
  if (fx.str) h.str += fx.str;
  if (fx.dex) h.dex += fx.dex;
  if (fx.energy) h.energy += fx.energy;
  if (fx.self) run.hp = Math.max(1, run.hp - fx.self);
  if (fx.heal) run.hp = Math.min(run.maxHp, run.hp + fx.heal);
  if (fx.drawPower) h.drawPower += fx.drawPower;
  if (fx.burnPower) h.burnPower += fx.burnPower;
  if (inst.id === 'red_ink' && killed && fx.energy) h.energy += fx.energy;
  if (fx.draw) drawCards(run, fx.draw);
  (d.exhaust || d.type === 'POWER' ? c.exhaust : c.discard).push(inst);
  if (run.sound) sfx.card();
  c.selected = -1;
  c.log = `${d.name} — ${targets.length ? targets.map(e => e.name).join(', ') : 'the ledger glows'}.`;
  checkEnd(run);
  return true;
}
export function endTurn(run) {
  const c = run.combat, h = c.hero;
  if (c.over) return;
  c.discard.push(...c.hand); c.hand = [];
  for (const e of c.enemies) {
    if (e.hp <= 0 || run.hp <= 0) continue;
    const m = intentOf(e);
    e.block = 0;
    if (m.kind === 'atk') {
      const hits = m.hits || 1;
      for (let i = 0; i < hits && run.hp > 0; i++) {
        let raw = m.dmg + e.str;
        if (e.weak > 0) raw = Math.floor(raw * 0.75);
        hurtHero(run, Math.max(0, raw));
        if (h.thorns > 0 && e.hp > 0) hurtEnemy(run, e, h.thorns, true);
      }
      c.log = `${e.name} hits for ${m.dmg + e.str}${hits > 1 ? ` ×${hits}` : ''}.`;
    } else if (m.kind === 'buff') { e.str += m.str; c.log = `${e.name} gathers strength (+${m.str}).`; }
    else if (m.kind === 'def') { e.block += m.block; c.log = `${e.name} braces behind ${m.block} Block.`; }
    else if (m.kind === 'hex') {
      if (m.weak) h.weak += m.weak;
      if (m.vuln) h.vuln += m.vuln;
      c.log = `${e.name} hexes you${m.weak ? ' — Weak' : ''}${m.vuln ? ' — Vulnerable' : ''}.`;
    }
    e.moveIdx++;
    if (e.vuln > 0) e.vuln--;
    if (e.weak > 0) e.weak--;
  }
  if (h.weak > 0) h.weak--;
  if (h.vuln > 0) h.vuln--;
  if (!checkEnd(run)) { beginTurn(run); if (run.sound) sfx.turn(); }
}

/* ---------------- rendering ---------------- */
function chips(list) {
  const out = list.filter(([, v]) => v > 0).map(([cls, v, label]) =>
    `<span class="chip ${cls}">${label} ${v}</span>`).join('');
  return out ? `<div class="chips">${out}</div>` : '';
}
export function cardHTML(inst, idx, playable, selected) {
  const d = cardDef(inst);
  const rot = idx === undefined ? 0 : (idx - 2) * 2.4;
  return `<div class="card ${d.rarity} ${playable === false ? 'unplayable' : ''} ${selected ? 'selected' : ''}"
    ${idx !== undefined ? `data-hand="${idx}" style="transform:rotate(${rot}deg) translateY(${Math.abs(idx - 2) * 7}px)"` : ''}>
    <div class="cost">${cardCost(inst)}</div>${idx !== undefined ? `<div class="hotkey">${idx + 1}</div>` : ''}
    <div class="cname ${inst.up ? 'up' : ''}">${d.name}</div>
    <div class="cart">${cardArtSVG(d.art, d.hue)}</div>
    <div class="ctype">${d.type}</div>
    <div class="ctext">${cardText(inst)}</div>
    <div class="crarity ${d.rarity}">${d.rarity.toUpperCase()}</div></div>`;
}
export function combatHTML(run) {
  const c = run.combat, h = c.hero;
  const nextThreat = c.enemies.filter(e => e.hp > 0).map(e => {
    const m = intentOf(e);
    return m.kind === 'atk' ? (m.dmg + e.str) * (m.hits || 1) : 0;
  }).reduce((a, b) => a + b, 0);
  const banner = c.over
    ? (c.won ? '✦ The aisle is clear! ✦' : 'The ledger closes…')
    : `Turn ${c.turn} — incoming <span class="danger">${nextThreat} damage</span>. Block it, or burn them down first?`;
  const hero = `<div class="fighter" style="left:88px;top:100px;width:280px">
    <div class="art bob">${heroSVG(236)}</div>
    <div class="fname">Wren, Ledger-Keeper</div>
    <div class="hpbar hero"><div class="hpfill" style="width:${100 * run.hp / run.maxHp}%"></div>
      <div class="hptext">♥ ${run.hp} / ${run.maxHp}</div></div>
    ${chips([['block', h.block, '🛡 Block'], ['buff', h.str, '↑ Str'], ['buff', h.dex, '↑ Dex'],
             ['buff', h.thorns, '🌵 Thorns'], ['weak', h.weak, 'Weak'], ['vuln', h.vuln, 'Vuln']])}
  </div>`;
  const spots = c.enemies.length === 1 ? [{ x: 800, s: 1.14 }] : [{ x: 636, s: 1.02 }, { x: 948, s: 1.02 }];
  const foes = c.enemies.map((e, i) => {
    if (e.hp <= 0) return '';
    const m = intentOf(e), spot = spots[i] || spots[1];
    const kindCls = m.kind === 'atk' ? 'atk' : m.kind;
    const icon = m.kind === 'atk' ? '⚔' : m.kind === 'buff' ? '↑' : m.kind === 'def' ? '🛡' : '☠';
    return `<div class="fighter targetable" data-enemy="${i}" style="left:${spot.x}px;top:${c.enemies.length === 1 ? 92 : 98}px;width:300px">
      <div><span class="intent ${kindCls}">${icon} ${m.label}</span></div>
      <div class="art bob" style="animation-delay:${i * 0.7}s">${enemySVG(e.art, Math.round(222 * e.scale * spot.s))}</div>
      <div class="fname">${e.name}</div>
      <div class="hpbar"><div class="hpfill" style="width:${100 * e.hp / e.maxHp}%"></div>
        <div class="hptext">♥ ${e.hp} / ${e.maxHp}</div></div>
      ${chips([['block', e.block, '🛡 Block'], ['burn', e.burn, '🔥 Burn'], ['poison', e.poison, '☠ Poison'],
               ['vuln', e.vuln, '◎ Vuln'], ['weak', e.weak, 'Weak'], ['buff', e.str, '↑ Str']])}
    </div>`;
  }).join('');
  const hand = c.hand.map((inst, i) =>
    cardHTML(inst, i, cardCost(inst) <= h.energy, c.selected === i)).join('');
  return `<div class="banner"><span class="line">${banner}</span></div>
    ${hero}${foes}
    <div class="energyorb"><div class="num">${h.energy}</div><div class="lbl">ENERGY</div></div>
    <div class="pile draw"><div class="num">${c.drawPile.length}</div><div class="lbl">DRAW PILE</div></div>
    <div id="hand">${hand}</div>
    <button id="endturn">END TURN ▶</button>
    <div class="pile exhaust"><div class="num">${c.exhaust.length}</div><div class="lbl">EXHAUST</div></div>
    <div class="pile discard"><div class="num">${c.discard.length}</div><div class="lbl">DISCARD</div></div>
    <div class="logline">${c.log || ''}</div>`;
}

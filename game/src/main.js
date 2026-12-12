// Boot, HUD, screen routing, input, rewards/shop/events, and the
// deterministic ?shot= staging used for the entry screenshots.
import { backdropSVG } from './art.js';
import { RELICS, REWARD_POOL, cardDef, cardCost } from './cards.js';
import { newRun, nodeById, pick, shuffle, FLOORS } from './state.js';
import { startCombat, playCard, endTurn, combatHTML } from './combat.js';
import { titleHTML, mapHTML, rewardHTML, shopHTML, restHTML, eventHTML, endHTML,
         deckOverlayHTML, helpOverlayHTML, upgradeOverlayHTML, removeOverlayHTML } from './screens.js';
import { sfx, startDrone } from './audio.js';

const $ = s => document.querySelector(s);
const params = new URLSearchParams(location.search);
let run = newRun(Number(params.get('seed')) || (Date.now() % 100000000));
run.screen = 'title';

function fitStage() {
  const s = Math.min(innerWidth / 1280, innerHeight / 720);
  $('#stage').style.transform = `translate(-50%,-50%) scale(${s})`;
}
addEventListener('resize', fitStage);

function hudHTML() {
  if (run.screen === 'title') return '';
  return `<span class="logo"><span class="flame">🔥</span> EMBERFALL LEDGER</span>
    <span class="hudstat hpstat">♥ ${run.hp}<small>/${run.maxHp}</small></span>
    <span class="hudstat goldstat">🪙 ${run.gold}</span>
    <span class="hudstat floorstat">🗺 floor ${Math.min(run.floor + 1, FLOORS)}<small>/${FLOORS}</small></span>
    <span class="relicchips">${run.relics.map(r =>
      `<span class="relicchip" title="${RELICS[r].text}">${RELICS[r].icon} ${RELICS[r].name}</span>`).join('')}</span>
    <button class="hudbtn" data-act="deck">🃏 Deck (${run.deck.length})</button>
    <button class="hudbtn" data-act="help">? Help</button>
    <button class="hudbtn" data-act="sound">${run.sound ? '🔊' : '🔇'} Sound</button>`;
}
function render() {
  $('#hud').innerHTML = hudHTML();
  const scr = $('#screen');
  if (run.screen === 'title') scr.innerHTML = titleHTML();
  else if (run.screen === 'map') scr.innerHTML = mapHTML(run);
  else if (run.screen === 'combat') scr.innerHTML = combatHTML(run);
  else if (run.screen === 'reward') scr.innerHTML = rewardHTML(run);
  else if (run.screen === 'shop') scr.innerHTML = shopHTML(run);
  else if (run.screen === 'rest') scr.innerHTML = restHTML(run);
  else if (run.screen === 'event') scr.innerHTML = eventHTML(run);
  else if (run.screen === 'end') scr.innerHTML = endHTML(run, run.wonRun);
  flushFx();
}
function flushFx() {
  if (!run.fx || !run.fx.length) return;
  const spots = run.combat && run.combat.enemies.length === 1 ? [{ x: 950 }] : [{ x: 786 }, { x: 1098 }];
  for (const f of run.fx) {
    const el = document.createElement('div');
    el.className = 'floater';
    el.textContent = f.text;
    const x = f.who === 'hero' ? 228 : (spots[f.who] || spots[0]).x;
    el.style.cssText = `left:${x - 30}px;top:196px;font-size:${f.size}px;color:${f.color}`;
    $('#fx').appendChild(el);
    setTimeout(() => el.remove(), 1100);
  }
  run.fx = [];
}
function openOverlay(html) { const o = $('#overlay'); o.innerHTML = html; o.classList.add('open'); }
function closeOverlay() { const o = $('#overlay'); o.classList.remove('open'); o.innerHTML = ''; }

function toMap() {
  run.screen = 'map';
  if (!run.currentNode) run.available = run.map[0].map(n => n.id);
  else {
    const cur = nodeById(run.map, run.currentNode);
    run.available = cur ? cur.next : [];
  }
  render();
}
function enterNode(id) {
  const node = nodeById(run.map, id);
  if (!node) return;
  node.done = true;
  run.currentNode = id;
  run.floor = node.floor;
  if (['battle', 'elite', 'boss'].includes(node.type)) {
    startCombat(run, node.type);
    run.screen = 'combat';
  } else if (node.type === 'shop') { makeShop(); run.screen = 'shop'; }
  else if (node.type === 'rest') run.screen = 'rest';
  else if (node.type === 'treasure') {
    const relic = grantRelic();
    run.pendingReward = { title: 'Treasure of the stacks!', gold: 40 + Math.floor(run.rng() * 30),
      relic, cards: rollRewardCards() };
    run.gold += run.pendingReward.gold;
    run.screen = 'reward';
  } else { makeEvent(); run.screen = 'event'; }
  render();
}
function rollRewardCards() {
  const pool = shuffle(run.rng, REWARD_POOL);
  const picked = [];
  for (const id of pool) {
    const r = run.rng();
    const want = r < 0.12 ? 'rare' : r < 0.45 ? 'uncommon' : 'common';
    const found = pool.find(x => !picked.includes(x) && cardDef({ id: x }).rarity === want) || id;
    if (!picked.includes(found)) picked.push(found);
    if (picked.length === 3) break;
  }
  return picked.map(id => ({ id, up: false }));
}
function grantRelic() {
  const missing = Object.keys(RELICS).filter(r => !run.relics.includes(r));
  if (!missing.length) return null;
  const relic = pick(run.rng, missing);
  run.relics.push(relic);
  return relic;
}
function afterCombat() {
  const c = run.combat;
  if (!c.won) { run.screen = 'end'; run.wonRun = false; if (run.sound) sfx.lose(); render(); return; }
  if (c.nodeType === 'boss') { run.screen = 'end'; run.wonRun = true; if (run.sound) sfx.win(); render(); return; }
  const gold = c.nodeType === 'elite' ? 55 + Math.floor(run.rng() * 25) : 18 + Math.floor(run.rng() * 22);
  run.gold += gold;
  run.hp = Math.min(run.maxHp, run.hp + 5); // catch your breath between aisles
  if (run.relics.includes('cinder_crown')) run.hp = Math.min(run.maxHp, run.hp + 4);
  run.pendingReward = {
    title: c.nodeType === 'elite' ? 'Elite defeated!' : 'Victory!',
    gold, relic: c.nodeType === 'elite' ? grantRelic() : null, cards: rollRewardCards(),
  };
  if (run.sound) sfx.coin();
  run.screen = 'reward';
  render();
}
function makeShop() {
  const cards = rollRewardCards().map(inst => ({
    kind: 'card', inst, sold: false,
    price: { common: 45, uncommon: 70, rare: 130 }[cardDef(inst).rarity] + Math.floor(run.rng() * 15),
  }));
  const missing = Object.keys(RELICS).filter(r => !run.relics.includes(r));
  const items = [...cards];
  if (missing.length) items.push({ kind: 'relic', relic: pick(run.rng, missing), sold: false, price: 150 });
  run.shop = { items, removed: false };
}
const EVENTS = [
  { icon: '📚', title: 'The Whispering Stack', text: 'A shelf of unsigned first editions hums your name. One page is warm to the touch.',
    choices: [
      { label: 'Read it — gain a random card, lose 6 HP', apply(r) { r.hp = Math.max(1, r.hp - 6); r.deck.push({ id: pick(r.rng, REWARD_POOL), up: false }); } },
      { label: 'Shelve it — heal 10 HP', apply(r) { r.hp = Math.min(r.maxHp, r.hp + 10); } } ] },
  { icon: '🪙', title: 'A Gambler of Margins', text: 'A moth in a waistcoat offers double-or-nothing on your purse, payable in ink.',
    choices: [
      { label: 'Bet 40 gold', apply(r) { if (r.gold >= 40) { r.gold -= 40; if (r.rng() < 0.55) r.gold += 95; } } },
      { label: 'Walk away — gain 15 gold', apply(r) { r.gold += 15; } } ] },
  { icon: '🔥', title: 'The Proofing Fire', text: 'Editors once burned weak drafts here. The coals still know how.',
    choices: [
      { label: 'Burn a weak page — remove a random starter card', apply(r) {
          const i = r.deck.findIndex(c => ['quill_strike', 'ledger_guard'].includes(c.id));
          if (i >= 0) r.deck.splice(i, 1); } },
      { label: 'Warm your hands — heal 14 HP', apply(r) { r.hp = Math.min(r.maxHp, r.hp + 14); } } ] },
];
function makeEvent() { run.event = pick(run.rng, EVENTS); }

function tryPlayCard(idx) {
  const c = run.combat, inst = c.hand[idx];
  if (!inst) return;
  if (cardCost(inst) > c.hero.energy) { c.log = 'Not enough Energy for that card.'; render(); return; }
  const living = c.enemies.filter(e => e.hp > 0);
  if (cardDef(inst).target === 'enemy' && living.length > 1) {
    c.selected = c.selected === idx ? -1 : idx;
    c.log = c.selected >= 0 ? `Aim ${cardDef(inst).name} — click an enemy.` : c.log;
    render(); return;
  }
  playCard(run, idx, c.enemies.findIndex(e => e.hp > 0));
  render();
  if (run.combat.over) setTimeout(afterCombat, 900);
}

document.addEventListener('click', ev => {
  const t = ev.target;
  const act = t.closest('[data-act]')?.dataset.act;
  const nodeEl = t.closest('[data-node]');
  const handEl = t.closest('[data-hand]');
  const enemyEl = t.closest('[data-enemy]');
  const rewardEl = t.closest('[data-reward]');
  const shopEl = t.closest('[data-shop]');
  const eventEl = t.closest('[data-event]');
  const upgradeEl = t.closest('[data-upgrade]');
  const removeEl = t.closest('[data-remove]');
  if (run.sound && act) startDrone();
  if (act === 'start' || act === 'restart') {
    const seed = run.seed;
    run = newRun(act === 'restart' ? (Date.now() % 100000000) : seed);
    toMap(); return;
  }
  if (act === 'deck') return openOverlay(deckOverlayHTML(run));
  if (act === 'help') return openOverlay(helpOverlayHTML());
  if (act === 'close-overlay') return closeOverlay();
  if (act === 'sound') { run.sound = !run.sound; return render(); }
  if (act === 'skip-reward') { run.pendingReward = null; return toMap(); }
  if (act === 'leave') return toMap();
  if (act === 'shop-remove') return openOverlay(removeOverlayHTML(run));
  if (act === 'rest-heal') { run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3)); return toMap(); }
  if (act === 'rest-upgrade') return openOverlay(upgradeOverlayHTML(run));
  if (nodeEl) return enterNode(nodeEl.dataset.node);
  if (rewardEl) {
    run.deck.push(run.pendingReward.cards[Number(rewardEl.dataset.reward)]);
    run.pendingReward = null;
    if (run.sound) sfx.card();
    return toMap();
  }
  if (shopEl) {
    const it = run.shop.items[Number(shopEl.dataset.shop)];
    if (it && !it.sold && run.gold >= it.price) {
      run.gold -= it.price; it.sold = true;
      if (it.kind === 'card') run.deck.push(it.inst); else run.relics.push(it.relic);
      if (run.sound) sfx.coin();
    }
    return render();
  }
  if (eventEl) { run.event.choices[Number(eventEl.dataset.event)].apply(run); return toMap(); }
  if (upgradeEl) { run.deck[Number(upgradeEl.dataset.upgrade)].up = true; closeOverlay(); return toMap(); }
  if (removeEl) {
    if (run.gold >= 75) { run.gold -= 75; run.deck.splice(Number(removeEl.dataset.remove), 1); run.shop.removed = true; }
    closeOverlay(); return render();
  }
  if (run.screen === 'combat' && !run.combat.over) {
    if (t.closest('#endturn')) {
      endTurn(run); render();
      if (run.combat.over) setTimeout(afterCombat, 900);
      return;
    }
    if (enemyEl && run.combat.selected >= 0) {
      playCard(run, run.combat.selected, Number(enemyEl.dataset.enemy));
      render();
      if (run.combat.over) setTimeout(afterCombat, 900);
      return;
    }
    if (handEl) return tryPlayCard(Number(handEl.dataset.hand));
  }
});
document.addEventListener('keydown', ev => {
  if (run.screen !== 'combat' || run.combat.over) return;
  if (ev.key >= '1' && ev.key <= '9') tryPlayCard(Number(ev.key) - 1);
  else if (ev.key === 'e' || ev.key === 'E' || ev.key === ' ') {
    ev.preventDefault();
    endTurn(run); render();
    if (run.combat.over) setTimeout(afterCombat, 900);
  }
});

/* ---------- deterministic screenshot staging ---------- */
function stageShot(name) {
  run = newRun(20261212);
  const deck16 = ['quill_strike','quill_strike','quill_strike','ledger_guard','ledger_guard','ledger_guard',
    'kindling','immolation','venom_ink','double_quill','glass_ward','phoenix_margin','mirror_ward',
    'acid_margin','dawn_chorus','final_edition'];
  run.deck = deck16.map(id => ({ id, up: false }));
  if (name === 'combat' || name === 'boss') {
    const boss = name === 'boss';
    run.floor = boss ? 9 : 5;
    run.hp = boss ? 39 : 54; run.gold = 143;
    run.relics = ['ember_locket', 'wax_seal'];
    run.currentNode = boss ? 'boss' : run.map[5][1].id;
    startCombat(run, boss ? 'boss' : 'battle');
    const c = run.combat;
    c.turn = boss ? 4 : 3;
    if (boss) {
      c.enemies[0].hp = 74; c.enemies[0].maxHp = 124;
      c.enemies[0].burn = 6; c.enemies[0].poison = 5; c.enemies[0].vuln = 1; c.enemies[0].moveIdx = 0;
      c.enemies[1].hp = 24; c.enemies[1].maxHp = 27; c.enemies[1].moveIdx = 1;
      c.hero.block = 12; c.hero.str = 2; c.hero.dex = 1;
      c.hand = ['final_edition','mirror_ward','acid_margin','dawn_chorus','kindling'].map(id => ({ id, up: false }));
      c.log = 'The Archivist raises a burning fist — ATTACK 18 incoming. Spend everything wisely.';
    } else {
      c.enemies = c.enemies.slice(0, 2);
      while (c.enemies.length < 2) { startCombat(run, 'battle'); Object.assign(c, run.combat); }
      // force the cover matchup: Furnace Knight + Dust Moth
      run.floor = 5;
      c.enemies[0] = { key:'furnace_knight', name:'Furnace Knight', art:'knight', scale:1, hp:35, maxHp:58,
        block:0, str:0, burn:4, poison:0, vuln:2, weak:0, moveIdx:0 };
      c.enemies[1] = { key:'dust_moth', name:'Dust Moth', art:'moth', scale:0.92, hp:18, maxHp:29,
        block:6, str:0, burn:0, poison:3, vuln:0, weak:0, moveIdx:0 };
      c.hero.block = 8; c.hero.str = 1; c.hero.thorns = 3;
      c.hand = ['immolation','glass_ward','venom_ink','double_quill','phoenix_margin'].map(id => ({ id, up: false }));
      c.log = 'Turn 3 — the Knight winds up for 9. Block it, or burn him down first?';
    }
    c.hero.energy = 3;
    c.drawPile = deck16.slice(0, 9).map(id => ({ id, up: false }));
    c.discard = deck16.slice(0, 6).map(id => ({ id, up: false }));
    c.exhaust = [{ id: 'kindling', up: false }];
    run.screen = 'combat';
  } else if (name === 'map') {
    run.floor = 3; run.hp = 58; run.gold = 121;
    run.relics = ['ember_locket', 'brass_bookmark'];
    // walk a plausible path so done/available states read clearly
    let node = run.map[0][1];
    for (let f = 0; f < 4; f++) {
      node.done = true; run.currentNode = node.id;
      const nextId = node.next[Math.min(0, node.next.length - 1)];
      node = nodeById(run.map, nextId) || node;
    }
    run.floor = 3;
    const cur = nodeById(run.map, run.currentNode);
    run.available = cur.next;
    run.screen = 'map';
  } else if (name === 'reward') {
    run.floor = 5; run.hp = 47; run.gold = 196;
    run.relics = ['ember_locket', 'cinder_crown'];
    run.pendingReward = { title: 'Elite defeated!', gold: 68, relic: 'cinder_crown',
      cards: ['phoenix_margin','grand_catalogue','storm_pages'].map(id => ({ id, up: false })) };
    run.screen = 'reward';
  }
  render();
}

$('#scene').innerHTML = backdropSVG();
fitStage();
const shot = params.get('shot');
if (shot) stageShot(shot); else render();
window.__emberfall = { get run() { return run; }, enterNode, tryPlayCard, endTurn: () => { endTurn(run); render(); }, render };

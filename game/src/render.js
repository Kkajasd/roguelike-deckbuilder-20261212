// render.js — paints the current screen, drains floating damage numbers,
// and dispatches every click (data-act) into the game's flow: entering
// rooms, drafting rewards, shopping, resting, and strange events.

import { CARDS, RELICS } from './cards.js';
import { combatRewards, endTurn, playCard, startCombat } from './combat.js';
import { EVENTS } from './events.js';
import {
  G, addCardToDeck, draftChoices, gainGold, gainRelic, healPlayer,
  newRun, openNodeIds, randomRelic,
} from './state.js';
import { pick, randInt } from './config.js';
import { playSound } from './audio.js';
import { cardHtml } from './cards-ui.js';
import { combatScreenHtml } from './combat-ui.js';
import {
  endScreenHtml, eventScreenHtml, mapScreenHtml, restScreenHtml,
  rewardScreenHtml, shopScreenHtml, titleScreenHtml, treasureScreenHtml,
} from './screens.js';

const $ = (id) => document.getElementById(id);
let overlayMode = null; // { title, cards, act } | { help: true }
let toastTimer = null;

export function toast(message) {
  const el = $('toast');
  el.textContent = message;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
}

function topbarHtml() {
  const relics = G.relics.map((id) =>
    `<span class="relic-chip" title="${RELICS[id].name} — ${RELICS[id].text}">${RELICS[id].glyph} ${RELICS[id].name}</span>`).join('');
  const floor = G.screen === 'title' ? 'the archive awaits'
    : G.floor < 0 ? 'ground floor' : `floor ${G.floor + 1} / 10`;
  return `<span class="brand">🔥 Emberfall Ledger</span>
    <span class="stat">♥ <b>${G.hp}/${G.maxHp}</b></span>
    <span class="stat">🪙 <b>${G.gold}</b></span>
    <span class="stat">🗺 ${floor}</span>
    ${relics}
    <span class="spacer"></span>
    <button class="topbtn" data-act="view-deck">🃏 Deck (${G.deck.length})</button>
    <button class="topbtn" data-act="help">? Help</button>
    <button class="topbtn" data-act="mute">${G.muted ? '🔇 Muted' : '🔊 Sound'}</button>`;
}

const SCREENS = {
  title: titleScreenHtml, map: mapScreenHtml, combat: combatScreenHtml,
  reward: rewardScreenHtml, shop: shopScreenHtml, rest: restScreenHtml,
  event: eventScreenHtml, treasure: treasureScreenHtml, end: endScreenHtml,
};

export function render() {
  $('topbar').innerHTML = topbarHtml();
  $('screen').innerHTML = (SCREENS[G.screen] || titleScreenHtml)();
  if (G.shake) { G.shake = false; }
  drainFloaters();
  renderOverlay();
}

// Floating numbers rise from the fighter they belong to.
function drainFloaters() {
  const queue = G.fxQueue || [];
  G.fxQueue = [];
  if (!queue.length) return;
  const stage = $('stage').getBoundingClientRect();
  const scale = stage.width / 1280;
  queue.forEach((item, i) => {
    const anchor = document.querySelector(`[data-anchor="${item.anchor}"]`);
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    const el = document.createElement('div');
    el.className = `floater ${item.cls}`;
    el.textContent = item.text;
    el.style.left = `${(rect.left - stage.left) / scale + rect.width / scale / 2 - 30 + (i % 3) * 26}px`;
    el.style.top = `${(rect.top - stage.top) / scale + 30 - Math.floor(i / 3) * 30}px`;
    el.style.animationDelay = `${i * 0.09}s`;
    $('floaters').appendChild(el);
    setTimeout(() => el.remove(), 1600 + i * 90);
  });
}

function renderOverlay() {
  const el = $('overlay');
  if (!overlayMode) { el.classList.add('hidden'); el.innerHTML = ''; return; }
  el.classList.remove('hidden');
  if (overlayMode.help) {
    el.innerHTML = `<div class="overlay-box"><h2>How to play — Emberfall Ledger</h2>
      <p style="margin:12px 0;line-height:1.55;font-size:16.5px">
      Climb 9 floors of the burning archive and defeat <b>The Ashen Archivist</b>.<br>
      ⚔ <b>Combat:</b> each turn you draw 5 cards and gain 3 Energy. Click a card to play it
      (targeted cards then ask you to click an enemy), or press <b>1–5</b>. <b>E</b> / Space ends the turn.<br>
      👁 <b>Intents:</b> the pill over each enemy is exactly what it will do — ⚔ attack, 🛡 defend,
      ⬆ buff, ☠ hex, ✦ summon. Block resets each turn, so time your Ward Pages.<br>
      🔥 <b>Statuses:</b> Burn ticks then halves · Poison ignores Block · Vulnerable +50% damage taken ·
      Weak −25% damage dealt · Strength and Dexterity stack for the fight.<br>
      🃏 <b>Deckbuilding:</b> draft 1 of 3 cards after fights, buy and burn cards at shops,
      heal or upgrade at rests, take relics from elites. A lean deck with a plan beats a fat one.<br>
      ⌨ <b>Keys:</b> 1–9 play · E end turn · M mute · Esc close / cancel.</p>
      <button class="bigbtn" data-act="close-overlay">Back to the fire</button></div>`;
    return;
  }
  const cards = overlayMode.cards.map((inst, i) =>
    cardHtml(inst, overlayMode.act ? { act: overlayMode.act, arg: String(i) } : {})).join('');
  el.innerHTML = `<div class="overlay-box"><h2>${overlayMode.title}</h2>
    <div class="deck-grid">${cards || '<p style="font-size:17px">Nothing here.</p>'}</div>
    <div style="margin-top:18px"><button class="ghostbtn" data-act="close-overlay">Close (Esc)</button></div></div>`;
}

export function closeOverlay() { overlayMode = null; render(); }
export function overlayOpen() { return !!overlayMode; }

// ---------- flow: rooms, rewards, shops, rests, events ----------

function backToMap() {
  const node = G.map.byId[G.currentNodeId];
  if (node) node.done = true;
  G.pending = null;
  G.combat = null;
  G.screen = 'map';
  render();
}

function enterNode(id) {
  if (!openNodeIds().includes(id)) return;
  const node = G.map.byId[id];
  G.currentNodeId = id;
  G.floor = node.floor;
  playSound('click');
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') {
    G.screen = 'combat';
    startCombat(node.kind, node.floor);
  } else if (node.kind === 'shop') {
    const price = { common: randInt(G.rng, 45, 62), uncommon: randInt(G.rng, 72, 95), rare: randInt(G.rng, 132, 165) };
    G.pending = {
      stock: draftChoices(4).map((inst) => ({ inst, price: price[CARDS[inst.id].rarity], sold: false })),
      relic: randomRelic(), relicPrice: 150, relicSold: false, removeUsed: false,
    };
    G.screen = 'shop';
  } else if (node.kind === 'rest') {
    G.screen = 'rest';
  } else if (node.kind === 'event') {
    G.pending = { event: pick(G.rng, EVENTS) };
    G.screen = 'event';
  } else if (node.kind === 'treasure') {
    const gold = gainGold(randInt(G.rng, 35, 60));
    const relic = randomRelic();
    if (relic) gainRelic(relic);
    G.pending = { gold, relic };
    G.screen = 'treasure';
    playSound('coin');
  }
  render();
}

// Called by combat.js (via G.onCombatEnd) when a fight resolves.
export function onCombatEnd(result) {
  const kind = G.combat ? G.combat.kind : 'battle';
  const floor = G.combat ? G.combat.floor : G.floor;
  if (result === 'defeat') {
    G.won = false;
    G.screen = 'end';
    render();
    return;
  }
  G.stats.fights += 1;
  if (kind === 'elite') G.stats.elites += 1;
  if (kind === 'boss') {
    G.won = true;
    G.screen = 'end';
    render();
    return;
  }
  const { gold } = combatRewards(kind, floor);
  let relic = null;
  if (kind === 'elite') {
    relic = randomRelic();
    if (relic) gainRelic(relic);
  }
  G.pending = {
    gold, elite: kind === 'elite', relic,
    healed: G.relics.includes('paper-crane'),
    choices: draftChoices(3, kind === 'elite' ? 0.16 : 0),
  };
  G.combat = null;
  G.screen = 'reward';
  playSound('coin');
  render();
}

function applyEventEffect(effect) {
  const hurt = (n) => { G.hp -= n; };
  switch (effect) {
    case 'rare-card-hurt': hurt(6); addCardToDeck(draftChoices(1, 0.85)[0]); toast('A rare page joins your deck. It burns a little.'); break;
    case 'heal-10': healPlayer(10); toast('You feel steadier. +10 HP'); break;
    case 'heal-16': healPlayer(16); toast('Wonderful tea. +16 HP'); break;
    case 'heal-6': healPlayer(6); toast('A quiet moment. +6 HP'); break;
    case 'gold-45': case 'gold-55': case 'gold-40': case 'gold-30':
      toast(`+${gainGold(Number(effect.slice(5)))} gold`); playSound('coin'); break;
    case 'gold-50-heal': healPlayer(6); toast(`The view is worth it. +${gainGold(50)} gold, +6 HP`); playSound('coin'); break;
    case 'hurt-gold': hurt(8); toast(`Shards and silver. +${gainGold(70)} gold, −8 HP`); break;
    case 'trade-relic': {
      const idx = Math.floor(G.rng() * G.deck.length);
      const [gone] = G.deck.splice(idx, 1);
      const relic = randomRelic();
      if (relic) gainRelic(relic);
      toast(relic ? `Traded ${CARDS[gone.id].name} for ${RELICS[relic].name}.` : 'The mirror keeps your page.');
      break;
    }
    case 'upgrade-random': {
      const plain = G.deck.filter((c) => !c.up);
      if (plain.length) { const c = pick(G.rng, plain); c.up = true; toast(`${CARDS[c.id].name} upgraded!`); }
      else toast('Every page already shines.');
      break;
    }
    case 'card-hurt': hurt(5); addCardToDeck(draftChoices(1)[0]); toast('A new page, still wet. −5 HP'); break;
    case 'maxhp-5': G.maxHp += 5; healPlayer(5); toast('Max HP +5'); break;
    case 'gamble':
      if (G.rng() < 0.5) { toast(`Double sixes again! +${gainGold(90)} gold`); playSound('coin'); }
      else { hurt(10); toast('Snake eyes. The ash bites. −10 HP'); }
      break;
    default: toast('Nothing happens. The archive shrugs.');
  }
  if (G.hp <= 0) {
    G.hp = 0;
    G.won = false;
    G.screen = 'end';
    render();
    return;
  }
  backToMap();
}

// ---------- action dispatch ----------

export function playCardIndex(i) {
  if (G.screen !== 'combat' || overlayOpen()) return;
  playCard(i);
  render();
}

export function endTurnAction() {
  if (G.screen !== 'combat' || overlayOpen()) return;
  endTurn(render);
}

export function handleAction(act, arg) {
  switch (act) {
    case 'new-run':
      newRun((Date.now() % 900000) + 1000);
      overlayMode = null;
      playSound('power');
      render();
      break;
    case 'help': overlayMode = { help: true }; render(); break;
    case 'close-overlay': closeOverlay(); break;
    case 'mute': G.muted = !G.muted; render(); break;
    case 'view-deck':
      overlayMode = { title: `🃏 Your deck — ${G.deck.length} cards`, cards: G.deck };
      render();
      break;
    case 'view-pile': {
      const c = G.combat;
      if (!c) break;
      const piles = { draw: ['Draw pile', c.drawPile], discard: ['Discard pile', c.discard], exhaust: ['Exhaust pile', c.exhaustPile] };
      const [title, cards] = piles[arg];
      overlayMode = { title: `${title} — ${cards.length} cards`, cards };
      render();
      break;
    }
    case 'enter-node': enterNode(arg); break;
    case 'play-card': playCardIndex(Number(arg)); break;
    case 'target': {
      const c = G.combat;
      if (c && c.selected >= 0) { playCard(c.selected, arg); render(); }
      break;
    }
    case 'end-turn': endTurnAction(); break;
    case 'pick-reward': {
      const inst = G.pending.choices[Number(arg)];
      addCardToDeck(inst);
      toast(`${CARDS[inst.id].name} added to your deck.`);
      playSound('skill');
      backToMap();
      break;
    }
    case 'skip-reward': backToMap(); break;
    case 'leave-room': backToMap(); break;
    case 'buy-card': {
      const item = G.pending.stock[Number(arg)];
      if (!item.sold && G.gold >= item.price) {
        G.gold -= item.price;
        item.sold = true;
        addCardToDeck(item.inst);
        toast(`${CARDS[item.inst.id].name} added to your deck.`);
        playSound('coin');
      } else playSound('deny');
      render();
      break;
    }
    case 'buy-relic':
      if (!G.pending.relicSold && G.gold >= G.pending.relicPrice) {
        G.gold -= G.pending.relicPrice;
        G.pending.relicSold = true;
        gainRelic(G.pending.relic);
        toast(`${RELICS[G.pending.relic].name} is yours.`);
        playSound('power');
      }
      render();
      break;
    case 'buy-remove':
      if (!G.pending.removeUsed && G.gold >= 75) {
        overlayMode = { title: '✂ Choose a card to burn from your deck (🪙 75)', cards: G.deck, act: 'pick-remove' };
      }
      render();
      break;
    case 'pick-remove':
      G.deck.splice(Number(arg), 1);
      G.gold -= 75;
      G.pending.removeUsed = true;
      overlayMode = null;
      toast('The page curls, blackens, gone.');
      playSound('attack');
      render();
      break;
    case 'rest-heal': {
      const heal = Math.round(G.maxHp * 0.3);
      healPlayer(heal);
      toast(`You rest by candlelight. +${heal} HP`);
      playSound('heal');
      backToMap();
      break;
    }
    case 'rest-upgrade':
      overlayMode = { title: '🖋 Choose a card to upgrade', cards: G.deck, act: 'pick-upgrade' };
      render();
      break;
    case 'pick-upgrade': {
      const inst = G.deck[Number(arg)];
      if (inst.up) { toast('That page is already rewritten.'); render(); break; }
      inst.up = true;
      overlayMode = null;
      toast(`${CARDS[inst.id].name}+ — sharper than before.`);
      playSound('power');
      backToMap();
      break;
    }
    case 'event-choice':
      applyEventEffect(G.pending.event.choices[Number(arg)].effect);
      break;
    default: break;
  }
}

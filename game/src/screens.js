// screens.js — every non-combat screen: title, the tower map, card rewards,
// shop, rest site, strange events, treasure and the run's end. Pure HTML
// builders; render.js wires the clicks (data-act attributes) to the rules.

import { RELICS } from './cards.js';
import { NODE_KINDS } from './map.js';
import { G, openNodeIds } from './state.js';
import { cardHtml, hpBarHtml } from './cards-ui.js';
import { enemySvg, wrenSvg } from './art.js';

export function titleScreenHtml() {
  const fan = [
    { id: 'immolation-verse', up: false }, { id: 'phoenix-margin', up: false },
    { id: 'grand-catalogue', up: false }, { id: 'venom-epic', up: false },
    { id: 'final-edition', up: true },
  ].map((inst, i) => cardHtml(inst, { style: `transform:rotate(${(i - 2) * 7}deg) translateY(${Math.abs(i - 2) * 12}px)` })).join('');
  return `<div class="title-art">
    <div style="position:absolute;left:34px;top:216px">${wrenSvg(232)}</div>
    <div style="position:absolute;right:22px;top:204px">${enemySvg({ shape: 'archivist', body: '#33203e', accent: '#ff8a3d' }, 244)}</div>
    <div class="panel" style="top:292px;width:760px;padding:20px 36px">
      <h1>Emberfall Ledger</h1>
      <p>The last archive is burning from the top floor down. You are <b>Wren</b>, its
      ledger-keeper, climbing nine floors of smoke with a deck of ink-and-ember pages
      to face <b>The Ashen Archivist</b> — before the whole collection is ash.</p>
      <button class="bigbtn" data-act="new-run">▶ &nbsp;BEGIN THE CLIMB</button>
      <button class="ghostbtn" data-act="help">How to play</button>
      <div class="howto">
        <div><b>⚔ Fight</b>Play cards with Energy. Enemies show their <b>intent</b> — block the big hits, race the buffers.</div>
        <div><b>🃏 Build</b>Draft 1 of 3 cards after each fight. Burn, Poison, Block or draw — commit to a plan.</div>
        <div><b>🗺 Climb</b>Choose your road: elites guard relics, rests heal or upgrade, the boss waits at the top.</div>
      </div>
      <p style="font-size:14px;color:#cdbb96">Mouse + keyboard · 1–5 play cards · E end turn · seed ${G.seed}</p>
    </div>
    <div class="title-card-fan">${fan}</div>
  </div>`;
}

export function mapScreenHtml() {
  const open = new Set(openNodeIds());
  const nodes = [...G.map.floors.flat(), G.map.boss];
  const lines = nodes.flatMap((node) => node.next.map((id) => {
    const to = G.map.byId[id];
    const lit = G.currentNodeId === node.id || (G.currentNodeId === null && node.floor === 0);
    return `<line x1="${node.x}" y1="${node.y - 52}" x2="${to.x}" y2="${to.y - 52}"
      stroke="${lit ? '#ffb066' : '#5a4470'}" stroke-width="${lit ? 3.5 : 2.5}"
      stroke-dasharray="7 6" opacity="${lit ? 0.95 : 0.55}"/>`;
  })).join('');
  const nodeHtml = nodes.map((node) => {
    const kind = NODE_KINDS[node.kind];
    const classes = ['map-node'];
    if (node.kind === 'boss') classes.push('boss');
    if (node.done) classes.push('done');
    if (node.id === G.currentNodeId) classes.push('here');
    if (open.has(node.id)) classes.push('open');
    return `<div class="${classes.join(' ')}" style="left:${node.x}px;top:${node.y - 52}px"
      ${open.has(node.id) ? `data-act="enter-node" data-arg="${node.id}"` : ''}
      title="${kind.label}${node.kind === 'boss' ? ' — The Ashen Archivist' : ''}">
      <div class="glyph">${kind.glyph}</div><div class="nlabel">${kind.label}</div></div>`;
  }).join('');
  const floorText = G.floor < 0 ? 'Choose your first room — every road climbs to the Archivist.'
    : `Floor ${G.floor + 1} cleared. The fire is one floor behind you — keep climbing.`;
  return `<div class="map-wrap">
    <svg width="1280" height="668" style="position:absolute;inset:0">${lines}</svg>
    <div class="map-title">🗺 The Burning Archive — choose your road</div>
    <div class="map-sub">${floorText}</div>
    ${nodeHtml}
    <div class="map-legend">⚔ Battle &nbsp; 💀 Elite (relic) &nbsp; 🕯 Rest<br>
      🪙 Shop &nbsp; ? Unknown &nbsp; 🎁 Treasure &nbsp; 👑 Boss</div>
  </div>`;
}

export function rewardScreenHtml() {
  const p = G.pending;
  const cards = p.choices.map((inst, i) =>
    cardHtml(inst, { act: 'pick-reward', arg: String(i) })).join('');
  const relic = p.relic ? `<p>Relic claimed: <b>${RELICS[p.relic].glyph} ${RELICS[p.relic].name}</b> — ${RELICS[p.relic].text}</p>` : '';
  return `<div class="panel" style="width:820px">
    <h2>${p.elite ? '★ Elite defeated!' : 'Victory!'}</h2>
    <p>You salvage <b>🪙 ${p.gold} gold</b> from the ashes.${p.healed ? ` The Paper Crane mends you for 7 HP.` : ''}</p>
    ${relic}
    <p><b>Add a card to your deck</b> — or skip to keep it lean:</p>
    <div class="card-row">${cards}</div>
    <button class="ghostbtn" data-act="skip-reward">Skip — take no card</button>
  </div>`;
}

export function shopScreenHtml() {
  const p = G.pending;
  const cards = p.stock.map((item, i) => `<div class="${item.sold ? 'sold' : ''}">
      ${cardHtml(item.inst, { act: 'buy-card', arg: String(i) })}
      <div class="price-tag">🪙 ${item.price}</div></div>`).join('');
  const relic = p.relic ? `<button class="choice" data-act="buy-relic" ${p.relicSold || G.gold < p.relicPrice ? 'disabled' : ''}>
      <b>${RELICS[p.relic].glyph} ${RELICS[p.relic].name}</b> — ${RELICS[p.relic].text}
      &nbsp;<b>🪙 ${p.relicSold ? 'SOLD' : p.relicPrice}</b></button>` : '';
  return `<div class="panel" style="width:940px;top:52%">
    <h2>🪙 The Smuggler's Landing</h2>
    <p>“Pages for coin, keeper. No refunds — the fire sees to that.” &nbsp; You hold <b>🪙 ${G.gold}</b>.</p>
    <div class="card-row">${cards}</div>
    <div class="choice-list">${relic}
      <button class="choice" data-act="buy-remove" ${p.removeUsed || G.gold < 75 ? 'disabled' : ''}>
        <b>✂ Burn a page</b> — remove a card from your deck for good. &nbsp;<b>🪙 ${p.removeUsed ? 'USED' : 75}</b></button>
    </div>
    <button class="bigbtn" data-act="leave-room">Climb on ▸</button>
  </div>`;
}

export function restScreenHtml() {
  const heal = Math.round(G.maxHp * 0.3);
  return `<div class="panel" style="width:680px">
    <h2>🕯 A Quiet Landing</h2>
    <p>One candle still burns here, unhurried. Rest, or work by its light?</p>
    <div style="width:340px;margin:12px auto">${hpBarHtml(G.hp, G.maxHp, true)}</div>
    <div class="choice-list">
      <button class="choice" data-act="rest-heal"><b>💤 Rest</b> — heal <b>${heal} HP</b> (30% of max).</button>
      <button class="choice" data-act="rest-upgrade"><b>🖋 Rewrite a page</b> — upgrade a card in your deck permanently.</button>
    </div>
  </div>`;
}

export function eventScreenHtml() {
  const p = G.pending;
  const choices = p.event.choices.map((choice, i) =>
    `<button class="choice" data-act="event-choice" data-arg="${i}"><b>${choice.label}</b> — ${choice.text}</button>`).join('');
  return `<div class="panel" style="width:700px">
    <h2>${p.event.glyph} ${p.event.title}</h2>
    <p>${p.event.body}</p>
    <div class="choice-list">${choices}</div>
  </div>`;
}

export function treasureScreenHtml() {
  const p = G.pending;
  const relic = p.relic ? `<p><b>${RELICS[p.relic].glyph} ${RELICS[p.relic].name}</b> — ${RELICS[p.relic].text}</p>` : '<p>The chest holds only warm dust.</p>';
  return `<div class="panel" style="width:640px">
    <h2>🎁 A Sealed Chest</h2>
    <p>Behind a fallen shelf, a chest the fire hasn't reached. Inside: <b>🪙 ${p.gold} gold</b>.</p>
    ${relic}
    <button class="bigbtn" data-act="leave-room">Take it and climb ▸</button>
  </div>`;
}

export function endScreenHtml() {
  const won = G.won;
  return `<div class="panel" style="width:720px">
    <h1>${won ? '📖 The Ledger Endures' : '🔥 Consumed by the Archive'}</h1>
    <p>${won
      ? 'The Ashen Archivist crumbles into loose pages, and the fire — leaderless — gutters out. Wren closes the ledger on a saved collection.'
      : `The smoke takes another keeper on floor ${G.floor + 1}. Somewhere above, pages keep burning.`}</p>
    <p>Seed <b>${G.seed}</b> · Fights won <b>${G.stats.fights}</b> · Elites <b>${G.stats.elites}</b> ·
       Cards drafted <b>${G.stats.cardsDrafted}</b> · Deck <b>${G.deck.length}</b> cards · Relics <b>${G.relics.length}</b></p>
    <button class="bigbtn" data-act="new-run">▶ &nbsp;NEW RUN</button>
    <button class="ghostbtn" data-act="view-deck">View final deck</button>
  </div>`;
}

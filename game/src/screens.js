// Non-combat screens: title, the branching map, card rewards, shop,
// rest site, events, treasure, run end, deck viewer and help.
import { CARDS, RELICS, cardDef } from './cards.js';
import { cardHTML } from './combat.js';
import { heroSVG, enemySVG } from './art.js';
import { FLOORS } from './state.js';

export const NODE_META = {
  battle:  { icon: '⚔️', label: 'Battle' },
  elite:   { icon: '💀', label: 'Elite' },
  shop:    { icon: '🪙', label: 'Shop' },
  rest:    { icon: '🕯️', label: 'Rest' },
  event:   { icon: '❓', label: 'Unknown' },
  treasure:{ icon: '🎁', label: 'Treasure' },
  boss:    { icon: '👑', label: 'BOSS' },
};
export function titleHTML() {
  return `<div class="titlewrap">
    <div style="display:flex;align-items:flex-end;gap:36px">
      <div class="bob">${heroSVG(210)}</div>
      <div><div class="gametitle">EMBERFALL<br>LEDGER</div>
      <div class="subtitle">Climb the Burning Archive. Every card you take is a page<br>you must carry past the Ashen Archivist.</div></div>
      <div class="bob" style="animation-delay:.6s">${enemySVG('archivist', 210)}</div>
    </div>
    <div class="featrow">
      <span class="feat">🃏 Build your deck</span><span class="feat">⚔️ Read enemy intents</span>
      <span class="feat">🗺️ Choose your road — ${FLOORS} floors</span><span class="feat">👑 Slay the Archivist</span>
    </div>
    <button class="bigbtn" data-act="start">▶ &nbsp;Begin the climb</button>
    <div style="font-size:16px;color:#e8d9b8;text-shadow:0 1px 3px #000;margin-top:8px">
      Mouse or keys 1–9 to play cards · E ends the turn · click an enemy to aim</div>
  </div>`;
}
function nodePos(node, rowLen) {
  const x = rowLen === 1 ? 640 : 245 + (node.col / (rowLen - 1)) * 790;
  const y = 648 - node.floor * 55;
  return { x, y };
}
export function mapHTML(run) {
  const avail = new Set(run.available || []);
  let lines = '', nodes = '';
  run.map.forEach((row, f) => row.forEach(node => {
    const p = nodePos(node, row.length);
    node.next.forEach(id => {
      const tRow = run.map[f + 1];
      const t = tRow.find(n => n.id === id);
      const q = nodePos(t, tRow.length);
      const hot = avail.has(id) && (run.currentNode === node.id || run.currentNode === null);
      lines += `<line x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}"
        stroke="${hot ? '#ffd34d' : 'rgba(200,170,255,.4)'}" stroke-width="${hot ? 4 : 2.5}" stroke-dasharray="7 7"/>`;
    });
  }));
  run.map.forEach(row => row.forEach(node => {
    const p = nodePos(node, row.length), meta = NODE_META[node.type];
    const cls = ['mapnode', node.type === 'boss' ? 'boss' : '', avail.has(node.id) ? 'avail' : '', node.done ? 'done' : ''].join(' ');
    nodes += `<div class="${cls}" ${avail.has(node.id) ? `data-node="${node.id}"` : ''}
      style="left:${p.x}px;top:${p.y}px" title="${meta.label} — floor ${node.floor + 1}">
      <div class="ic">${node.done ? '✔' : meta.icon}</div><div class="lb">${meta.label}</div></div>`;
  }));
  return `<div class="maptitle"><h2>🗺 THE BURNING ARCHIVE — CHOOSE YOUR ROAD</h2>
    <p>Floor ${Math.min(run.floor + 1, FLOORS)} of ${FLOORS} · the fire is one floor behind you — keep climbing to the Archivist.</p></div>
    <div class="mappanel"></div><svg style="position:absolute;inset:0;z-index:11" width="1280" height="720">${lines}</svg>${nodes}
    <div class="maplegend"><b>⚔ Battle</b> cards &amp; gold · <b>💀 Elite</b> relic · <b>🪙 Shop</b> buy / remove<br>
    <b>🕯 Rest</b> heal or upgrade · <b>❓ Unknown</b> risk &amp; reward · <b>🎁 Treasure</b> · <b>👑 Boss</b> ends the run</div>`;
}
export function rewardHTML(run) {
  const r = run.pendingReward;
  const cards = r.cards.map((inst, i) =>
    `<div data-reward="${i}">${cardHTML(inst)}</div>`).join('');
  return `<div class="panel" style="width:920px">
    <h1>★ ${r.title}</h1>
    <p>You salvage <b>🪙 ${r.gold} gold</b> from the ashes.${r.relic ? `<br>Relic claimed: <b>${RELICS[r.relic].icon} ${RELICS[r.relic].name}</b> — ${RELICS[r.relic].text}` : ''}</p>
    <p><b>Add a card to your deck</b> — or skip to keep it lean:</p>
    <div class="rewardrow">${cards}</div>
    <button class="bigbtn ghost" data-act="skip-reward">Skip — take no card</button>
  </div>`;
}
export function shopHTML(run) {
  const items = run.shop.items.map((it, i) => {
    if (it.kind === 'card') return `<div class="shopitem ${it.sold ? 'soldout' : ''}">
      <div ${it.sold ? '' : `data-shop="${i}"`}>${cardHTML(it.inst)}</div>
      <div class="price">🪙 ${it.price}${it.sold ? ' · SOLD' : ''}</div></div>`;
    return `<div class="shopitem ${it.sold ? 'soldout' : ''}" style="width:196px">
      <div style="font-size:74px;padding-top:34px">${RELICS[it.relic].icon}</div>
      <div style="font-size:21px;font-weight:900;color:#ffd9a0">${RELICS[it.relic].name}</div>
      <p style="font-size:16px">${RELICS[it.relic].text}</p>
      ${it.sold ? '<div class="price">SOLD</div>' : `<button class="bigbtn" data-shop="${i}" style="font-size:18px;padding:10px 22px">Buy</button><div class="price">🪙 ${it.price}</div>`}
    </div>`;
  }).join('');
  return `<div class="panel" style="width:1020px">
    <h2>🪙 The Margin Merchant</h2>
    <p>“Every page has a price, Keeper. You carry <b>🪙 ${run.gold}</b>.”</p>
    <div class="shoprow">${items}</div>
    <button class="bigbtn ghost" data-act="shop-remove" ${run.shop.removed || run.gold < 75 ? 'disabled style="opacity:.45"' : ''}>
      Burn a card from your deck — 🪙 75</button>
    <button class="bigbtn" data-act="leave">Leave the shop ▶</button>
  </div>`;
}
export function restHTML(run) {
  return `<div class="panel" style="width:820px">
    <h1>🕯️ A Quiet Landing</h1>
    <p>Embers drift past the shelves. Wren breathes. <b>♥ ${run.hp} / ${run.maxHp}</b></p>
    <div style="display:flex;gap:26px;justify-content:center;align-items:flex-end">
      <div class="bob">${heroSVG(190)}</div>
      <div style="text-align:left">
        <button class="bigbtn" data-act="rest-heal">Rest — heal ${Math.round(run.maxHp * 0.3)} HP</button><br>
        <button class="bigbtn ghost" data-act="rest-upgrade">Annotate — upgrade a card</button>
      </div>
    </div>
  </div>`;
}
export function eventHTML(run) {
  const ev = run.event;
  return `<div class="panel" style="width:860px">
    <h1>${ev.icon} ${ev.title}</h1>
    <p>${ev.text}</p>
    ${ev.choices.map((ch, i) => `<button class="bigbtn ${i ? 'ghost' : ''}" data-event="${i}">${ch.label}</button>`).join('<br>')}
  </div>`;
}
export function endHTML(run, won) {
  return `<div class="panel" style="width:860px">
    <h1>${won ? '👑 THE ARCHIVE IS YOURS' : '🔥 THE LEDGER BURNS'}</h1>
    <div style="display:flex;gap:30px;justify-content:center;align-items:flex-end;margin:8px 0">
      <div class="bob">${heroSVG(200)}</div>
      ${won ? `<div style="opacity:.45;filter:grayscale(.8)">${enemySVG('archivist', 200)}</div>` : ''}
    </div>
    <p>${won
      ? `The Ashen Archivist crumbles into margin notes. Wren closes the ledger at <b>♥ ${run.hp}/${run.maxHp}</b> with a deck of <b>${run.deck.length} cards</b> and <b>${run.relics.length} relics</b> — every page earned.`
      : `The fire takes the last page on floor <b>${run.floor + 1}</b>. The deck of <b>${run.deck.length} cards</b> scatters as ash — but the next Keeper starts wiser.`}</p>
    <button class="bigbtn" data-act="restart">↻ &nbsp;Climb again</button>
  </div>`;
}
export function deckOverlayHTML(run) {
  const sorted = [...run.deck].sort((a, b) => cardDef(a).name.localeCompare(cardDef(b).name));
  return `<div class="sheet"><h2>🃏 Your deck — ${run.deck.length} cards</h2>
    <div class="deckgrid">${sorted.map(inst => {
      const d = cardDef(inst);
      return `<span class="deckchip ${d.rarity}">(${d.cost}) ${d.name}</span>`;
    }).join('')}</div>
    <p style="text-align:center;margin-top:16px">Relics: ${run.relics.map(r => `${RELICS[r].icon} <b>${RELICS[r].name}</b>`).join(' · ') || 'none'}</p>
    <div style="text-align:center"><button class="bigbtn" data-act="close-overlay">Close</button></div></div>`;
}
export function helpOverlayHTML() {
  return `<div class="sheet"><h2>📖 How to keep the ledger</h2>
    <p><b>Goal:</b> climb ${FLOORS} floors of the Burning Archive and defeat the Ashen Archivist on the top floor.</p>
    <p><b>Combat:</b> each turn you draw 5 cards and gain 3 Energy. Click a card (or press 1–9); cards that need a target then wait for you to click an enemy. <b>END TURN</b> (or E) lets enemies act on the intent shown above them — ⚔ attack, ↑ buff, 🛡 defend, ☠ hex.</p>
    <p><b>Statuses:</b> 🔥 Burn and ☠ Poison tick at turn start; ◎ Vulnerable takes +50% attack damage; Weak deals −25%; 🛡 Block absorbs damage and fades each turn.</p>
    <p><b>Deckbuilding:</b> after fights, add 1 of 3 cards or skip — a lean deck draws its best pages more often. Elites grant relics, shops sell cards and burn weak ones, rest sites heal or upgrade.</p>
    <div style="text-align:center"><button class="bigbtn" data-act="close-overlay">Back to the fire</button></div></div>`;
}
export function upgradeOverlayHTML(run) {
  const opts = run.deck.map((inst, i) => ({ inst, i })).filter(({ inst }) => !inst.up && CARDS[inst.id].up);
  return `<div class="sheet"><h2>✒️ Annotate which card?</h2>
    <div class="deckgrid">${opts.map(({ inst, i }) =>
      `<button class="deckchip ${cardDef(inst).rarity}" data-upgrade="${i}" style="cursor:pointer;font-family:Georgia,serif">
        (${cardDef(inst).cost}) ${cardDef(inst).name} → ${CARDS[inst.id].name}+</button>`).join('') || '<p>Every card is already annotated.</p>'}</div>
    <div style="text-align:center;margin-top:14px"><button class="bigbtn ghost" data-act="close-overlay">Not now</button></div></div>`;
}
export function removeOverlayHTML(run) {
  return `<div class="sheet"><h2>🔥 Burn which card? (🪙 75)</h2>
    <div class="deckgrid">${run.deck.map((inst, i) =>
      `<button class="deckchip ${cardDef(inst).rarity}" data-remove="${i}" style="cursor:pointer;font-family:Georgia,serif">
        (${cardDef(inst).cost}) ${cardDef(inst).name}</button>`).join('')}</div>
    <div style="text-align:center;margin-top:14px"><button class="bigbtn ghost" data-act="close-overlay">Keep them all</button></div></div>`;
}

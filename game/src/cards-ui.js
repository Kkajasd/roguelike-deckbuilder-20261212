// cards-ui.js — how a card, a health bar and a status row look. Pure HTML
// builders shared by the hand, the reward draft, the shop and the deck view,
// so a card reads the same everywhere it appears.

import { cardDef, cardText, STATUS_INFO } from './cards.js';
import { cardArtSvg } from './art.js';

export function cardHtml(inst, { playable = null, selected = false, keyHint = null, act = null, arg = '', style = '' } = {}) {
  const def = cardDef(inst);
  const classes = ['card', def.type, `rarity-${def.rarity}`];
  if (def.upgraded) classes.push('upgraded');
  if (playable === true) classes.push('playable');
  if (playable === false) classes.push('unplayable');
  if (selected) classes.push('selected');
  const attrs = act ? ` data-act="${act}" data-arg="${arg}"` : '';
  return `<div class="${classes.join(' ')}"${attrs} style="${style}" role="button"
    aria-label="${def.name}, cost ${def.cost}, ${def.type}" title="${def.name}${def.upgraded ? '+' : ''}">
    <div class="chead"><div class="cost">${def.cost}</div>
      <div class="cname">${def.name}${def.upgraded ? '+' : ''}</div></div>
    ${keyHint ? `<div class="keyhint">${keyHint}</div>` : ''}
    <div class="cart">${cardArtSvg(def.art)}</div>
    <div class="ctype">${def.type}</div>
    <div class="ctext">${cardText(inst)}</div>
    <div class="crarity">${def.rarity === 'starter' ? 'starter' : def.rarity}</div>
  </div>`;
}

export function hpBarHtml(hp, maxHp, isPlayer = false) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar${isPlayer ? ' player' : ''}">
    <div class="fill" style="width:${pct}%"></div>
    <div class="hptext">♥ ${hp} / ${maxHp}</div></div>`;
}

const STATUS_LABEL = {
  burn: '🔥 Burn', poison: '☠ Poison', vuln: '◎ Vuln', weak: '▽ Weak',
  strength: '⬆ Str', dex: 'Dex', thorns: 'Thorns', frail: '◇ Frail',
  drawPerTurn: 'Draw+/turn', energyPerTurn: '⚡+/turn',
};

export function statusChipsHtml(status) {
  const chips = Object.entries(status || {})
    .filter(([, v]) => v > 0)
    .map(([key, v]) => `<span class="status-chip st-${key}" title="${STATUS_INFO[key] || key}">${STATUS_LABEL[key] || key} ${v}</span>`)
    .join('');
  return `<div class="status-row">${chips}</div>`;
}

export function blockChipHtml(block) {
  return block > 0 ? `<div><span class="block-chip">🛡 Block ${block}</span></div>` : '';
}

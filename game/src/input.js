// input.js — mouse clicks (delegated by data-act) and keyboard play:
// 1–9 play the card in that hand slot, E/Space ends the turn, M mutes,
// Esc closes overlays or cancels card targeting.

import { G } from './state.js';
import { closeOverlay, endTurnAction, handleAction, overlayOpen, playCardIndex, render } from './render.js';

export function installInput() {
  document.addEventListener('click', (event) => {
    const el = event.target.closest('[data-act]');
    if (el) handleAction(el.dataset.act, el.dataset.arg);
  });

  document.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key === 'escape') {
      if (overlayOpen()) closeOverlay();
      else if (G.combat && G.combat.selected >= 0) { G.combat.selected = -1; render(); }
      return;
    }
    if (key === 'm') { handleAction('mute'); return; }
    if (key === 'd') { handleAction('view-deck'); return; }
    if (G.screen !== 'combat' || overlayOpen()) return;
    if (key === 'e' || key === ' ') {
      event.preventDefault();
      endTurnAction();
    } else if (/^[1-9]$/.test(key)) {
      playCardIndex(Number(key) - 1);
    } else if (key === '0') {
      playCardIndex(9);
    }
  });
}

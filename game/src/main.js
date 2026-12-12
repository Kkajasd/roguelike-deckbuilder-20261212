// main.js — bootstrap: scale the 1280x720 stage to the window, seed the
// run, wire input and combat callbacks, and paint the first screen.
// ?seed=N makes a run reproducible; ?shot=combat|map|reward|boss stages a
// screenshot scene (see shots.js).

import { STAGE_H, STAGE_W } from './config.js';
import { STARTER_DECK } from './cards.js';
import { G } from './state.js';
import { installInput } from './input.js';
import { handleAction, onCombatEnd, render } from './render.js';
import { applyShotScene } from './shots.js';

function fitStage() {
  const scale = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
  document.getElementById('stage').style.transform =
    `translate(-50%, -50%) scale(${scale})`;
}

const params = new URLSearchParams(window.location.search);
G.seed = Number(params.get('seed')) || 20261212;
G.deck = STARTER_DECK.map((id) => ({ id, up: false }));
G.fxQueue = [];
G.onCombatEnd = onCombatEnd;

const shot = params.get('shot');
if (shot) applyShotScene(shot, G.seed);
else G.screen = 'title';

installInput();
fitStage();
window.addEventListener('resize', fitStage);
render();

// Test/screenshot hooks: the same objects the game itself uses.
window.__game = { G, handleAction };
requestAnimationFrame(() => requestAnimationFrame(() => { window.__shotReady = true; }));

# Emberfall Ledger

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Kkajasd/roguelike-deckbuilder-20261212/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Kkajasd/roguelike-deckbuilder-20261212/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder set in a burning archive. You are Wren, the
Ledger-Keeper, climbing 10 floors of shelves, elites, shops and rest
landings to face the Ashen Archivist — building your deck card by card
from every fight you survive.

![Combat](screenshots/1-combat.jpg)

## How to play

Open `game/index.html` in a desktop browser (or serve the folder with any
static server). No network, no build step, no dependencies.

- **Combat:** draw 5 cards a turn, spend 3 Energy, read the intent above
  each enemy (⚔ attack, ↑ buff, 🛡 defend, ☠ hex) before you commit.
  Click a card or press 1–9; click an enemy to aim. `E` ends the turn.
- **Statuses:** 🔥 Burn and ☠ Poison tick at turn start, ◎ Vulnerable
  takes +50% attack damage, Weak deals −25%, 🛡 Block absorbs and fades.
- **The climb:** a branching map of battles, elites (relics), shops,
  rest sites, events and treasure, ending at the boss. After each fight
  add 1 of 3 cards — or skip to keep the deck lean.

25 original cards, 11 enemies with readable intent patterns, 6 relics,
synthesized sound, and hand-drawn SVG art throughout.

## Layout

- `game/` — the playable game as static files (`index.html` + `src/`)
  - `src/cards.js` card pool and relics · `src/enemies.js` enemy roster
  - `src/combat.js` combat engine and screen · `src/screens.js` map,
    reward, shop, rest, event and end screens
  - `src/art.js` all SVG artwork · `src/state.js` run state and map
    generation · `src/audio.js` WebAudio synth · `src/main.js` boot/input
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes
  `dossier.json` via `vendor/makefun-game.ts` (Node 22, stdlib only)
- `screenshots/` — real renders of the game (`?shot=combat|map|reward|boss`)

## License

MIT — see `LICENSE`.

# Emberfall Ledger — a roguelike deckbuilder

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![make.fun rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Kkajasd/roguelike-deckbuilder-20261212/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![make.fun reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Kkajasd/roguelike-deckbuilder-20261212/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-20261212-1600)

The last archive is burning from the top floor down. You are **Wren**, its
ledger-keeper, climbing nine branching floors of smoke with a deck of
ink-and-ember pages to face **The Ashen Archivist** — before the whole
collection is ash.

## How to play

- **Fight:** each turn you draw 5 cards and gain 3 Energy. Click a card to
  play it (targeted cards then ask you to click an enemy), or press `1`–`5`.
  `E` / Space ends the turn, `D` views your deck, `M` mutes, `Esc` closes overlays.
- **Read intents:** the pill over each enemy is exactly what it will do —
  ⚔ attack, 🛡 defend, ⬆ buff, ☠ hex, ✦ summon. Block resets each turn.
- **Build your deck:** draft 1 of 3 cards after every fight (36 cards across
  burn, poison, block and draw archetypes), buy and burn cards at shops,
  heal or upgrade at rest landings, and take relics from elites.
- **Climb:** choose your road on the tower map — battles, elites, rests,
  shops, strange events and treasure — up to the boss on floor 10.
- Statuses: Burn ticks then halves, Poison ignores Block, Vulnerable takes
  +50% damage, Weak deals −25%, Strength/Dexterity/Thorns stack per fight.
- Every run is seeded (`?seed=N` replays one); what you draft decides it.

## Run it

Static files, no build step, no network: serve `game/` with any static
server, or `node serve.ts` and open the printed address. Desktop Chrome,
keyboard + mouse. All art is inline SVG and all sound is synthesized
WebAudio — there are no external assets.

## What's in the repo

- `game/index.html` + `game/src/*.js` — the game, split by job:
  `config` (seeded RNG), `cards` / `enemies` / `events` (content as data),
  `map` (branching tower), `state` (the run), `combat` (turn rules),
  `art` (SVG creatures and card emblems), `cards-ui` / `combat-ui` /
  `screens` (HTML builders), `render` (painting + flow), `input`,
  `audio`, `shots` (screenshot scenes), `main` (bootstrap).
- `screenshots/` — four real renders of the game (combat cover, map,
  elite reward draft, boss fight).
- `main.ts` — the hand-in program: copies `game/` + `screenshots/` to
  `/output` (`MAKEFUN_OUTPUT_DIR` locally) and writes `dossier.json` via
  the kit's `vendor/makefun-game.ts`.
- `shots.mjs` / `shots.json` — recapture the screenshots headlessly.
- `LICENSE` — MIT.

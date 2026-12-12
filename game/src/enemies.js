// enemies.js — the archive's inhabitants. Each has a readable move pattern:
// the intent pill above its head always tells the truth, so a turn is a
// planning puzzle (block the big hit? race the buffer? kill the hexer?).

export const ENEMIES = {
  'cinder-imp': { name: 'Cinder Imp', hp: 30, shape: 'imp', body: '#c94f2e', accent: '#ffb066',
    moves: [{ kind: 'attack', dmg: 6 }, { kind: 'attack', dmg: 4, hits: 2 }, { kind: 'defend', block: 6 }] },
  'paper-wraith': { name: 'Paper Wraith', hp: 27, shape: 'wraith', body: '#d9d2c2', accent: '#7a8aa8',
    moves: [{ kind: 'hex', apply: { weak: 1 } }, { kind: 'attack', dmg: 8 }, { kind: 'attack', dmg: 6, apply: { frail: 1 } }] },
  'dust-moth': { name: 'Dust Moth', hp: 26, shape: 'moth', body: '#a8875c', accent: '#e8d9b0',
    moves: [{ kind: 'attack', dmg: 4, hits: 3 }, { kind: 'buff', strength: 2 }, { kind: 'attack', dmg: 8 }] },
  'ink-serpent': { name: 'Ink Serpent', hp: 42, shape: 'serpent', body: '#274b5c', accent: '#5cc9d6',
    moves: [{ kind: 'attack', dmg: 8, apply: { weak: 1 } }, { kind: 'defend', block: 9 }, { kind: 'attack', dmg: 13 }] },
  'shelf-golem': { name: 'Shelf Golem', hp: 58, shape: 'golem', body: '#6b543a', accent: '#c9a86b',
    moves: [{ kind: 'defend', block: 12 }, { kind: 'attack', dmg: 15 }, { kind: 'buff', strength: 3 }] },
  'bookmark-bat': { name: 'Bookmark Bat', hp: 24, shape: 'bat', body: '#4a3566', accent: '#b89ae0',
    moves: [{ kind: 'attack', dmg: 6 }, { kind: 'attack', dmg: 6 }, { kind: 'hex', apply: { frail: 2 } }] },
  'furnace-knight': { name: 'Furnace Knight', hp: 66, shape: 'knight', body: '#5c3a3a', accent: '#ff9a3d',
    moves: [{ kind: 'attack', dmg: 11 }, { kind: 'defend', block: 14, strength: 1 }, { kind: 'attack', dmg: 7, hits: 2 }] },
  'glue-spider': { name: 'Glue Spider', hp: 38, shape: 'spider', body: '#3e5c3a', accent: '#a8d68a',
    moves: [{ kind: 'hex', apply: { weak: 2 } }, { kind: 'attack', dmg: 10 }, { kind: 'attack', dmg: 5, hits: 2 }] },
  'marginalia': { name: 'The Marginalia', hp: 46, shape: 'wraith', body: '#8a6aa8', accent: '#ffd9ff',
    moves: [{ kind: 'buff', strength: 2, block: 6 }, { kind: 'attack', dmg: 12 }, { kind: 'hex', apply: { vuln: 1 } }] },
  'ash-hound': { name: 'Ash Hound', hp: 40, shape: 'hound', body: '#7a4a3a', accent: '#ffb38a',
    moves: [{ kind: 'attack', dmg: 9 }, { kind: 'attack', dmg: 12 }, { kind: 'defend', block: 8 }] },

  // Elites: bigger, meaner, guarding relics.
  'index-warden': { name: 'Index Warden', hp: 92, shape: 'knight', body: '#2e4a5c', accent: '#9adbe8', elite: true,
    moves: [{ kind: 'attack', dmg: 14 }, { kind: 'defend', block: 16, strength: 2 }, { kind: 'attack', dmg: 8, hits: 3 }, { kind: 'hex', apply: { frail: 2, weak: 1 } }] },
  'pyre-mother': { name: 'Pyre Mother', hp: 84, shape: 'moth', body: '#8a2c1e', accent: '#ffc46b', elite: true,
    moves: [{ kind: 'summon', summon: 'cinder-imp' }, { kind: 'attack', dmg: 16 }, { kind: 'buff', strength: 3 }, { kind: 'attack', dmg: 9, hits: 2 }] },

  // The boss at the top of the burning archive.
  'ashen-archivist': { name: 'The Ashen Archivist', hp: 158, shape: 'archivist', body: '#33203e', accent: '#ff8a3d', boss: true,
    moves: [
      { kind: 'attack', dmg: 16 },
      { kind: 'hex', apply: { weak: 1, frail: 1 } },
      { kind: 'attack', dmg: 9, hits: 2 },
      { kind: 'defend', block: 18, strength: 2 },
      { kind: 'summon', summon: 'bookmark-bat' },
      { kind: 'attack', dmg: 22 },
    ] },
};

// Encounter tables by depth: early floors teach, late floors combine.
export function encounterFor(rng, floor, kind) {
  const roll = rng();
  if (kind === 'boss') return ['ashen-archivist'];
  if (kind === 'elite') return [roll < 0.5 ? 'index-warden' : 'pyre-mother'];
  if (floor <= 1) return roll < 0.5 ? ['cinder-imp'] : roll < 0.8 ? ['dust-moth', 'bookmark-bat'] : ['paper-wraith'];
  if (floor <= 3) {
    if (roll < 0.3) return ['ink-serpent'];
    if (roll < 0.55) return ['cinder-imp', 'dust-moth'];
    if (roll < 0.8) return ['glue-spider'];
    return ['ash-hound'];
  }
  if (floor <= 5) {
    if (roll < 0.3) return ['shelf-golem'];
    if (roll < 0.55) return ['paper-wraith', 'bookmark-bat'];
    if (roll < 0.8) return ['marginalia'];
    return ['ash-hound', 'cinder-imp'];
  }
  if (roll < 0.3) return ['furnace-knight'];
  if (roll < 0.55) return ['ink-serpent', 'glue-spider'];
  if (roll < 0.8) return ['marginalia', 'dust-moth'];
  return ['shelf-golem', 'bookmark-bat'];
}

// The intent pill text: what the enemy will do at the end of your turn.
export function intentLabel(move, enemy) {
  const str = enemy.status.strength || 0;
  switch (move.kind) {
    case 'attack': {
      const each = move.dmg + str;
      return `⚔ ATTACK ${each}${move.hits > 1 ? ` ×${move.hits}` : ''}`;
    }
    case 'defend': return `🛡 DEFEND ${move.block || 0}`;
    case 'buff': return `⬆ BUFF +${move.strength || 0} STR`;
    case 'hex': return '☠ HEX — debuffs you';
    case 'summon': return '✦ SUMMONS HELP';
    default: return move.kind.toUpperCase();
  }
}

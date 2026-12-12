// cards.js — every card Wren can draft, as data. Effects are a small
// vocabulary (dmg, block, burn, poison, draw...) that combat.js interprets,
// and card text is generated from the same numbers so an upgraded card
// always reads true. Four loose archetypes hide in the pool: burn, poison,
// block-and-bash, and draw engines — a good run commits to one or two.

export const CARDS = {
  // ---- starter deck ----
  'ember-strike': { name: 'Ember Strike', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', art: 'flame', fx: { dmg: 6 }, up: { dmg: 9 } },
  'ward-page': { name: 'Ward Page', cost: 1, type: 'skill', rarity: 'starter', target: 'self', art: 'shield', fx: { block: 5 }, up: { block: 8 } },
  'catalogue': { name: 'Catalogue', cost: 1, type: 'skill', rarity: 'starter', target: 'self', art: 'book', fx: { draw: 2 }, up: { draw: 3 } },
  'kindle-spark': { name: 'Kindle Spark', cost: 1, type: 'skill', rarity: 'starter', target: 'enemy', art: 'flame', fx: { burn: 2 }, up: { burn: 4 } },

  // ---- common ----
  'cinder-lash': { name: 'Cinder Lash', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', art: 'flame', fx: { dmg: 8 }, up: { dmg: 11 } },
  'double-quill': { name: 'Double Quill', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', art: 'quill', fx: { dmg: 4, hits: 2 }, up: { dmg: 6 } },
  'margin-note': { name: 'Margin Note', cost: 0, type: 'skill', rarity: 'common', target: 'self', art: 'quill', fx: { draw: 1 }, up: { draw: 2 } },
  'paper-shield': { name: 'Paper Shield', cost: 1, type: 'skill', rarity: 'common', target: 'self', art: 'shield', fx: { block: 8 }, up: { block: 11 } },
  'soot-bomb': { name: 'Soot Bomb', cost: 1, type: 'attack', rarity: 'common', target: 'all', art: 'flame', fx: { dmg: 5, burn: 1 }, up: { dmg: 7, burn: 2 } },
  'venom-ink': { name: 'Venom Ink', cost: 1, type: 'skill', rarity: 'common', target: 'enemy', art: 'drop', fx: { poison: 4 }, up: { poison: 7 } },
  'trip-ledger': { name: 'Trip the Ledger', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', art: 'book', fx: { dmg: 5, weak: 1 }, up: { dmg: 7, weak: 2 } },
  'brace': { name: 'Brace the Stacks', cost: 2, type: 'skill', rarity: 'common', target: 'self', art: 'shield', fx: { block: 13 }, up: { block: 17 } },
  'fan-flames': { name: 'Fan the Flames', cost: 1, type: 'skill', rarity: 'common', target: 'enemy', art: 'flame', fx: { burn: 3 }, up: { burn: 5 } },
  'quick-index': { name: 'Quick Index', cost: 1, type: 'skill', rarity: 'common', target: 'self', art: 'eye', fx: { draw: 2 }, up: { draw: 2, cost: 0 } },
  'mending-verse': { name: 'Mending Verse', cost: 1, type: 'skill', rarity: 'common', target: 'self', art: 'sun', fx: { heal: 7, exhaust: 1 }, up: { heal: 11 } },
  'ash-dart': { name: 'Ash Dart', cost: 0, type: 'attack', rarity: 'common', target: 'enemy', art: 'quill', fx: { dmg: 3, burn: 1 }, up: { dmg: 5, burn: 2 } },

  // ---- uncommon ----
  'immolation-verse': { name: 'Immolation Verse', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', art: 'flame', fx: { dmg: 12, burn: 2 }, up: { dmg: 16, burn: 3 } },
  'glass-ward': { name: 'Glass Ward', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', art: 'shield', fx: { block: 7, draw: 1 }, up: { block: 10, draw: 1 } },
  'acid-margin': { name: 'Acid Margin', cost: 1, type: 'skill', rarity: 'uncommon', target: 'enemy', art: 'drop', fx: { poison: 6, vuln: 1 }, up: { poison: 9, vuln: 2 } },
  'rallying-verse': { name: 'Rallying Verse', cost: 2, type: 'power', rarity: 'uncommon', target: 'self', art: 'bell', fx: { strength: 2 }, up: { strength: 3 } },
  'thorn-binding': { name: 'Thorn Binding', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', art: 'thorn', fx: { thorns: 3 }, up: { thorns: 5 } },
  'second-draft': { name: 'Second Draft', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', art: 'book', fx: { draw: 3, exhaust: 1 }, up: { draw: 4 } },
  'executioners-footnote': { name: "Executioner's Footnote", cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', art: 'quill', fx: { dmg: 15 }, up: { dmg: 20 }, special: 'finisher' },
  'ember-ward': { name: 'Ember Ward', cost: 1, type: 'skill', rarity: 'uncommon', target: 'enemy', art: 'shield', fx: { block: 6, burn: 2 }, up: { block: 9, burn: 3 } },
  'siphon-ink': { name: 'Siphon Ink', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', art: 'drop', fx: { dmg: 7, heal: 4 }, up: { dmg: 10, heal: 6 } },
  'bulwark-chapter': { name: 'Bulwark Chapter', cost: 2, type: 'skill', rarity: 'uncommon', target: 'self', art: 'shield', fx: { block: 10, dex: 1 }, up: { block: 14, dex: 1 } },
  'weak-point-study': { name: 'Weak-Point Study', cost: 1, type: 'skill', rarity: 'uncommon', target: 'enemy', art: 'eye', fx: { vuln: 3, draw: 1 }, up: { vuln: 4, draw: 1 } },
  'shield-slam': { name: 'Shield Slam', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', art: 'shield', fx: { dmg: 4 }, up: { dmg: 7 }, special: 'block-slam' },

  // ---- rare ----
  'phoenix-margin': { name: 'Phoenix Margin', cost: 2, type: 'attack', rarity: 'rare', target: 'all', art: 'sun', fx: { dmg: 10, burn: 2, draw: 1 }, up: { dmg: 14, burn: 3, draw: 1 } },
  'grand-catalogue': { name: 'Grand Catalogue', cost: 2, type: 'power', rarity: 'rare', target: 'self', art: 'book', fx: { drawPerTurn: 1 }, up: { drawPerTurn: 1, cost: 1 } },
  'final-edition': { name: 'Final Edition', cost: 3, type: 'attack', rarity: 'rare', target: 'enemy', art: 'book', fx: { dmg: 26, exhaust: 1 }, up: { dmg: 34 } },
  'living-ledger': { name: 'The Living Ledger', cost: 3, type: 'power', rarity: 'rare', target: 'self', art: 'eye', fx: { energyPerTurn: 1 }, up: { energyPerTurn: 1, cost: 2 } },
  'venom-epic': { name: 'Venom Epic', cost: 2, type: 'skill', rarity: 'rare', target: 'all', art: 'drop', fx: { poison: 8 }, up: { poison: 12 } },
  'mirror-ward': { name: 'Mirror Ward', cost: 1, type: 'skill', rarity: 'rare', target: 'self', art: 'eye', fx: { block: 12, exhaust: 1 }, up: { block: 16 } },
  'kindling-heart': { name: 'Kindling Heart', cost: 0, type: 'skill', rarity: 'rare', target: 'self', art: 'flame', fx: { energy: 2, exhaust: 1 }, up: { energy: 3 } },
  'storm-of-pages': { name: 'Storm of Pages', cost: 2, type: 'attack', rarity: 'rare', target: 'all', art: 'wave', fx: { dmg: 4, hits: 3 }, up: { dmg: 6 } },
  'ash-revenant': { name: 'Ash Revenant', cost: 2, type: 'attack', rarity: 'rare', target: 'enemy', art: 'moon', fx: { dmg: 11 }, up: { dmg: 15 }, special: 'revenant' },
  'dawn-chorus': { name: 'Dawn Chorus', cost: 2, type: 'skill', rarity: 'rare', target: 'self', art: 'bell', fx: { block: 9, strength: 1, draw: 1 }, up: { block: 12, strength: 2, draw: 1 } },
};

export const STARTER_DECK = [
  'ember-strike', 'ember-strike', 'ember-strike', 'ember-strike',
  'ward-page', 'ward-page', 'ward-page', 'ward-page',
  'catalogue', 'kindle-spark',
];

export const DRAFT_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');

// A card instance in a deck: { id, up } — up means upgraded at a rest site.
export function cardDef(inst) {
  const base = CARDS[inst.id];
  if (!inst.up) return { ...base, fx: { ...base.fx }, upgraded: false };
  const fx = { ...base.fx, ...base.up };
  const cost = base.up.cost !== undefined ? base.up.cost : base.cost;
  delete fx.cost;
  return { ...base, cost, fx, upgraded: true };
}

// Card rules text, generated from the effect numbers (see header note).
export function cardText(inst) {
  const def = cardDef(inst);
  const f = def.fx;
  const parts = [];
  const who = def.target === 'all' ? ' to ALL enemies' : '';
  if (f.dmg) parts.push(`Deal <b>${f.dmg}</b> damage${f.hits > 1 ? ` <b>${f.hits}</b> times` : ''}${who}.`);
  if (def.special === 'finisher') parts.push('Deal <b>8</b> more to a Vulnerable enemy.');
  if (def.special === 'block-slam') parts.push('Damage also equals your Block.');
  if (def.special === 'revenant') parts.push('If this kills, gain <b>2</b> Strength.');
  if (f.block) parts.push(`Gain <b>${f.block}</b> Block.`);
  if (f.burn) parts.push(`Apply <b>${f.burn}</b> Burn${who}.`);
  if (f.poison) parts.push(`Apply <b>${f.poison}</b> Poison${who}.`);
  if (f.vuln) parts.push(`Apply <b>${f.vuln}</b> Vulnerable${who}.`);
  if (f.weak) parts.push(`Apply <b>${f.weak}</b> Weak${who}.`);
  if (f.strength) parts.push(`Gain <b>${f.strength}</b> Strength.`);
  if (f.dex) parts.push(`Gain <b>${f.dex}</b> Dexterity.`);
  if (f.thorns) parts.push(`Gain <b>${f.thorns}</b> Thorns.`);
  if (f.draw) parts.push(`Draw <b>${f.draw}</b> card${f.draw > 1 ? 's' : ''}.`);
  if (f.energy) parts.push(`Gain <b>${f.energy}</b> Energy.`);
  if (f.heal) parts.push(`Heal <b>${f.heal}</b> HP.`);
  if (f.drawPerTurn) parts.push(`Draw <b>${f.drawPerTurn}</b> extra card each turn.`);
  if (f.energyPerTurn) parts.push(`Gain <b>${f.energyPerTurn}</b> extra Energy each turn.`);
  if (f.exhaust) parts.push('<i>Exhaust.</i>');
  return parts.join(' ');
}

export const STATUS_INFO = {
  burn: 'Burn: takes this much damage at the start of its turn (Block absorbs it), then Burn halves.',
  poison: 'Poison: takes this much damage at the start of its turn, then Poison drops by 1. Ignores Block.',
  vuln: 'Vulnerable: takes 50% more damage from attacks.',
  weak: 'Weak: attacks deal 25% less damage.',
  strength: 'Strength: attacks deal this much extra damage.',
  dex: 'Dexterity: Block cards grant this much extra Block.',
  thorns: 'Thorns: attackers take this much damage back.',
  frail: 'Frail: Block cards grant 25% less Block.',
};

// Relics: passive treasures from elites, shops and strange rooms.
export const RELICS = {
  'brass-bookmark': { name: 'Brass Bookmark', glyph: '🔖', text: 'Draw 1 extra card on the first turn of each fight.' },
  'ember-locket': { name: 'Ember Locket', glyph: '🔥', text: 'Your Burn applies 1 extra stack.' },
  'wax-seal': { name: 'Wax Seal', glyph: '🕯', text: 'Start each fight with 8 Block.' },
  'inkwell': { name: 'Bottomless Inkwell', glyph: '🖋', text: 'Gain 1 extra Energy on the first turn of each fight.' },
  'paper-crane': { name: 'Paper Crane', glyph: '🕊', text: 'Heal 7 HP after every fight.' },
  'gilded-margin': { name: 'Gilded Margin', glyph: '✨', text: 'Gain 30% more gold from fights.' },
  'iron-spine': { name: 'Iron Spine', glyph: '📕', text: 'Raise max HP by 12 and heal 12.' },
  'cinder-crown': { name: 'Cinder Crown', glyph: '👑', text: 'Start each fight with 1 Strength.' },
};

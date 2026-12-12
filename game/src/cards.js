// Card pool, starter deck and relics for Emberfall Ledger.
// Card fields: cost, type, rarity, art (icon key), hue (art gradient),
// text (with {n} placeholders filled from fx), fx = effect numbers,
// target: 'enemy' | 'all' | 'self', exhaust, upgrade = changed fx/text.
export const CARDS = {
  // ---- starter ----
  quill_strike:{name:'Quill Strike',cost:1,type:'ATTACK',rarity:'common',art:'quill',hue:24,target:'enemy',
    text:'Deal <b>{dmg}</b> damage.',fx:{dmg:7},up:{fx:{dmg:10},text:'Deal <b>{dmg}</b> damage.'}},
  ledger_guard:{name:'Ledger Guard',cost:1,type:'SKILL',rarity:'common',art:'shield',hue:205,target:'self',
    text:'Gain <b>{block}</b> Block.',fx:{block:7},up:{fx:{block:11},text:'Gain <b>{block}</b> Block.'}},
  kindling:{name:'Kindling Verse',cost:0,type:'SKILL',rarity:'common',art:'flame',hue:16,target:'self',exhaust:true,
    text:'Gain <b>{energy}</b> Energy. Exhaust.',fx:{energy:1},up:{fx:{energy:2},text:'Gain <b>{energy}</b> Energy. Exhaust.'}},
  // ---- common ----
  immolation:{name:'Immolation Verse',cost:2,type:'ATTACK',rarity:'common',art:'flame',hue:8,target:'enemy',
    text:'Deal <b>{dmg}</b> damage. Apply <b>{burn}</b> Burn.',fx:{dmg:12,burn:2},up:{fx:{dmg:16,burn:3},text:'Deal <b>{dmg}</b> damage. Apply <b>{burn}</b> Burn.'}},
  venom_ink:{name:'Venom Ink',cost:1,type:'SKILL',rarity:'common',art:'drop',hue:120,target:'enemy',
    text:'Apply <b>{poison}</b> Poison.',fx:{poison:5},up:{fx:{poison:8},text:'Apply <b>{poison}</b> Poison.'}},
  double_quill:{name:'Double Quill',cost:1,type:'ATTACK',rarity:'common',art:'quill',hue:36,target:'enemy',
    text:'Deal <b>{dmg}</b> damage <b>{hits}</b> times.',fx:{dmg:5,hits:2},up:{fx:{dmg:7,hits:2},text:'Deal <b>{dmg}</b> damage <b>{hits}</b> times.'}},
  glass_ward:{name:'Glass Ward',cost:1,type:'SKILL',rarity:'common',art:'shield',hue:190,target:'self',
    text:'Gain <b>{block}</b> Block. Draw <b>{draw}</b> card.',fx:{block:6,draw:1},up:{fx:{block:9,draw:1},text:'Gain <b>{block}</b> Block. Draw <b>{draw}</b> card.'}},
  margin_note:{name:'Margin Note',cost:0,type:'SKILL',rarity:'common',art:'eye',hue:265,target:'enemy',
    text:'Apply <b>{vuln}</b> Vulnerable. Draw <b>{draw}</b> card.',fx:{vuln:2,draw:1},up:{fx:{vuln:3,draw:1},text:'Apply <b>{vuln}</b> Vulnerable. Draw <b>{draw}</b> card.'}},
  cinder_sweep:{name:'Cinder Sweep',cost:1,type:'ATTACK',rarity:'common',art:'wave',hue:20,target:'all',
    text:'Deal <b>{dmg}</b> damage to ALL enemies.',fx:{dmg:6},up:{fx:{dmg:9},text:'Deal <b>{dmg}</b> damage to ALL enemies.'}},
  wax_seal:{name:'Wax Seal',cost:1,type:'SKILL',rarity:'common',art:'seal',hue:340,target:'self',
    text:'Gain <b>{block}</b> Block and <b>{thorns}</b> Thorns.',fx:{block:5,thorns:3},up:{fx:{block:8,thorns:5},text:'Gain <b>{block}</b> Block and <b>{thorns}</b> Thorns.'}},
  footnote:{name:'Footnote',cost:1,type:'SKILL',rarity:'common',art:'book',hue:45,target:'self',
    text:'Draw <b>{draw}</b> cards.',fx:{draw:2},up:{fx:{draw:3},text:'Draw <b>{draw}</b> cards.'}},
  // ---- uncommon ----
  phoenix_margin:{name:'Phoenix Margin',cost:2,type:'ATTACK',rarity:'uncommon',art:'sun',hue:30,target:'all',
    text:'Deal <b>{dmg}</b> damage to ALL. Apply <b>{burn}</b> Burn. Draw <b>{draw}</b>.',fx:{dmg:10,burn:2,draw:1},
    up:{fx:{dmg:14,burn:3,draw:1},text:'Deal <b>{dmg}</b> damage to ALL. Apply <b>{burn}</b> Burn. Draw <b>{draw}</b>.'}},
  mirror_ward:{name:'Mirror Ward',cost:1,type:'SKILL',rarity:'uncommon',art:'eye',hue:280,target:'self',exhaust:true,
    text:'Gain <b>{block}</b> Block. Exhaust.',fx:{block:13},up:{fx:{block:18},text:'Gain <b>{block}</b> Block. Exhaust.'}},
  acid_margin:{name:'Acid Margin',cost:1,type:'SKILL',rarity:'uncommon',art:'drop',hue:95,target:'enemy',
    text:'Apply <b>{poison}</b> Poison and <b>{vuln}</b> Vulnerable.',fx:{poison:4,vuln:1},up:{fx:{poison:6,vuln:2},text:'Apply <b>{poison}</b> Poison and <b>{vuln}</b> Vulnerable.'}},
  dawn_chorus:{name:'Dawn Chorus',cost:2,type:'SKILL',rarity:'uncommon',art:'bell',hue:48,target:'self',
    text:'Gain <b>{block}</b> Block, <b>{str}</b> Strength. Draw <b>{draw}</b>.',fx:{block:9,str:1,draw:1},
    up:{fx:{block:12,str:2,draw:1},text:'Gain <b>{block}</b> Block, <b>{str}</b> Strength. Draw <b>{draw}</b>.'}},
  ember_pact:{name:'Ember Pact',cost:0,type:'SKILL',rarity:'uncommon',art:'flame',hue:355,target:'self',exhaust:true,
    text:'Lose <b>{self}</b> HP. Gain <b>{energy}</b> Energy, draw <b>{draw}</b>. Exhaust.',fx:{self:3,energy:2,draw:2},
    up:{fx:{self:2,energy:2,draw:3},text:'Lose <b>{self}</b> HP. Gain <b>{energy}</b> Energy, draw <b>{draw}</b>. Exhaust.'}},
  storm_pages:{name:'Storm of Pages',cost:2,type:'ATTACK',rarity:'uncommon',art:'wave',hue:200,target:'all',
    text:'Deal <b>{dmg}</b> damage <b>{hits}</b> times to ALL enemies.',fx:{dmg:4,hits:3},up:{fx:{dmg:6,hits:3},text:'Deal <b>{dmg}</b> damage <b>{hits}</b> times to ALL enemies.'}},
  iron_binding:{name:'Iron Binding',cost:2,type:'POWER',rarity:'uncommon',art:'shield',hue:220,target:'self',
    text:'Gain <b>{dex}</b> Dexterity. Block cards give more.',fx:{dex:2},up:{fx:{dex:3},text:'Gain <b>{dex}</b> Dexterity. Block cards give more.'}},
  red_ink:{name:'Red Ink',cost:1,type:'ATTACK',rarity:'uncommon',art:'drop',hue:0,target:'enemy',
    text:'Deal <b>{dmg}</b> damage. If it kills, gain <b>{energy}</b> Energy.',fx:{dmg:9,energy:1},up:{fx:{dmg:13,energy:1},text:'Deal <b>{dmg}</b> damage. If it kills, gain <b>{energy}</b> Energy.'}},
  // ---- rare ----
  final_edition:{name:'Final Edition',cost:3,type:'ATTACK',rarity:'rare',art:'book',hue:12,target:'enemy',exhaust:true,
    text:'Deal <b>{dmg}</b> damage. Exhaust.',fx:{dmg:34},up:{fx:{dmg:46},text:'Deal <b>{dmg}</b> damage. Exhaust.'}},
  grand_catalogue:{name:'Grand Catalogue',cost:2,type:'POWER',rarity:'rare',art:'book',hue:270,target:'self',
    text:'Draw <b>{draw}</b> extra card each turn.',fx:{drawPower:1},up:{cost:1,fx:{drawPower:1},text:'Draw <b>{draw}</b> extra card each turn.'}},
  pyre_heart:{name:'Pyre Heart',cost:2,type:'POWER',rarity:'rare',art:'flame',hue:350,target:'self',
    text:'At turn start, apply <b>{burn}</b> Burn to ALL enemies.',fx:{burnPower:2},up:{fx:{burnPower:3},text:'At turn start, apply <b>{burn}</b> Burn to ALL enemies.'}},
  archivist_gaze:{name:"Archivist's Gaze",cost:1,type:'SKILL',rarity:'rare',art:'eye',hue:300,target:'all',
    text:'Apply <b>{vuln}</b> Vulnerable and <b>{weak}</b> Weak to ALL.',fx:{vuln:2,weak:2},up:{fx:{vuln:3,weak:3},text:'Apply <b>{vuln}</b> Vulnerable and <b>{weak}</b> Weak to ALL.'}},
  second_draft:{name:'Second Draft',cost:1,type:'SKILL',rarity:'rare',art:'quill',hue:160,target:'self',exhaust:true,
    text:'Heal <b>{heal}</b> HP. Draw <b>{draw}</b> cards. Exhaust.',fx:{heal:8,draw:2},up:{fx:{heal:12,draw:3},text:'Heal <b>{heal}</b> HP. Draw <b>{draw}</b> cards. Exhaust.'}},
  colophon:{name:'Colophon',cost:2,type:'ATTACK',rarity:'rare',art:'seal',hue:42,target:'enemy',
    text:'Deal <b>{dmg}</b> damage. Gain Block equal to damage dealt.',fx:{dmg:14},up:{fx:{dmg:19},text:'Deal <b>{dmg}</b> damage. Gain Block equal to damage dealt.'}},
};
export const STARTER_DECK = ['quill_strike','quill_strike','quill_strike','quill_strike','quill_strike',
  'ledger_guard','ledger_guard','ledger_guard','ledger_guard','kindling'];
export const REWARD_POOL = Object.keys(CARDS).filter(id => !STARTER_DECK.includes(id));
export const RELICS = {
  ember_locket:{name:'Ember Locket',icon:'🔥',text:'Start each fight with 1 Strength.'},
  wax_seal:{name:'Wax Seal',icon:'🕯️',text:'Start each fight with 8 Block.'},
  brass_bookmark:{name:'Brass Bookmark',icon:'🔖',text:'Draw 1 extra card on turn 1.'},
  cinder_crown:{name:'Cinder Crown',icon:'👑',text:'Heal 4 HP after each fight.'},
  inkwell:{name:'Bottomless Inkwell',icon:'🖋️',text:'+1 Energy every 3rd turn.'},
  ash_amulet:{name:'Ash Amulet',icon:'🌑',text:'Take 2 less damage from every hit.'},
};
export function cardDef(inst){ // inst = {id, up}
  const base = CARDS[inst.id];
  if (!inst.up || !base.up) return base;
  return {...base, ...base.up, fx: base.up.fx || base.fx, name: base.name + '+'};
}
export function cardText(inst){
  const d = cardDef(inst);
  return d.text.replace(/\{(\w+)\}/g, (_,k)=> (d.fx[k] ?? d.fx[k+'Power'] ?? ''));
}
export function cardCost(inst){ const d = cardDef(inst); return d.cost; }

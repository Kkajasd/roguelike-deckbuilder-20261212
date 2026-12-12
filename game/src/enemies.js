// Enemy roster: hp range, art key, and a looping intent pattern.
// Intent kinds: atk (damage, optional hits), buff (+strength), def (block),
// hex (apply weak/vuln to hero), summon-free by design — intents stay readable.
export const ENEMIES = {
  furnace_knight:{name:'Furnace Knight',art:'knight',hp:[52,60],scale:1.0,
    moves:[{kind:'atk',dmg:9,label:'ATTACK 9'},{kind:'buff',str:2,label:'BUFF +2 STR'},{kind:'atk',dmg:5,hits:2,label:'ATTACK 5×2'},{kind:'def',block:12,label:'DEFEND 12'}]},
  dust_moth:{name:'Dust Moth',art:'moth',hp:[24,29],scale:0.92,
    moves:[{kind:'buff',str:2,label:'BUFF +2 STR'},{kind:'atk',dmg:7,label:'ATTACK 7'},{kind:'hex',weak:2,label:'HEX — weakens you'},{kind:'atk',dmg:4,hits:2,label:'ATTACK 4×2'}]},
  bookmark_bat:{name:'Bookmark Bat',art:'bat',hp:[22,27],scale:0.9,
    moves:[{kind:'atk',dmg:5,hits:2,label:'ATTACK 5×2'},{kind:'hex',vuln:2,label:'HEX — marks you'},{kind:'atk',dmg:9,label:'ATTACK 9'}]},
  ink_golem:{name:'Ink Golem',art:'golem',hp:[62,72],scale:1.05,
    moves:[{kind:'def',block:14,label:'DEFEND 14'},{kind:'atk',dmg:9,label:'ATTACK 9'},{kind:'atk',dmg:7,hits:2,label:'ATTACK 7×2'}]},
  candle_wraith:{name:'Candle Wraith',art:'wraith',hp:[34,40],scale:0.98,
    moves:[{kind:'hex',weak:2,label:'HEX — weakens you'},{kind:'atk',dmg:9,label:'ATTACK 9'},{kind:'buff',str:3,label:'BUFF +3 STR'}]},
  shelf_spider:{name:'Shelf Spider',art:'spider',hp:[30,36],scale:0.95,
    moves:[{kind:'atk',dmg:4,hits:3,label:'ATTACK 4×3'},{kind:'def',block:9,label:'DEFEND 9'},{kind:'atk',dmg:10,label:'ATTACK 10'}]},
  paper_serpent:{name:'Paper Serpent',art:'serpent',hp:[40,47],scale:1.0,
    moves:[{kind:'atk',dmg:8,label:'ATTACK 8'},{kind:'hex',vuln:2,label:'HEX — marks you'},{kind:'atk',dmg:5,hits:2,label:'ATTACK 5×2'}]},
  ash_acolyte:{name:'Ash Acolyte',art:'acolyte',hp:[36,43],scale:0.97,
    moves:[{kind:'buff',str:2,label:'BUFF +2 STR'},{kind:'atk',dmg:7,hits:2,label:'ATTACK 7×2'},{kind:'def',block:10,label:'DEFEND 10'}]},
  // elites
  index_warden:{name:'The Index Warden',art:'warden',hp:[84,92],scale:1.12,elite:true,
    moves:[{kind:'atk',dmg:12,label:'ATTACK 12'},{kind:'def',block:18,label:'DEFEND 18'},{kind:'atk',dmg:7,hits:3,label:'ATTACK 7×3'},{kind:'buff',str:3,label:'BUFF +3 STR'}]},
  pyre_librarian:{name:'Pyre Librarian',art:'librarian',hp:[76,84],scale:1.1,elite:true,
    moves:[{kind:'hex',weak:2,vuln:1,label:'HEX — curses you'},{kind:'atk',dmg:14,label:'ATTACK 14'},{kind:'atk',dmg:7,hits:2,label:'ATTACK 7×2'}]},
  // boss
  ashen_archivist:{name:'The Ashen Archivist',art:'archivist',hp:[118,128],scale:1.28,boss:true,
    moves:[{kind:'atk',dmg:18,label:'ATTACK 18'},{kind:'hex',weak:2,vuln:2,label:'HEX — debuffs you'},
           {kind:'atk',dmg:10,hits:2,label:'ATTACK 10×2'},{kind:'buff',str:3,label:'BUFF +3 STR'},{kind:'atk',dmg:20,label:'ATTACK 20'}]},
};
export const NORMAL_POOL = ['furnace_knight','dust_moth','bookmark_bat','ink_golem','candle_wraith','shelf_spider','paper_serpent','ash_acolyte'];
export const ELITE_POOL = ['index_warden','pyre_librarian'];

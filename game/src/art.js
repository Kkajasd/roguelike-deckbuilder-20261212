// All artwork is hand-built inline SVG: the burning archive backdrop,
// Wren the Ledger-Keeper, every enemy, and the card-art icons.
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const BOOK_COLORS = ['#8f2a1a','#1d4e79','#2a6e4f','#6e4a05','#4a1a6e','#7d1a4d','#20505c','#93500f','#3d5a1a','#5c1030'];

function shelf(x, y, w, rows) {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${rows * 74 + 14}" rx="6" fill="#2a1608" stroke="#120802" stroke-width="3"/>`;
  for (let r = 0; r < rows; r++) {
    const sy = y + 10 + r * 74;
    s += `<rect x="${x + 6}" y="${sy + 58}" width="${w - 12}" height="7" fill="#4a2a10"/>`;
    let bx = x + 12;
    while (bx < x + w - 26) {
      const bw = 13 + rnd() * 15, bh = 40 + rnd() * 17;
      const c = BOOK_COLORS[(rnd() * BOOK_COLORS.length) | 0];
      s += `<rect x="${bx}" y="${sy + 58 - bh}" width="${bw}" height="${bh}" rx="2" fill="${c}"/>` +
           `<rect x="${bx + 2}" y="${sy + 62 - bh}" width="${bw - 4}" height="4" fill="rgba(255,215,140,.55)"/>`;
      bx += bw + 2.5;
    }
  }
  return s;
}
function lantern(x, y, s = 1) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <line x1="0" y1="-90" x2="0" y2="-16" stroke="#1a0d04" stroke-width="4"/>
    <circle r="46" fill="url(#lampGlow)"/>
    <path d="M-17,-14 L17,-14 L12,20 L-12,20 Z" fill="#3a2410" stroke="#ffb84d" stroke-width="2.5"/>
    <ellipse cy="3" rx="8" ry="13" fill="#ffd98a"/><ellipse cy="6" rx="4" ry="8" fill="#fff3c4"/>
    <rect x="-19" y="-20" width="38" height="7" rx="3" fill="#241408"/></g>`;
}
export function backdropSVG() {
  seed = 20261212;
  let embers = '';
  for (let i = 0; i < 90; i++) {
    const x = (rnd() * 1280).toFixed(0), y = (rnd() * 720).toFixed(0), r = (1 + rnd() * 2.6).toFixed(1);
    embers += `<circle cx="${x}" cy="${y}" r="${r}" fill="${rnd() > .4 ? '#ffb84d' : '#ff7b3d'}" opacity="${(0.35 + rnd() * 0.6).toFixed(2)}"/>`;
  }
  let floorBoards = '';
  for (let i = 0; i < 13; i++) floorBoards += `<line x1="${i * 110 - 60}" y1="720" x2="${440 + i * 34}" y2="512" stroke="rgba(0,0,0,.5)" stroke-width="3"/>`;
  return `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2b1445"/><stop offset=".55" stop-color="#3a1730"/><stop offset="1" stop-color="#571f14"/></linearGradient>
    <linearGradient id="floorG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#5c2e12"/><stop offset="1" stop-color="#2a1206"/></linearGradient>
    <radialGradient id="fireGlow" cx=".5" cy="1" r=".85">
      <stop offset="0" stop-color="rgba(255,130,30,.55)"/><stop offset=".55" stop-color="rgba(255,90,20,.18)"/><stop offset="1" stop-color="rgba(255,90,20,0)"/></radialGradient>
    <radialGradient id="lampGlow"><stop offset="0" stop-color="rgba(255,190,90,.5)"/><stop offset="1" stop-color="rgba(255,190,90,0)"/></radialGradient>
    <radialGradient id="vign" cx=".5" cy=".42" r=".95">
      <stop offset=".62" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(5,2,12,.62)"/></radialGradient>
  </defs>
  <rect width="1280" height="720" fill="url(#wall)"/>
  ${shelf(-30, 66, 300, 4)}${shelf(1010, 66, 300, 4)}${shelf(268, 92, 210, 3)}${shelf(802, 92, 210, 3)}
  <path d="M470,512 L470,210 Q640,96 810,210 L810,512 L742,512 L742,246 Q640,168 538,246 L538,512 Z" fill="#1c0d33" stroke="#8a5a1e" stroke-width="4"/>
  <path d="M538,512 L538,246 Q640,168 742,246 L742,512 Z" fill="#120826"/>
  <circle cx="640" cy="300" r="86" fill="rgba(255,150,50,.16)"/>
  <path d="M640,196 L668,268 L640,330 L612,268 Z" fill="#ff9a3d" opacity=".85"/>
  <path d="M640,232 L656,276 L640,316 L624,276 Z" fill="#ffd98a"/>
  <rect x="596" y="330" width="88" height="14" rx="5" fill="#4a2a10"/>
  ${lantern(356, 150)}${lantern(924, 150)}${lantern(640, 108, 0.8)}
  <path d="M120,52 L196,52 L184,190 L158,158 L132,190 Z" fill="#6e123c" stroke="#ffb84d" stroke-width="2.5"/>
  <path d="M1084,52 L1160,52 L1148,190 L1122,158 L1096,190 Z" fill="#14406b" stroke="#ffb84d" stroke-width="2.5"/>
  <text x="158" y="118" font-size="42" text-anchor="middle" fill="#ffd98a">♜</text>
  <text x="1122" y="118" font-size="42" text-anchor="middle" fill="#ffd98a">♞</text>
  <rect y="512" width="1280" height="208" fill="url(#floorG)"/>
  ${floorBoards}
  <ellipse cx="640" cy="618" rx="470" ry="76" fill="#571f3a" stroke="#c9962e" stroke-width="4"/>
  <ellipse cx="640" cy="618" rx="412" ry="58" fill="none" stroke="#c9962e" stroke-width="2" stroke-dasharray="10 8"/>
  <rect width="1280" height="720" fill="url(#fireGlow)"/>
  ${embers}
  <rect width="1280" height="720" fill="url(#vign)"/>
  </svg>`;
}

const DEFS = `<defs>
  <linearGradient id="cloak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a9d8f"/><stop offset="1" stop-color="#14524c"/></linearGradient>
  <linearGradient id="steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8d2e0"/><stop offset="1" stop-color="#5c6a80"/></linearGradient>
  <linearGradient id="emberBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d4a2a"/><stop offset="1" stop-color="#3d2010"/></linearGradient>
  <linearGradient id="darkRobe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a2a6e"/><stop offset="1" stop-color="#1c0d33"/></linearGradient>
  <radialGradient id="flameCore"><stop offset="0" stop-color="#fff3c4"/><stop offset=".55" stop-color="#ffb84d"/><stop offset="1" stop-color="#e85d04"/></radialGradient>
</defs>`;
const shadow = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="15" fill="rgba(0,0,0,.5)"/>`;

export function heroSVG(h = 250) {
  return `<svg width="${h * 0.92}" height="${h}" viewBox="0 0 230 250">${DEFS}${shadow(115, 238, 82)}
  <path d="M115,26 C66,26 44,74 46,120 L36,232 L194,232 L184,120 C186,74 164,26 115,26Z" fill="url(#cloak)" stroke="#0b2e2a" stroke-width="4"/>
  <path d="M115,26 C80,26 58,58 54,96 L176,96 C172,58 150,26 115,26Z" fill="#1d7a6e"/>
  <circle cx="115" cy="92" r="40" fill="#f2c79b" stroke="#8a5a33" stroke-width="3"/>
  <path d="M75,88 Q115,44 155,88 L155,70 Q115,30 75,70Z" fill="#14524c"/>
  <circle cx="99" cy="92" r="5" fill="#241408"/><circle cx="131" cy="92" r="5" fill="#241408"/>
  <circle cx="88" cy="106" r="7" fill="rgba(240,120,90,.55)"/><circle cx="142" cy="106" r="7" fill="rgba(240,120,90,.55)"/>
  <path d="M102,110 Q115,120 128,110" stroke="#8a4a22" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <path d="M60,150 L170,150 L164,232 L66,232Z" fill="#0f423c" opacity=".55"/>
  <rect x="88" y="138" width="54" height="16" rx="7" fill="#8a5a1e" stroke="#4a2c05" stroke-width="2.5"/>
  <circle cx="115" cy="146" r="9" fill="url(#flameCore)" stroke="#7d3c05" stroke-width="2"/>
  <g transform="rotate(-14 178 168)"><rect x="148" y="128" width="58" height="80" rx="8" fill="#fdf3d8" stroke="#6b4a1e" stroke-width="3.5"/>
  <path d="M177,142 C192,160 194,172 186,182 C179,190 165,190 159,181 C152,171 162,156 177,142Z" fill="#f08c1e"/>
  <path d="M177,160 C184,169 184,176 179,181 C173,185 166,180 167,173 C168,167 172,163 177,160Z" fill="#ffd98a"/></g>
  <g transform="rotate(10 44 190)"><rect x="20" y="158" width="48" height="64" rx="8" fill="#3a2410" stroke="#ffb84d" stroke-width="3"/>
  <ellipse cx="44" cy="190" rx="13" ry="19" fill="url(#flameCore)"/></g>
  <path d="M52,232 L66,196 M178,232 L164,196" stroke="#0b2e2a" stroke-width="5"/>
  </svg>`;
}

const ENEMY_ART = {
  knight: `<path d="M60,238 L78,150 L152,150 L170,238Z" fill="url(#emberBody)" stroke="#1c0d04" stroke-width="4"/>
    <rect x="96" y="168" width="38" height="58" rx="17" fill="url(#flameCore)"/>
    <path d="M115,44 C82,44 66,76 68,112 L162,112 C164,76 148,44 115,44Z" fill="url(#steel)" stroke="#2c3646" stroke-width="4"/>
    <path d="M115,44 L115,16 L142,34 L118,52Z" fill="#e85d04"/>
    <rect x="84" y="88" width="62" height="13" rx="6" fill="#141c28"/>
    <circle cx="100" cy="94" r="4.5" fill="#ffb84d"/><circle cx="130" cy="94" r="4.5" fill="#ffb84d"/>
    <path d="M68,120 L30,196 L56,208 L84,146Z" fill="#4a2a16" stroke="#1c0d04" stroke-width="3.5"/>
    <path d="M162,118 L206,52 L220,60 L184,140Z" fill="#4a2a16" stroke="#1c0d04" stroke-width="3.5"/>
    <path d="M206,52 L232,8 L240,14 L220,62Z" fill="url(#steel)" stroke="#2c3646" stroke-width="3"/>
    <circle cx="115" cy="128" r="12" fill="#8a5a1e" stroke="#ffb84d" stroke-width="3"/>`,
  moth: `<ellipse cx="58" cy="104" rx="56" ry="72" fill="#c9a86a" stroke="#6e4f22" stroke-width="4" transform="rotate(-24 58 104)"/>
    <ellipse cx="172" cy="104" rx="56" ry="72" fill="#c9a86a" stroke="#6e4f22" stroke-width="4" transform="rotate(24 172 104)"/>
    <circle cx="48" cy="92" r="17" fill="#8f6a33"/><circle cx="182" cy="92" r="17" fill="#8f6a33"/>
    <circle cx="48" cy="92" r="8" fill="#3d2810"/><circle cx="182" cy="92" r="8" fill="#3d2810"/>
    <ellipse cx="115" cy="140" rx="42" ry="76" fill="#a9834f" stroke="#6e4f22" stroke-width="4"/>
    <path d="M82,120 Q115,134 148,120 M80,152 Q115,166 150,152 M86,184 Q115,196 144,184" stroke="#6e4f22" stroke-width="4" fill="none"/>
    <path d="M96,66 Q72,30 44,24 M134,66 Q158,30 186,24" stroke="#6e4f22" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="97" cy="96" r="9" fill="#241408"/><circle cx="133" cy="96" r="9" fill="#241408"/>
    <circle cx="100" cy="93" r="3" fill="#fff"/><circle cx="136" cy="93" r="3" fill="#fff"/>
    <path d="M100,122 L108,138 L116,122 L124,138 L132,122" fill="#fdf3d8" stroke="#6e4f22" stroke-width="2.5"/>`,
  bat: `<path d="M104,110 Q40,60 8,96 Q34,112 26,142 Q58,138 66,168 Q92,140 108,138Z" fill="#4a2a6e" stroke="#241038" stroke-width="4"/>
    <path d="M126,110 Q190,60 222,96 Q196,112 204,142 Q172,138 164,168 Q138,140 122,138Z" fill="#4a2a6e" stroke="#241038" stroke-width="4"/>
    <ellipse cx="115" cy="140" rx="46" ry="58" fill="#5c3a86" stroke="#241038" stroke-width="4"/>
    <path d="M82,96 L74,52 L104,80Z M148,96 L156,52 L126,80Z" fill="#5c3a86" stroke="#241038" stroke-width="4"/>
    <circle cx="97" cy="128" r="10" fill="#fff"/><circle cx="133" cy="128" r="10" fill="#fff"/>
    <circle cx="97" cy="130" r="5" fill="#160a26"/><circle cx="133" cy="130" r="5" fill="#160a26"/>
    <path d="M96,156 L104,174 L112,158 L120,174 L128,156" fill="#fff" stroke="#241038" stroke-width="2.5"/>
    <rect x="96" y="186" width="38" height="30" rx="4" fill="#c0392b" stroke="#6e1408" stroke-width="3" transform="rotate(-8 115 200)"/>`,
  golem: `<rect x="52" y="96" width="126" height="128" rx="26" fill="#2c2c3d" stroke="#10101c" stroke-width="4"/>
    <rect x="70" y="34" width="90" height="74" rx="20" fill="#3d3d55" stroke="#10101c" stroke-width="4"/>
    <circle cx="96" cy="70" r="8" fill="#7ed957"/><circle cx="134" cy="70" r="8" fill="#7ed957"/>
    <path d="M88,92 L142,92" stroke="#10101c" stroke-width="6" stroke-linecap="round"/>
    <path d="M52,120 L14,206 L44,220 L70,150Z M178,120 L216,206 L186,220 L160,150Z" fill="#2c2c3d" stroke="#10101c" stroke-width="4"/>
    <path d="M84,140 Q115,124 146,140 Q138,196 115,208 Q92,196 84,140Z" fill="#17172a"/>
    <path d="M96,158 Q115,148 134,158" stroke="#7ed957" stroke-width="5" fill="none"/>`,
  wraith: `<path d="M115,26 C70,26 52,72 56,120 L48,224 L76,202 L96,228 L115,204 L134,228 L154,202 L182,224 L174,120 C178,72 160,26 115,26Z" fill="#e8e2d2" stroke="#8a8272" stroke-width="4" opacity=".96"/>
    <ellipse cx="92" cy="96" rx="11" ry="16" fill="#241c10"/><ellipse cx="138" cy="96" rx="11" ry="16" fill="#241c10"/>
    <ellipse cx="115" cy="138" rx="13" ry="20" fill="#241c10"/>
    <path d="M115,26 L115,8" stroke="#6e5a33" stroke-width="5"/><ellipse cx="115" cy="16" rx="9" ry="14" fill="url(#flameCore)"/>
    <path d="M56,150 Q26,168 20,196 M174,150 Q204,168 210,196" stroke="#c9c0aa" stroke-width="13" fill="none" stroke-linecap="round"/>`,
  spider: `<path d="M78,130 L22,96 M76,152 L14,150 M80,174 L28,214 M152,130 L208,96 M154,152 L216,150 M150,174 L202,214" stroke="#2c1a3d" stroke-width="11" stroke-linecap="round"/>
    <ellipse cx="115" cy="158" rx="58" ry="52" fill="#3d2458" stroke="#180a2a" stroke-width="4"/>
    <circle cx="115" cy="104" r="36" fill="#4a2a6e" stroke="#180a2a" stroke-width="4"/>
    <circle cx="100" cy="100" r="8" fill="#ff5a5a"/><circle cx="130" cy="100" r="8" fill="#ff5a5a"/>
    <circle cx="86" cy="116" r="5" fill="#ff8a8a"/><circle cx="144" cy="116" r="5" fill="#ff8a8a"/>
    <path d="M96,128 L104,148 L114,130 L124,148 L134,128" fill="#fdf3d8"/>
    <path d="M88,168 Q115,150 142,168 Q134,200 115,206 Q96,200 88,168Z" fill="#c9962e" opacity=".8"/>`,
  serpent: `<path d="M40,224 Q40,150 104,146 Q186,142 178,86 Q172,40 118,38" fill="none" stroke="#2a6e4f" stroke-width="42" stroke-linecap="round"/>
    <path d="M40,224 Q40,150 104,146 Q186,142 178,86 Q172,40 118,38" fill="none" stroke="#3d9970" stroke-width="26" stroke-linecap="round" stroke-dasharray="4 26"/>
    <ellipse cx="112" cy="40" rx="34" ry="26" fill="#2a6e4f" stroke="#123d28" stroke-width="4"/>
    <circle cx="100" cy="34" r="6" fill="#ffd34d"/><circle cx="126" cy="34" r="6" fill="#ffd34d"/>
    <path d="M84,52 L70,66 M84,52 L96,68" stroke="#e83a2a" stroke-width="4" stroke-linecap="round"/>
    <path d="M92,58 L98,72 L106,58 M118,58 L124,72 L132,58" fill="#fff"/>`,
  acolyte: `<path d="M115,30 C72,30 54,76 58,124 L48,232 L182,232 L172,124 C176,76 158,30 115,30Z" fill="#6e2a14" stroke="#331204" stroke-width="4"/>
    <circle cx="115" cy="92" r="36" fill="#d9a877" stroke="#7d4a22" stroke-width="3"/>
    <path d="M79,88 Q115,44 151,88 L151,66 Q115,28 79,66Z" fill="#4d1c08"/>
    <circle cx="100" cy="92" r="5" fill="#ff7b3d"/><circle cx="130" cy="92" r="5" fill="#ff7b3d"/>
    <path d="M100,116 Q115,108 130,116" stroke="#7d4a22" stroke-width="3.5" fill="none"/>
    <path d="M168,232 L186,96" stroke="#4a2a10" stroke-width="8" stroke-linecap="round"/>
    <ellipse cx="188" cy="82" rx="15" ry="24" fill="url(#flameCore)"/>
    <circle cx="115" cy="168" r="20" fill="none" stroke="#ffb84d" stroke-width="5"/>`,
  warden: `<path d="M52,238 L66,132 L164,132 L178,238Z" fill="#24344d" stroke="#0c1424" stroke-width="4"/>
    <rect x="66" y="40" width="98" height="104" rx="16" fill="url(#steel)" stroke="#2c3646" stroke-width="4"/>
    <rect x="82" y="76" width="66" height="12" rx="6" fill="#101826"/>
    <circle cx="99" cy="82" r="4.5" fill="#6db9ff"/><circle cx="131" cy="82" r="4.5" fill="#6db9ff"/>
    <path d="M66,52 L30,20 L44,64Z M164,52 L200,20 L186,64Z" fill="#8a5a1e" stroke="#4a2c05" stroke-width="3"/>
    <rect x="88" y="156" width="54" height="66" rx="7" fill="#14406b" stroke="#ffd34d" stroke-width="3.5"/>
    <text x="115" y="202" font-size="38" text-anchor="middle" fill="#ffd34d" font-weight="bold">§</text>
    <path d="M66,140 L24,214 L52,226 L84,162Z M164,140 L206,214 L178,226 L146,162Z" fill="#1a2840" stroke="#0c1424" stroke-width="3.5"/>`,
  librarian: `<path d="M115,24 C68,24 50,72 54,122 L44,234 L186,234 L176,122 C180,72 162,24 115,24Z" fill="#571f14" stroke="#2a0d06" stroke-width="4"/>
    <circle cx="115" cy="90" r="37" fill="#e8b98a" stroke="#7d4a22" stroke-width="3"/>
    <path d="M78,86 Q115,40 152,86 L152,62 Q115,24 78,62Z" fill="#331204"/>
    <circle cx="99" cy="90" r="11" fill="none" stroke="#ffd34d" stroke-width="3.5"/><circle cx="131" cy="90" r="11" fill="none" stroke="#ffd34d" stroke-width="3.5"/>
    <circle cx="99" cy="90" r="4" fill="#331204"/><circle cx="131" cy="90" r="4" fill="#331204"/>
    <path d="M62,168 Q115,146 168,168 L168,214 Q115,192 62,214Z" fill="#fdf3d8" stroke="#6b4a1e" stroke-width="3.5"/>
    <path d="M115,157 L115,203" stroke="#6b4a1e" stroke-width="3"/>
    <path d="M74,176 Q94,168 106,174 M124,174 Q140,168 156,176" stroke="#b83a10" stroke-width="3.5" fill="none"/>
    <ellipse cx="52" cy="120" rx="13" ry="22" fill="url(#flameCore)"/><ellipse cx="178" cy="120" rx="13" ry="22" fill="url(#flameCore)"/>`,
  archivist: `<path d="M115,18 C62,18 40,72 46,128 L34,240 L196,240 L184,128 C190,72 168,18 115,18Z" fill="url(#darkRobe)" stroke="#0d0518" stroke-width="4"/>
    <ellipse cx="88" cy="94" rx="13" ry="19" fill="#ffb84d"/><ellipse cx="142" cy="94" rx="13" ry="19" fill="#ffb84d"/>
    <ellipse cx="88" cy="98" rx="6" ry="10" fill="#331a04"/><ellipse cx="142" cy="98" rx="6" ry="10" fill="#331a04"/>
    <path d="M88,140 Q115,124 142,140" stroke="#c79bff" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M115,18 L128,-2 L142,18Z" fill="#e85d04" transform="translate(-14,10)"/>
    <path d="M58,182 Q115,158 172,182 L172,230 Q115,206 58,230Z" fill="#fdf3d8" stroke="#6b4a1e" stroke-width="4"/>
    <path d="M115,170 L115,218" stroke="#6b4a1e" stroke-width="3.5"/>
    <path d="M72,192 Q92,182 106,188 M124,188 Q142,182 158,192" stroke="#8a5a1e" stroke-width="3.5" fill="none"/>
    <circle cx="40" cy="150" r="17" fill="url(#flameCore)"/><circle cx="190" cy="150" r="17" fill="url(#flameCore)"/>
    <path d="M70,240 L84,196 M160,240 L146,196" stroke="#0d0518" stroke-width="5"/>`,
};
export function enemySVG(art, h = 240) {
  return `<svg width="${h * 0.96}" height="${h}" viewBox="0 0 230 250">${DEFS}${shadow(115, 240, 86)}${ENEMY_ART[art] || ENEMY_ART.knight}</svg>`;
}

const ICONS = {
  flame:'<path d="M50,8 C68,30 72,44 64,58 C57,70 42,72 34,61 C26,50 34,34 44,22 C44,32 48,36 52,38 C50,28 50,18 50,8Z" fill="#ffd98a"/>',
  shield:'<path d="M50,8 L82,20 L82,46 C82,68 68,82 50,92 C32,82 18,68 18,46 L18,20Z" fill="#bfe3ff"/><path d="M50,18 L72,26 L72,46 C72,62 62,72 50,80 C38,72 28,62 28,46 L28,26Z" fill="#5aa7e8"/>',
  quill:'<path d="M78,10 C46,16 26,42 22,78 L16,92 L30,86 C62,80 80,48 78,10Z" fill="#fdf3d8"/><path d="M72,20 C52,40 36,62 26,84" stroke="#b8860b" stroke-width="4" fill="none"/>',
  drop:'<path d="M50,8 C66,32 74,46 74,60 C74,78 63,90 50,90 C37,90 26,78 26,60 C26,46 34,32 50,8Z" fill="#8fe86a"/><ellipse cx="40" cy="62" rx="7" ry="12" fill="rgba(255,255,255,.65)"/>',
  eye:'<path d="M6,50 Q50,12 94,50 Q50,88 6,50Z" fill="#fdf3d8"/><circle cx="50" cy="50" r="17" fill="#7d3cc9"/><circle cx="50" cy="50" r="8" fill="#1c0d33"/>',
  book:'<path d="M50,24 C38,14 22,12 12,16 L12,84 C22,80 38,82 50,90 C62,82 78,80 88,84 L88,16 C78,12 62,14 50,24Z" fill="#e8734a"/><path d="M50,24 L50,90" stroke="#7d2c10" stroke-width="4"/>',
  wave:'<path d="M6,34 Q22,18 38,34 T70,34 T102,34" stroke="#7fd4ff" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M6,62 Q22,46 38,62 T70,62 T102,62" stroke="#3d9be8" stroke-width="9" fill="none" stroke-linecap="round"/>',
  sun:'<circle cx="50" cy="50" r="19" fill="#ffd34d"/><g stroke="#ffb84d" stroke-width="7" stroke-linecap="round"><path d="M50,8 L50,22 M50,78 L50,92 M8,50 L22,50 M78,50 L92,50 M20,20 L30,30 M70,70 L80,80 M80,20 L70,30 M30,70 L20,80"/></g>',
  bell:'<path d="M50,14 C68,14 78,30 78,52 L84,72 L16,72 L22,52 C22,30 32,14 50,14Z" fill="#ffd34d"/><circle cx="50" cy="82" r="9" fill="#b8860b"/>',
  seal:'<circle cx="50" cy="50" r="34" fill="#c0392b"/><circle cx="50" cy="50" r="25" fill="none" stroke="#ffd9a0" stroke-width="3.5"/><text x="50" y="63" font-size="34" text-anchor="middle" fill="#ffd9a0" font-weight="bold">E</text>',
};
export function cardArtSVG(icon, hue) {
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
  <defs><linearGradient id="cg${hue}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="hsl(${hue},72%,34%)"/><stop offset="1" stop-color="hsl(${hue},80%,14%)"/></linearGradient></defs>
  <rect width="100" height="100" fill="url(#cg${hue})"/>
  <circle cx="50" cy="50" r="42" fill="rgba(255,255,255,.13)"/>
  <g transform="translate(14,14) scale(.72)">${ICONS[icon] || ICONS.flame}</g></svg>`;
}

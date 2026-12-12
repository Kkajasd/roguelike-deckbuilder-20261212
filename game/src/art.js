// art.js — all artwork is hand-drawn inline SVG: Wren the ledger-keeper,
// the archive's creatures, and the little emblem on every card. No image
// files, nothing borrowed — shapes and palettes invented for this game.

const CARD_ART = {
  flame: '<path d="M50 8 C62 30 84 42 84 66 a34 30 0 1 1 -68 0 C16 46 34 34 40 20 C44 30 50 34 54 34 C50 24 48 16 50 8 Z" fill="#ff9a3d"/><path d="M50 44 C58 56 66 60 66 72 a16 14 0 1 1 -32 0 C34 60 44 54 50 44 Z" fill="#ffd9a0"/>',
  shield: '<path d="M50 8 L84 20 V48 C84 74 68 88 50 96 C32 88 16 74 16 48 V20 Z" fill="#5cc9d6"/><path d="M50 20 L72 28 V48 C72 66 62 77 50 83 C38 77 28 66 28 48 V28 Z" fill="#14424e"/>',
  quill: '<path d="M78 10 C50 16 26 44 20 84 L14 92 L24 88 C62 82 86 52 86 16 C86 12 82 9 78 10 Z" fill="#f3e9d2"/><path d="M24 84 C40 56 58 36 80 20" stroke="#8a6a3e" stroke-width="4" fill="none"/>',
  drop: '<path d="M50 6 C60 28 80 44 80 66 a30 28 0 1 1 -60 0 C20 44 40 28 50 6 Z" fill="#7ed957"/><circle cx="40" cy="66" r="7" fill="#d9ffb0"/>',
  eye: '<path d="M6 50 C26 24 74 24 94 50 C74 76 26 76 6 50 Z" fill="#f3e9d2"/><circle cx="50" cy="50" r="17" fill="#7a4a9e"/><circle cx="50" cy="50" r="7" fill="#170f2b"/>',
  book: '<path d="M50 22 C38 12 20 10 10 14 V84 C20 80 38 82 50 90 C62 82 80 80 90 84 V14 C80 10 62 12 50 22 Z" fill="#c94f2e"/><path d="M50 22 V90" stroke="#7a2c14" stroke-width="4"/><path d="M20 28 C30 25 40 27 44 31 M56 31 C62 27 72 25 80 28" stroke="#ffd9a0" stroke-width="4" fill="none"/>',
  thorn: '<path d="M50 94 C46 64 46 36 52 8" stroke="#5c9e3e" stroke-width="7" fill="none"/><path d="M50 62 L24 44 L48 40 Z M51 40 L78 22 L53 20 Z M50 82 L26 70 L49 66 Z" fill="#8fe3a8"/>',
  sun: '<circle cx="50" cy="50" r="22" fill="#ffc46b"/><g stroke="#ff9a3d" stroke-width="7" stroke-linecap="round"><path d="M50 6 V20 M50 80 V94 M6 50 H20 M80 50 H94 M19 19 L29 29 M71 71 L81 81 M81 19 L71 29 M29 71 L19 81"/></g>',
  moon: '<path d="M68 8 A42 42 0 1 0 68 92 A34 34 0 1 1 68 8 Z" fill="#e8dcff"/><circle cx="76" cy="26" r="5" fill="#ffd9a0"/><circle cx="86" cy="48" r="4" fill="#ffd9a0"/>',
  bell: '<path d="M50 12 a30 30 0 0 1 30 30 C80 62 88 70 92 76 H8 C12 70 20 62 20 42 a30 30 0 0 1 30 -30 Z" fill="#ffc46b"/><circle cx="50" cy="86" r="8" fill="#c9851e"/>',
  wave: '<path d="M4 38 C20 20 36 56 52 38 C68 20 84 56 98 38" stroke="#5cc9d6" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M4 66 C20 48 36 84 52 66 C68 48 84 84 98 66" stroke="#2e7a8a" stroke-width="8" fill="none" stroke-linecap="round"/>',
};

export function cardArtSvg(key) {
  return `<svg viewBox="0 0 100 100" width="62" height="62" aria-hidden="true">${CARD_ART[key] || CARD_ART.book}</svg>`;
}

// One creature builder, many silhouettes: horns, wings, coils, shells and
// crowns switch by shape so each enemy reads differently at a glance.
export function enemySvg(enemy, size = 196) {
  const { shape, body, accent } = enemy;
  const eyes = (x1, x2, y, r = 7) =>
    `<circle cx="${x1}" cy="${y}" r="${r}" fill="#fff3da"/><circle cx="${x2}" cy="${y}" r="${r}" fill="#fff3da"/>` +
    `<circle cx="${x1}" cy="${y + 1}" r="${r * 0.45}" fill="#170f2b"/><circle cx="${x2}" cy="${y + 1}" r="${r * 0.45}" fill="#170f2b"/>` +
    `<path d="M${x1 - 13} ${y - 15} L${x1 + 11} ${y - 8} M${x2 + 13} ${y - 15} L${x2 - 11} ${y - 8}" stroke="#170f2b" stroke-width="5" stroke-linecap="round"/>`;
  const fangs = (y) => `<path d="M78 ${y} l7 14 l7 -14 M108 ${y} l7 14 l7 -14" fill="#fff3da"/>`;
  let inner = '';
  if (shape === 'imp') {
    inner = `<path d="M58 44 C40 20 30 14 18 16 C30 30 36 46 38 60 Z M142 44 C160 20 170 14 182 16 C170 30 164 46 162 60 Z" fill="${accent}"/>
      <ellipse cx="100" cy="112" rx="56" ry="64" fill="${body}"/><ellipse cx="100" cy="138" rx="34" ry="38" fill="${accent}" opacity=".55"/>
      <path d="M46 118 C22 128 14 148 20 164 M154 118 C178 128 186 148 180 164" stroke="${body}" stroke-width="15" fill="none" stroke-linecap="round"/>
      ${eyes(80, 120, 92)}${fangs(122)}<path d="M100 30 C108 48 122 54 122 68 a22 20 0 1 1 -44 0 C78 54 94 46 100 30 Z" fill="#ffb066"/>`;
  } else if (shape === 'wraith') {
    inner = `<path d="M100 22 C142 22 162 58 160 104 L168 182 L138 158 L116 184 L98 156 L78 184 L58 158 L32 182 L40 104 C38 58 58 22 100 22 Z" fill="${body}" opacity=".94"/>
      <ellipse cx="100" cy="84" rx="34" ry="40" fill="#241a3d"/>${eyes(86, 114, 78, 8)}
      <ellipse cx="100" cy="112" rx="11" ry="16" fill="#0b0e1a"/>
      <path d="M42 118 C18 124 10 142 16 156 M158 118 C182 124 190 142 184 156" stroke="${body}" stroke-width="13" fill="none" stroke-linecap="round"/>
      <path d="M62 40 l10 16 M138 40 l-10 16" stroke="${accent}" stroke-width="5" stroke-linecap="round"/>`;
  } else if (shape === 'moth') {
    inner = `<ellipse cx="42" cy="86" rx="44" ry="62" fill="${accent}" opacity=".8" transform="rotate(-24 42 86)"/>
      <ellipse cx="158" cy="86" rx="44" ry="62" fill="${accent}" opacity=".8" transform="rotate(24 158 86)"/>
      <circle cx="40" cy="74" r="13" fill="${body}"/><circle cx="160" cy="74" r="13" fill="${body}"/>
      <ellipse cx="100" cy="112" rx="34" ry="68" fill="${body}"/>
      <path d="M86 48 C70 24 56 16 42 18 M114 48 C130 24 144 16 158 18" stroke="${body}" stroke-width="6" fill="none" stroke-linecap="round"/>
      ${eyes(87, 113, 76, 8)}${fangs(104)}`;
  } else if (shape === 'serpent') {
    inner = `<path d="M28 176 C70 140 130 186 168 146 C190 122 176 96 146 100 C118 104 116 76 138 58" stroke="${body}" stroke-width="34" fill="none" stroke-linecap="round"/>
      <path d="M28 176 C70 140 130 186 168 146" stroke="${accent}" stroke-width="8" fill="none" opacity=".6"/>
      <ellipse cx="146" cy="52" rx="34" ry="28" fill="${body}"/>${eyes(134, 160, 46, 6)}
      <path d="M172 60 l22 4 l-20 8 M194 64 l10 -8 M194 64 l12 6" stroke="#e85a7a" stroke-width="4" fill="none"/>
      ${fangs(70)}`;
  } else if (shape === 'golem') {
    inner = `<rect x="34" y="66" width="132" height="112" rx="16" fill="${body}"/>
      <rect x="46" y="82" width="108" height="16" rx="6" fill="${accent}"/><rect x="46" y="110" width="108" height="16" rx="6" fill="#8a2c2c"/>
      <rect x="46" y="138" width="108" height="16" rx="6" fill="#2e5c6b"/>
      <rect x="8" y="84" width="30" height="84" rx="13" fill="${body}"/><rect x="162" y="84" width="30" height="84" rx="13" fill="${body}"/>
      <rect x="64" y="24" width="72" height="48" rx="12" fill="${body}"/>${eyes(84, 116, 48, 7)}
      <rect x="82" y="62" width="36" height="6" rx="3" fill="#170f2b"/>`;
  } else if (shape === 'bat') {
    inner = `<path d="M78 84 C44 52 18 54 6 34 C10 66 4 84 -2 104 C22 96 34 110 44 126 C52 106 64 96 78 96 Z" fill="${body}"/>
      <path d="M122 84 C156 52 182 54 194 34 C190 66 196 84 202 104 C178 96 166 110 156 126 C148 106 136 96 122 96 Z" fill="${body}"/>
      <ellipse cx="100" cy="112" rx="36" ry="52" fill="${body}"/>
      <path d="M74 66 L64 34 L90 54 Z M126 66 L136 34 L110 54 Z" fill="${body}"/>
      ${eyes(86, 114, 96, 7)}${fangs(120)}<circle cx="100" cy="140" r="12" fill="${accent}" opacity=".7"/>`;
  } else if (shape === 'knight') {
    inner = `<path d="M56 178 L64 92 H136 L144 178 Z" fill="${body}"/>
      <rect x="88" y="104" width="24" height="52" rx="8" fill="${accent}"/>
      <path d="M62 92 C62 44 80 24 100 24 C120 24 138 44 138 92 Z" fill="#8a8f9e"/>
      <rect x="70" y="58" width="60" height="12" rx="6" fill="#170f2b"/>
      <circle cx="86" cy="64" r="4" fill="#ffb066"/><circle cx="114" cy="64" r="4" fill="#ffb066"/>
      <path d="M100 24 C104 6 118 2 130 8 C118 14 112 22 112 32 Z" fill="${accent}"/>
      <path d="M56 104 L22 150 M144 104 L176 62" stroke="${body}" stroke-width="16" stroke-linecap="round"/>
      <path d="M176 62 L192 22" stroke="#d9d2c2" stroke-width="8" stroke-linecap="round"/>`;
  } else if (shape === 'spider') {
    inner = `<g stroke="${body}" stroke-width="11" fill="none" stroke-linecap="round">
      <path d="M62 96 L18 66 L8 104"/><path d="M60 122 L14 122 L6 156"/><path d="M66 146 L30 178"/>
      <path d="M138 96 L182 66 L192 104"/><path d="M140 122 L186 122 L194 156"/><path d="M134 146 L170 178"/></g>
      <ellipse cx="100" cy="126" rx="52" ry="50" fill="${body}"/>
      <circle cx="100" cy="76" r="30" fill="${body}"/>${eyes(88, 112, 72, 7)}
      <circle cx="100" cy="126" r="18" fill="${accent}" opacity=".75"/>${fangs(92)}`;
  } else if (shape === 'hound') {
    inner = `<ellipse cx="96" cy="128" rx="62" ry="42" fill="${body}"/>
      <circle cx="152" cy="86" r="34" fill="${body}"/>
      <path d="M132 62 L122 30 L148 50 Z M168 60 L172 28 L186 54 Z" fill="${body}"/>
      <ellipse cx="180" cy="100" rx="20" ry="14" fill="${accent}"/>
      ${eyes(146, 168, 80, 6)}
      <path d="M40 112 C16 100 10 78 20 62" stroke="${body}" stroke-width="13" fill="none" stroke-linecap="round"/>
      <path d="M62 162 V186 M124 162 V186" stroke="${body}" stroke-width="15" stroke-linecap="round"/>
      <path d="M96 92 C104 76 118 72 118 60 a18 16 0 1 0 -36 0 C82 74 90 80 96 92 Z" fill="#ffb066"/>`;
  } else { // archivist, the boss: a towering hooded keeper of ash
    inner = `<path d="M100 8 C150 8 172 52 168 108 L182 192 L18 192 L32 108 C28 52 50 8 100 8 Z" fill="${body}"/>
      <ellipse cx="100" cy="76" rx="38" ry="46" fill="#170f2b"/>
      <circle cx="84" cy="70" r="13" fill="#ff8a3d" opacity=".28"/><circle cx="116" cy="70" r="13" fill="#ff8a3d" opacity=".28"/>
      <circle cx="84" cy="70" r="7" fill="#ffb066"/><circle cx="116" cy="70" r="7" fill="#ffb066"/>
      <path d="M78 104 C90 96 110 96 122 104" stroke="#ff8a3d" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M58 132 C76 122 92 124 100 132 C108 124 124 122 142 132 V168 C124 158 108 160 100 168 C92 160 76 158 58 168 Z" fill="#f3e9d2"/>
      <path d="M100 132 V168" stroke="#8a6a3e" stroke-width="4"/>
      <path d="M36 118 C12 128 6 150 14 166 M164 118 C188 128 194 150 186 166" stroke="${body}" stroke-width="16" fill="none" stroke-linecap="round"/>
      <path d="M100 8 C106 -6 124 -10 138 -2 C124 4 116 12 114 24 Z" fill="${accent}"/>
      <circle cx="52" cy="52" r="4" fill="#ffb066"/><circle cx="150" cy="44" r="5" fill="#ffc46b"/><circle cx="160" cy="96" r="4" fill="#ffb066"/>`;
  }
  return `<svg viewBox="0 0 200 200" width="${size}" height="${size}" aria-hidden="true">${inner}</svg>`;
}

// Wren, the ledger-keeper: teal hood, brass lantern, a deck under one arm.
export function wrenSvg(size = 196) {
  return `<svg viewBox="0 0 200 200" width="${size}" height="${size}" aria-hidden="true">
    <path d="M100 30 C138 30 154 66 150 112 L162 190 L38 190 L50 112 C46 66 62 30 100 30 Z" fill="#1e5c66"/>
    <path d="M100 30 C138 30 154 66 150 112 L162 190 L100 190 Z" fill="#17474f"/>
    <circle cx="100" cy="78" r="34" fill="#f2c99a"/>
    <path d="M64 74 C64 44 82 30 100 30 C118 30 136 44 136 74 C124 56 112 50 100 50 C88 50 76 56 64 74 Z" fill="#2e7a8a"/>
    <circle cx="87" cy="80" r="4.5" fill="#241a3d"/><circle cx="113" cy="80" r="4.5" fill="#241a3d"/>
    <path d="M88 98 C95 104 105 104 112 98" stroke="#8a4a2e" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="72" cy="92" r="6" fill="#e89a7a" opacity=".65"/><circle cx="128" cy="92" r="6" fill="#e89a7a" opacity=".65"/>
    <path d="M52 118 C30 128 22 148 30 164" stroke="#1e5c66" stroke-width="16" fill="none" stroke-linecap="round"/>
    <g><rect x="12" y="150" width="34" height="42" rx="6" fill="#3a2c14" stroke="#c9851e" stroke-width="3"/>
    <circle cx="29" cy="171" r="11" fill="#ffc46b"/><circle cx="29" cy="171" r="19" fill="#ffb066" opacity=".3"/></g>
    <path d="M148 118 C168 126 176 142 172 158" stroke="#1e5c66" stroke-width="16" fill="none" stroke-linecap="round"/>
    <g transform="rotate(14 160 156)"><rect x="140" y="132" width="40" height="54" rx="5" fill="#f7ead0" stroke="#8a6a3e" stroke-width="3"/>
    <path d="M160 142 C166 152 174 156 174 164 a14 12 0 1 1 -28 0 C146 156 155 151 160 142 Z" fill="#ff9a3d"/></g>
    <rect x="76" y="122" width="48" height="10" rx="5" fill="#c9851e"/>
  </svg>`;
}

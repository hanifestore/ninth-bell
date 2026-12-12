// Painted SVG art: the flooded tower interior behind every screen, the
// drowned keepers, the ringer, and the small scene on each chime-card.
// Layered shapes, gradients and rim light — no flat circles, no image files.

const KEEPER_LOOKS = {
  choirboy: { robe: '#3d5a6b', dark: '#22333d', skin: '#c9d6cf', accent: '#d8a441', head: 'hood', prop: 'handbell' },
  hound: { robe: '#4a4238', dark: '#2b251d', skin: '#8a7a63', accent: '#57b7d8', head: 'hound', prop: 'none' },
  wraith: { robe: '#5a4a72', dark: '#332842', skin: '#d8d2e8', accent: '#b9a7e8', head: 'veil', prop: 'ropes' },
  verger: { robe: '#5c5340', dark: '#38301f', skin: '#d9c9a8', accent: '#f4cf7d', head: 'cap', prop: 'polish' },
  fiend: { robe: '#6b3a2a', dark: '#3d2015', skin: '#e0a37c', accent: '#e0654f', head: 'horns', prop: 'clapper' },
  cantor: { robe: '#7a4a26', dark: '#472a12', skin: '#c98d5a', accent: '#e08a3c', head: 'hood', prop: 'hymnal' },
  mason: { robe: '#4c4c52', dark: '#2c2c31', skin: '#b8b4a6', accent: '#9fc6ba', head: 'cap', prop: 'hammer' },
  shepherd: { robe: '#2e5c4a', dark: '#18362a', skin: '#cfe0c9', accent: '#7ee8a2', head: 'hood', prop: 'staff' },
  accountant: { robe: '#31435c', dark: '#1a2636', skin: '#d3dbe6', accent: '#57b7d8', head: 'cap', prop: 'ledger' },
  gargoyle: { robe: '#5a5e66', dark: '#34373d', skin: '#9aa0a8', accent: '#d8a441', head: 'horns', prop: 'wings' },
  widow: { robe: '#2c2438', dark: '#171221', skin: '#e6dce8', accent: '#c4a7e8', head: 'veil', prop: 'handbell' },
  mother: { robe: '#6b4a2e', dark: '#3f2a16', skin: '#e0b98f', accent: '#f4cf7d', head: 'braids', prop: 'ropes' },
  abbot: { robe: '#274a44', dark: '#122b27', skin: '#cfe3d3', accent: '#d8a441', head: 'mitre', prop: 'staff' },
  'first-ringer': { robe: '#2a3d57', dark: '#14202f', skin: '#e8e2d2', accent: '#f7d98c', head: 'mitre', prop: 'greatbell' },
};

function headSvg(look, cx, cy, s) {
  const { skin, accent, dark } = look;
  const face = `<ellipse cx="${cx}" cy="${cy}" rx="${17 * s}" ry="${20 * s}" fill="${skin}"/>
    <ellipse cx="${cx - 6 * s}" cy="${cy - 2 * s}" rx="${2.6 * s}" ry="${3.6 * s}" fill="#10181c"/>
    <ellipse cx="${cx + 6 * s}" cy="${cy - 2 * s}" rx="${2.6 * s}" ry="${3.6 * s}" fill="#10181c"/>
    <path d="M ${cx - 5 * s} ${cy + 10 * s} Q ${cx} ${cy + 13 * s} ${cx + 5 * s} ${cy + 10 * s}" stroke="#4a3a2c" stroke-width="${1.8 * s}" fill="none"/>`;
  switch (look.head) {
    case 'hood': return `<path d="M ${cx - 24 * s} ${cy + 26 * s} Q ${cx - 26 * s} ${cy - 30 * s} ${cx} ${cy - 32 * s} Q ${cx + 26 * s} ${cy - 30 * s} ${cx + 24 * s} ${cy + 26 * s} L ${cx + 15 * s} ${cy + 26 * s} Q ${cx + 17 * s} ${cy - 18 * s} ${cx} ${cy - 20 * s} Q ${cx - 17 * s} ${cy - 18 * s} ${cx - 15 * s} ${cy + 26 * s} Z" fill="${dark}"/>${face}`;
    case 'veil': return `${face}<path d="M ${cx - 22 * s} ${cy - 24 * s} Q ${cx} ${cy - 38 * s} ${cx + 22 * s} ${cy - 24 * s} L ${cx + 26 * s} ${cy + 44 * s} Q ${cx} ${cy + 34 * s} ${cx - 26 * s} ${cy + 44 * s} Z" fill="${dark}" opacity="0.55"/>
      <circle cx="${cx}" cy="${cy - 28 * s}" r="${4 * s}" fill="${accent}"/>`;
    case 'cap': return `${face}<path d="M ${cx - 19 * s} ${cy - 12 * s} Q ${cx} ${cy - 30 * s} ${cx + 19 * s} ${cy - 12 * s} L ${cx + 21 * s} ${cy - 6 * s} L ${cx - 21 * s} ${cy - 6 * s} Z" fill="${dark}"/>
      <rect x="${cx - 3 * s}" y="${cy - 30 * s}" width="${6 * s}" height="${9 * s}" rx="${2 * s}" fill="${accent}"/>`;
    case 'horns': return `<path d="M ${cx - 14 * s} ${cy - 14 * s} Q ${cx - 30 * s} ${cy - 34 * s} ${cx - 34 * s} ${cy - 48 * s} Q ${cx - 20 * s} ${cy - 30 * s} ${cx - 8 * s} ${cy - 20 * s} Z" fill="${dark}"/>
      <path d="M ${cx + 14 * s} ${cy - 14 * s} Q ${cx + 30 * s} ${cy - 34 * s} ${cx + 34 * s} ${cy - 48 * s} Q ${cx + 20 * s} ${cy - 30 * s} ${cx + 8 * s} ${cy - 20 * s} Z" fill="${dark}"/>${face}`;
    case 'braids': return `${face}
      <path d="M ${cx - 18 * s} ${cy - 16 * s} q ${-8 * s} ${34 * s} ${-3 * s} ${58 * s}" stroke="${dark}" stroke-width="${7 * s}" fill="none" stroke-linecap="round"/>
      <path d="M ${cx + 18 * s} ${cy - 16 * s} q ${8 * s} ${34 * s} ${3 * s} ${58 * s}" stroke="${dark}" stroke-width="${7 * s}" fill="none" stroke-linecap="round"/>
      <path d="M ${cx - 19 * s} ${cy - 12 * s} Q ${cx} ${cy - 32 * s} ${cx + 19 * s} ${cy - 12 * s} Q ${cx} ${cy - 20 * s} ${cx - 19 * s} ${cy - 12 * s} Z" fill="${dark}"/>`;
    case 'mitre': return `${face}<path d="M ${cx - 18 * s} ${cy - 10 * s} L ${cx} ${cy - 58 * s} L ${cx + 18 * s} ${cy - 10 * s} Q ${cx} ${cy - 2 * s} ${cx - 18 * s} ${cy - 10 * s} Z" fill="${dark}" stroke="${accent}" stroke-width="${2 * s}"/>
      <circle cx="${cx}" cy="${cy - 30 * s}" r="${5 * s}" fill="${accent}"/>`;
    case 'hound': return `<path d="M ${cx - 26 * s} ${cy + 6 * s} Q ${cx - 30 * s} ${cy - 26 * s} ${cx - 8 * s} ${cy - 22 * s} L ${cx + 16 * s} ${cy - 16 * s} Q ${cx + 34 * s} ${cy - 4 * s} ${cx + 30 * s} ${cy + 10 * s} L ${cx + 8 * s} ${cy + 16 * s} Q ${cx - 16 * s} ${cy + 22 * s} ${cx - 26 * s} ${cy + 6 * s} Z" fill="${skin}"/>
      <path d="M ${cx - 20 * s} ${cy - 18 * s} L ${cx - 30 * s} ${cy - 40 * s} L ${cx - 6 * s} ${cy - 24 * s} Z" fill="${dark}"/>
      <circle cx="${cx + 8 * s}" cy="${cy - 8 * s}" r="${3.4 * s}" fill="#57b7d8"/>
      <path d="M ${cx + 30 * s} ${cy + 10 * s} l ${-14 * s} ${3 * s} l ${4 * s} ${7 * s} l ${6 * s} ${-6 * s} Z" fill="#e8e2d2"/>`;
    default: return face;
  }
}

function propSvg(look, cx, cy, s) {
  const { accent, dark } = look;
  switch (look.prop) {
    case 'handbell': return `<g transform="translate(${cx + 44 * s} ${cy + 34 * s})">
      <rect x="${-3 * s}" y="${-26 * s}" width="${6 * s}" height="${16 * s}" rx="${3 * s}" fill="${dark}"/>
      <path d="M ${-14 * s} ${8 * s} Q ${-13 * s} ${-12 * s} 0 ${-13 * s} Q ${13 * s} ${-12 * s} ${14 * s} ${8 * s} L ${17 * s} ${13 * s} L ${-17 * s} ${13 * s} Z" fill="${accent}"/>
      <circle cx="0" cy="${17 * s}" r="${4 * s}" fill="${dark}"/></g>`;
    case 'ropes': return `<g stroke="${accent}" stroke-width="${4.5 * s}" fill="none" opacity="0.9">
      <path d="M ${cx - 46 * s} ${cy + 6 * s} q ${-16 * s} ${44 * s} ${6 * s} ${78 * s}"/>
      <path d="M ${cx + 46 * s} ${cy + 6 * s} q ${16 * s} ${44 * s} ${-6 * s} ${78 * s}"/>
      <circle cx="${cx - 42 * s}" cy="${cy + 62 * s}" r="${13 * s}"/><circle cx="${cx + 42 * s}" cy="${cy + 62 * s}" r="${13 * s}"/></g>`;
    case 'staff': return `<g><rect x="${cx + 42 * s}" y="${cy - 58 * s}" width="${6 * s}" height="${150 * s}" rx="${3 * s}" fill="${dark}"/>
      <circle cx="${cx + 45 * s}" cy="${cy - 66 * s}" r="${10 * s}" fill="${accent}" opacity="0.95"/>
      <circle cx="${cx + 45 * s}" cy="${cy - 66 * s}" r="${17 * s}" fill="${accent}" opacity="0.22"/></g>`;
    case 'ledger': return `<g transform="translate(${cx} ${cy + 58 * s})">
      <path d="M 0 0 L ${-34 * s} ${-8 * s} L ${-34 * s} ${26 * s} L 0 ${34 * s} L ${34 * s} ${26 * s} L ${34 * s} ${-8 * s} Z" fill="#e8dcbb" stroke="${dark}" stroke-width="${2.5 * s}"/>
      <path d="M 0 0 L 0 ${34 * s}" stroke="${dark}" stroke-width="${2 * s}"/>
      <g stroke="#7c6a4a" stroke-width="${2 * s}"><path d="M ${-27 * s} ${2 * s} h ${19 * s} M ${-27 * s} ${11 * s} h ${19 * s} M ${8 * s} ${2 * s} h ${19 * s} M ${8 * s} ${11 * s} h ${19 * s}"/></g></g>`;
    case 'hymnal': return `<g transform="translate(${cx - 40 * s} ${cy + 52 * s}) rotate(-8)">
      <rect x="${-20 * s}" y="${-26 * s}" width="${40 * s}" height="${52 * s}" rx="${4 * s}" fill="${dark}"/>
      <rect x="${-15 * s}" y="${-21 * s}" width="${30 * s}" height="${42 * s}" fill="#e8dcbb"/>
      <path d="M ${-9 * s} ${-12 * s} h ${18 * s} M ${-9 * s} ${-3 * s} h ${18 * s} M ${-9 * s} ${6 * s} h ${12 * s}" stroke="#7c6a4a" stroke-width="${2.4 * s}"/></g>`;
    case 'hammer': return `<g transform="translate(${cx + 48 * s} ${cy + 26 * s}) rotate(24)">
      <rect x="${-4 * s}" y="${-6 * s}" width="${8 * s}" height="${64 * s}" rx="${3 * s}" fill="#6b4a2e"/>
      <rect x="${-24 * s}" y="${-26 * s}" width="${48 * s}" height="${24 * s}" rx="${5 * s}" fill="#8a8f96"/></g>`;
    case 'clapper': return `<g><path d="M ${cx + 40 * s} ${cy + 10 * s} q ${22 * s} ${26 * s} ${10 * s} ${52 * s}" stroke="${dark}" stroke-width="${5 * s}" fill="none"/>
      <circle cx="${cx + 50 * s}" cy="${cy + 68 * s}" r="${13 * s}" fill="${accent}"/></g>`;
    case 'polish': return `<g transform="translate(${cx + 44 * s} ${cy + 40 * s})">
      <circle r="${17 * s}" fill="${accent}"/><path d="M ${-17 * s} ${10 * s} h ${34 * s} l ${4 * s} ${8 * s} h ${-42 * s} Z" fill="${accent}"/>
      <path d="M ${-8 * s} ${-12 * s} q ${6 * s} ${-6 * s} ${13 * s} ${-3 * s}" stroke="#fff3cf" stroke-width="${3.4 * s}" fill="none"/></g>`;
    case 'wings': return `<g fill="${dark}" opacity="0.92">
      <path d="M ${cx - 30 * s} ${cy + 16 * s} Q ${cx - 96 * s} ${cy - 52 * s} ${cx - 88 * s} ${cy + 30 * s} Q ${cx - 66 * s} ${cy + 8 * s} ${cx - 60 * s} ${cy + 52 * s} Q ${cx - 44 * s} ${cy + 30 * s} ${cx - 30 * s} ${cy + 58 * s} Z"/>
      <path d="M ${cx + 30 * s} ${cy + 16 * s} Q ${cx + 96 * s} ${cy - 52 * s} ${cx + 88 * s} ${cy + 30 * s} Q ${cx + 66 * s} ${cy + 8 * s} ${cx + 60 * s} ${cy + 52 * s} Q ${cx + 44 * s} ${cy + 30 * s} ${cx + 30 * s} ${cy + 58 * s} Z"/></g>`;
    case 'greatbell': return `<g>
      <path d="M ${cx - 78 * s} ${cy - 96 * s} h ${156 * s}" stroke="${dark}" stroke-width="${10 * s}"/>
      <path d="M ${cx - 52 * s} ${cy + 6 * s} Q ${cx - 48 * s} ${cy - 88 * s} ${cx} ${cy - 92 * s} Q ${cx + 48 * s} ${cy - 88 * s} ${cx + 52 * s} ${cy + 6 * s} L ${cx + 62 * s} ${cy + 20 * s} L ${cx - 62 * s} ${cy + 20 * s} Z" fill="${accent}" opacity="0.16"/>
      <path d="M ${cx - 52 * s} ${cy + 6 * s} Q ${cx - 48 * s} ${cy - 88 * s} ${cx} ${cy - 92 * s} Q ${cx + 48 * s} ${cy - 88 * s} ${cx + 52 * s} ${cy + 6 * s}" stroke="${accent}" stroke-width="${3 * s}" fill="none" opacity="0.75"/></g>`;
    default: return '';
  }
}

// One drowned keeper, painted: layered robe with folds, rope belt, arms,
// distinct head and prop, standing in floodwater with a reflection.
export function keeperArt(artId, boss = false) {
  const look = KEEPER_LOOKS[artId] || KEEPER_LOOKS.choirboy;
  const s = boss ? 1.22 : 1;
  const cx = 120; const headY = 74;
  const gid = `robe-${artId}`;
  return `<svg viewBox="0 0 240 252" role="img" aria-label="${artId}">
  <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${look.robe}"/><stop offset="1" stop-color="${look.dark}"/>
  </linearGradient></defs>
  <ellipse cx="${cx}" cy="240" rx="76" ry="10" fill="#03100e" opacity="0.55"/>
  <ellipse cx="${cx}" cy="238" rx="58" ry="7" fill="none" stroke="#57b7d8" stroke-width="1.6" opacity="0.5"/>
  <ellipse cx="${cx}" cy="240" rx="84" ry="9" fill="none" stroke="#57b7d8" stroke-width="1.2" opacity="0.3"/>
  ${look.prop === 'wings' || look.prop === 'greatbell' ? propSvg(look, cx, headY, s) : ''}
  <path d="M ${cx - 34 * s} ${headY + 30 * s} Q ${cx} ${headY + 16 * s} ${cx + 34 * s} ${headY + 30 * s}
           L ${cx + 56 * s} 238 Q ${cx} 226 ${cx - 56 * s} 238 Z" fill="url(#${gid})"/>
  <path d="M ${cx - 34 * s} ${headY + 30 * s} Q ${cx - 52 * s} ${headY + 96 * s} ${cx - 44 * s} ${headY + 128 * s}
           L ${cx - 26 * s} ${headY + 132 * s} Q ${cx - 30 * s} ${headY + 84 * s} ${cx - 22 * s} ${headY + 44 * s} Z" fill="${look.dark}"/>
  <path d="M ${cx + 34 * s} ${headY + 30 * s} Q ${cx + 52 * s} ${headY + 96 * s} ${cx + 44 * s} ${headY + 128 * s}
           L ${cx + 26 * s} ${headY + 132 * s} Q ${cx + 30 * s} ${headY + 84 * s} ${cx + 22 * s} ${headY + 44 * s} Z" fill="${look.dark}"/>
  <g stroke="${look.dark}" stroke-width="3" opacity="0.55" fill="none">
    <path d="M ${cx - 16 * s} ${headY + 52 * s} Q ${cx - 22 * s} 170 ${cx - 26 * s} 232"/>
    <path d="M ${cx + 16 * s} ${headY + 52 * s} Q ${cx + 22 * s} 170 ${cx + 26 * s} 232"/>
    <path d="M ${cx} ${headY + 56 * s} L ${cx} 230"/>
  </g>
  <path d="M ${cx - 36 * s} ${headY + 84 * s} Q ${cx} ${headY + 94 * s} ${cx + 36 * s} ${headY + 84 * s}" stroke="${look.accent}" stroke-width="5" fill="none"/>
  <circle cx="${cx}" cy="${headY + 92 * s}" r="6" fill="${look.accent}"/>
  <path d="M ${cx - 40 * s} 216 Q ${cx} 206 ${cx + 40 * s} 216 L ${cx + 46 * s} 238 Q ${cx} 228 ${cx - 46 * s} 238 Z" fill="#0d3a44" opacity="0.65"/>
  ${headSvg(look, cx, headY, s)}
  ${look.prop !== 'wings' && look.prop !== 'greatbell' ? propSvg(look, cx, headY, s) : ''}
  </svg>`;
}

// The ringer: oilskin coat, rope over one shoulder, handbell raised.
export function ringerArt() {
  return `<svg viewBox="0 0 240 252" role="img" aria-label="The ringer">
  <defs><linearGradient id="ringer-coat" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#8a5a26"/><stop offset="1" stop-color="#4a2f10"/>
  </linearGradient></defs>
  <ellipse cx="120" cy="240" rx="72" ry="10" fill="#03100e" opacity="0.55"/>
  <ellipse cx="120" cy="238" rx="54" ry="7" fill="none" stroke="#57b7d8" stroke-width="1.6" opacity="0.5"/>
  <path d="M 86 104 Q 120 90 154 104 L 172 238 Q 120 226 68 238 Z" fill="url(#ringer-coat)"/>
  <path d="M 86 104 Q 66 150 74 186 L 94 190 Q 90 146 98 118 Z" fill="#3a2408"/>
  <path d="M 154 104 Q 186 84 196 44 L 178 34 Q 162 72 142 92 Z" fill="#3a2408"/>
  <g transform="translate(200 30)">
    <rect x="-3" y="-24" width="6" height="15" rx="3" fill="#2c1c02"/>
    <path d="M -15 10 Q -14 -12 0 -13 Q 14 -12 15 10 L 18 15 L -18 15 Z" fill="#f4cf7d"/>
    <circle cx="0" cy="19" r="4.5" fill="#7c5a14"/>
    <path d="M -26 -2 a 27 27 0 0 1 8 -16 M 26 -2 a 27 27 0 0 0 -8 -16" stroke="#f7d98c" stroke-width="3" fill="none" opacity="0.85"/>
  </g>
  <path d="M 92 116 Q 128 150 150 196" stroke="#d8c9a0" stroke-width="7" fill="none" stroke-linecap="round"/>
  <circle cx="152" cy="202" r="13" fill="none" stroke="#d8c9a0" stroke-width="5"/>
  <path d="M 88 158 Q 120 168 152 158" stroke="#2c1c02" stroke-width="6" fill="none"/>
  <rect x="112" y="158" width="16" height="12" rx="2" fill="#d8a441"/>
  <g stroke="#2c1c02" stroke-width="3" opacity="0.5" fill="none">
    <path d="M 104 126 Q 98 180 94 232"/><path d="M 136 126 Q 142 180 146 232"/>
  </g>
  <ellipse cx="120" cy="74" rx="18" ry="21" fill="#e8c39a"/>
  <path d="M 96 66 Q 98 34 120 32 Q 142 34 144 66 L 152 72 Q 120 60 88 72 Z" fill="#274a44"/>
  <rect x="114" y="24" width="12" height="12" rx="3" fill="#d8a441"/>
  <ellipse cx="113" cy="72" rx="2.8" ry="3.8" fill="#10181c"/>
  <ellipse cx="127" cy="72" rx="2.8" ry="3.8" fill="#10181c"/>
  <path d="M 114 86 Q 120 89 126 86" stroke="#7c4a2c" stroke-width="2" fill="none"/>
  <path d="M 80 216 Q 120 206 160 216 L 166 238 Q 120 228 74 238 Z" fill="#0d3a44" opacity="0.65"/>
  </svg>`;
}

function hangingBell(x, y, s, tone, opacity = 1) {
  return `<g opacity="${opacity}">
    <path d="M ${x} 0 L ${x} ${y}" stroke="#0a1a18" stroke-width="${3.4 * s}"/>
    <path d="M ${x - 34 * s} ${y + 52 * s} Q ${x - 30 * s} ${y} ${x} ${y - 4 * s} Q ${x + 30 * s} ${y} ${x + 34 * s} ${y + 52 * s}
             L ${x + 40 * s} ${y + 62 * s} L ${x - 40 * s} ${y + 62 * s} Z" fill="${tone}"/>
    <path d="M ${x - 20 * s} ${y + 8 * s} Q ${x - 24 * s} ${y + 34 * s} ${x - 22 * s} ${y + 50 * s}" stroke="#ffe9ad" stroke-width="${4 * s}" fill="none" opacity="0.5"/>
    <circle cx="${x}" cy="${y + 70 * s}" r="${6 * s}" fill="#0a1a18"/>
  </g>`;
}

// The tower interior behind every screen: arched windows with moonlight,
// hanging bells at three depths, pillars, and the flood across the floor.
export function towerScene(floodPct = 0.35) {
  const waterY = 800 - 60 - floodPct * 130;
  let ripples = '';
  for (let i = 0; i < 26; i += 1) {
    const x = 40 + ((i * 173) % 1200);
    const y = waterY + 14 + ((i * 37) % Math.max(30, 780 - waterY));
    ripples += `<path d="M ${x} ${y} q 16 -5 32 0" stroke="#57b7d8" stroke-width="1.6" fill="none" opacity="${0.14 + (i % 4) * 0.07}"/>`;
  }
  let windows = '';
  for (const x of [150, 420, 700, 980, 1180]) {
    windows += `<g>
      <path d="M ${x - 52} 330 L ${x - 52} 150 Q ${x} 84 ${x + 52} 150 L ${x + 52} 330 Z" fill="#0e3d3a"/>
      <path d="M ${x - 42} 322 L ${x - 42} 156 Q ${x} 100 ${x + 42} 156 L ${x + 42} 322 Z" fill="#164f4a"/>
      <circle cx="${x + 14}" cy="158" r="12" fill="#e8f2e2" opacity="0.55"/>
      <path d="M ${x} 108 L ${x} 322 M ${x - 42} 216 L ${x + 42} 216" stroke="#0a2e2c" stroke-width="7"/>
      <path d="M ${x - 42} 322 L ${x + 90} 640 L ${x + 170} 640 L ${x + 42} 322 Z" fill="#cfe8d8" opacity="0.05"/>
    </g>`;
  }
  let pillars = '';
  for (const x of [28, 296, 560, 848, 1112, 1246]) {
    pillars += `<g><rect x="${x - 17}" y="60" width="34" height="660" fill="#08211f"/>
      <rect x="${x - 17}" y="60" width="9" height="660" fill="#0f3833"/>
      <rect x="${x - 24}" y="118" width="48" height="16" fill="#0a2e2c"/>
      <rect x="${x - 24}" y="560" width="48" height="16" fill="#0a2e2c"/></g>`;
  }
  return `<svg viewBox="0 0 1280 800" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="tower-wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0d3532"/><stop offset="0.55" stop-color="#082623"/><stop offset="1" stop-color="#04150f"/>
    </linearGradient>
    <linearGradient id="flood-water" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#14586e" stop-opacity="0.88"/><stop offset="1" stop-color="#062a38" stop-opacity="0.97"/>
    </linearGradient>
  </defs>
  <rect width="1280" height="800" fill="url(#tower-wall)"/>
  ${windows}
  <path d="M 0 96 Q 320 30 640 78 Q 960 30 1280 96 L 1280 0 L 0 0 Z" fill="#051614"/>
  ${hangingBell(238, 66, 0.62, '#7c5a14', 0.75)}
  ${hangingBell(640, 40, 1.05, '#9a6d16', 0.95)}
  ${hangingBell(1052, 74, 0.55, '#7c5a14', 0.7)}
  ${hangingBell(452, 120, 0.4, '#5e430e', 0.55)}
  ${hangingBell(858, 116, 0.44, '#5e430e', 0.55)}
  ${pillars}
  <rect x="0" y="${waterY}" width="1280" height="${800 - waterY}" fill="url(#flood-water)"/>
  <path d="M 0 ${waterY} Q 160 ${waterY - 7} 320 ${waterY} T 640 ${waterY} T 960 ${waterY} T 1280 ${waterY}"
        stroke="#8fd4ea" stroke-width="2.4" fill="none" opacity="0.65"/>
  ${ripples}
  <g opacity="0.5"><ellipse cx="640" cy="${waterY + 46}" rx="120" ry="9" fill="#f4cf7d" opacity="0.16"/>
  <ellipse cx="238" cy="${waterY + 30}" rx="66" ry="7" fill="#f4cf7d" opacity="0.12"/>
  <ellipse cx="1052" cy="${waterY + 34}" rx="58" ry="7" fill="#f4cf7d" opacity="0.12"/></g>
  </svg>`;
}

// The small painted scene on a chime-card, by type and pitch.
export function cardArt(def) {
  const sky = { low: ['#3a2a56', '#1d1430'], mid: ['#14532d', '#07211f'], high: ['#8a6414', '#3a2703'] }[def.pitch];
  const gid = `card-${def.id}`;
  let subject = '';
  if (def.type === 'strike') {
    subject = `<g transform="rotate(14 70 52)">
      <path d="M 70 6 L 70 26" stroke="#2c1c02" stroke-width="4"/>
      <path d="M 42 74 Q 46 30 70 28 Q 94 30 98 74 L 104 82 L 36 82 Z" fill="#d8a441"/>
      <path d="M 54 38 Q 50 58 52 72" stroke="#ffe9ad" stroke-width="5" fill="none" opacity="0.7"/>
      <circle cx="70" cy="90" r="6" fill="#2c1c02"/></g>
      <path d="M 14 34 a 62 62 0 0 1 20 -18 M 126 34 a 62 62 0 0 0 -20 -18" stroke="#ffe9ad" stroke-width="3.4" fill="none" opacity="0.8"/>`;
  } else if (def.type === 'brace') {
    subject = `<path d="M 70 12 L 104 26 L 104 56 Q 104 84 70 96 Q 36 84 36 56 L 36 26 Z" fill="#57b7d8" opacity="0.9"/>
      <path d="M 70 20 L 96 31 L 96 55 Q 96 77 70 87 Q 44 77 44 55 L 44 31 Z" fill="#14586e"/>
      <path d="M 52 62 Q 54 38 70 36 Q 86 38 88 62 L 92 68 L 48 68 Z" fill="#f4cf7d"/>
      <circle cx="70" cy="73" r="4.6" fill="#7c5a14"/>`;
  } else if (def.type === 'rite') {
    subject = `<rect x="34" y="78" width="72" height="10" rx="3" fill="#2c1c02"/>
      <rect x="62" y="44" width="16" height="34" rx="3" fill="#e8dcbb"/>
      <path d="M 70 20 Q 80 32 70 42 Q 60 32 70 20 Z" fill="#f4a441"/>
      <path d="M 70 28 Q 75 35 70 40 Q 65 35 70 28 Z" fill="#ffe9ad"/>
      <circle cx="70" cy="34" r="26" fill="#f4cf7d" opacity="0.16"/>
      <path d="M 30 84 q 8 -6 16 0 M 94 84 q 8 -6 16 0" stroke="#57b7d8" stroke-width="2.6" fill="none"/>`;
  } else {
    subject = `<path d="M 46 4 Q 52 44 44 84" stroke="#d8c9a0" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M 94 4 Q 88 44 96 84" stroke="#d8c9a0" stroke-width="6" fill="none" stroke-linecap="round"/>
      <g fill="#ffe9ad"><circle cx="70" cy="34" r="7"/><rect x="75" y="12" width="4" height="24"/>
      <circle cx="52" cy="62" r="5.4"/><rect x="56" y="44" width="3.4" height="19"/>
      <circle cx="90" cy="66" r="5.4"/><rect x="94" y="48" width="3.4" height="19"/></g>`;
  }
  return `<svg viewBox="0 0 140 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/>
  </linearGradient></defs>
  <rect width="140" height="100" fill="url(#${gid})"/>
  <path d="M 0 88 Q 35 82 70 88 T 140 88 L 140 100 L 0 100 Z" fill="#0d3a44" opacity="0.8"/>
  ${subject}</svg>`;
}

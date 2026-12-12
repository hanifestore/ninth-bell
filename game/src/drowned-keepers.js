// The 14 drowned keepers who still ring the flooded tower, and the intents
// they telegraph. Intent kinds: hit (damage, optional hits), guard (block),
// hex (weak/brine on the ringer), swell (gain Fervor), flood (raise water).

export const KEEPERS = [
  { id: 'silt-choirboy', name: 'Silt Choirboy', hp: 34, tier: 'normal', art: 'choirboy',
    blurb: 'Sings the low notes through a mouthful of river.',
    intents: [{ kind: 'hit', dmg: 6 }, { kind: 'hit', dmg: 4, hits: 2 }, { kind: 'guard', block: 8 }] },
  { id: 'brine-hound', name: 'Brine Hound', hp: 30, tier: 'normal', art: 'hound',
    blurb: 'It fetches whatever the flood takes.',
    intents: [{ kind: 'hit', dmg: 7 }, { kind: 'hex', brine: 2, label: 'Brine bite' }, { kind: 'hit', dmg: 10 }] },
  { id: 'rope-wraith', name: 'Rope Wraith', hp: 38, tier: 'normal', art: 'wraith',
    blurb: 'Every rope in the tower ends in its hands.',
    intents: [{ kind: 'hex', weak: 2, label: 'Slackens your arms' }, { kind: 'hit', dmg: 8 }, { kind: 'hit', dmg: 5, hits: 2 }] },
  { id: 'pale-verger', name: 'Pale Verger', hp: 44, tier: 'normal', art: 'verger',
    blurb: 'Still polishing bells nobody will hear.',
    intents: [{ kind: 'guard', block: 10 }, { kind: 'hit', dmg: 9 }, { kind: 'swell', str: 2 }] },
  { id: 'clapper-fiend', name: 'Clapper Fiend', hp: 40, tier: 'normal', art: 'fiend',
    blurb: 'It lives inside the third bell and hates the quiet.',
    intents: [{ kind: 'hit', dmg: 4, hits: 3 }, { kind: 'hit', dmg: 11 }, { kind: 'hex', weak: 1, brine: 1, label: 'Sour chime' }] },
  { id: 'rust-cantor', name: 'Rust Cantor', hp: 48, tier: 'normal', art: 'cantor',
    blurb: 'His hymns come out orange.',
    intents: [{ kind: 'swell', str: 2 }, { kind: 'hit', dmg: 10 }, { kind: 'guard', block: 12 }] },
  { id: 'drowned-mason', name: 'Drowned Mason', hp: 56, tier: 'normal', art: 'mason',
    blurb: 'He built the floodgate. He is still holding it shut.',
    intents: [{ kind: 'guard', block: 14 }, { kind: 'hit', dmg: 12 }, { kind: 'hit', dmg: 7, hits: 2 }] },
  { id: 'eel-shepherd', name: 'Eel Shepherd', hp: 46, tier: 'normal', art: 'shepherd',
    blurb: 'Her flock lights the stairwell green.',
    intents: [{ kind: 'hex', brine: 3, label: 'Eel sting' }, { kind: 'hit', dmg: 8 }, { kind: 'hit', dmg: 6, hits: 2 }] },
  { id: 'tide-accountant', name: 'Tide Accountant', hp: 42, tier: 'normal', art: 'accountant',
    blurb: 'Every drowning is entered twice, in ink that runs.',
    intents: [{ kind: 'hex', weak: 2, label: 'Audits your stance' }, { kind: 'hit', dmg: 9 }, { kind: 'flood', label: 'Opens a sluice' }] },
  { id: 'gargoyle-ringer', name: 'Gargoyle Ringer', hp: 60, tier: 'elite', art: 'gargoyle',
    blurb: 'Stone hands, perfect time.',
    intents: [{ kind: 'hit', dmg: 13 }, { kind: 'guard', block: 16 }, { kind: 'hit', dmg: 6, hits: 3 }] },
  { id: 'flood-widow', name: 'Flood Widow', hp: 66, tier: 'elite', art: 'widow',
    blurb: 'She tolls for a husband the river kept.',
    intents: [{ kind: 'hex', brine: 2, weak: 1, label: 'Widow’s veil' }, { kind: 'hit', dmg: 14 }, { kind: 'swell', str: 3 }] },
  { id: 'mother-of-ropes', name: 'Mother of Ropes', hp: 78, tier: 'elite', art: 'mother',
    blurb: 'She braided the first bell-rope from her own hair.',
    intents: [{ kind: 'hit', dmg: 7, hits: 2 }, { kind: 'hex', weak: 2, brine: 2, label: 'Tangles you' }, { kind: 'hit', dmg: 16 }] },
  { id: 'submerged-abbot', name: 'Submerged Abbot', hp: 84, tier: 'elite', art: 'abbot',
    blurb: 'His sermon is one long held breath.',
    intents: [{ kind: 'guard', block: 18 }, { kind: 'hit', dmg: 15 }, { kind: 'flood', label: 'Raises the water' }, { kind: 'hit', dmg: 8, hits: 2 }] },
  { id: 'first-ringer', name: 'The First Ringer', hp: 168, tier: 'boss', art: 'first-ringer',
    blurb: 'He rang the ninth bell once. The river has been answering ever since.',
    intents: [
      { kind: 'hit', dmg: 15 }, { kind: 'hex', weak: 2, brine: 2, label: 'The drowned peal' },
      { kind: 'hit', dmg: 8, hits: 3 }, { kind: 'guard', block: 20 },
      { kind: 'swell', str: 3 }, { kind: 'hit', dmg: 20 },
    ] },
];

export const KEEPER_BY_ID = Object.fromEntries(KEEPERS.map((k) => [k.id, k]));

// Encounter tables by depth: which keepers guard which floors.
export function encounterFor(floor, kind, rng) {
  const normals = KEEPERS.filter((k) => k.tier === 'normal');
  const elites = KEEPERS.filter((k) => k.tier === 'elite');
  if (kind === 'boss') return ['first-ringer'];
  if (kind === 'elite') {
    const elite = elites[Math.floor(rng() * elites.length)];
    return floor >= 6 && rng() < 0.6
      ? [elite.id, normals[Math.floor(rng() * normals.length)].id]
      : [elite.id];
  }
  const pool = normals.slice(0, Math.min(normals.length, 4 + floor));
  const count = floor <= 2 ? 1 + (rng() < 0.5 ? 1 : 0) : 2 + (rng() < 0.45 ? 1 : 0);
  const picks = [];
  for (let i = 0; i < count; i += 1) picks.push(pool[Math.floor(rng() * pool.length)].id);
  return picks;
}

export function intentLabel(intent, str = 0) {
  switch (intent.kind) {
    case 'hit': return intent.hits > 1 ? `${intent.dmg + str} × ${intent.hits}` : `${intent.dmg + str}`;
    case 'guard': return `Block ${intent.block}`;
    case 'swell': return `+${intent.str} Fervor`;
    case 'flood': return 'Flood rises';
    case 'hex': return intent.label || 'Hex';
    default: return intent.kind;
  }
}

export function intentIcon(intent) {
  return { hit: '⚔', guard: '🛡', swell: '▲', flood: '≋', hex: '☠' }[intent.kind] || '?';
}

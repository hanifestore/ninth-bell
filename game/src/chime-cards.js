// The 36 chime-cards of the Ninth Bell. Every card rings at a pitch — low,
// mid or high — and the peal chain (peal-chain.js) rewards playing them in
// rising order. Effects are plain data; combat-turn.js interprets them.

export const PITCH_ORDER = { low: 0, mid: 1, high: 2 };
export const PITCH_LABEL = { low: 'LOW', mid: 'MID', high: 'HIGH' };

export const CARDS = [
  // ---- starter chimes -----------------------------------------------------
  { id: 'toll', name: 'Toll', cost: 1, pitch: 'low', type: 'strike', rarity: 'starter',
    dmg: 6, text: 'Deal <b>6</b> damage.' },
  { id: 'brace', name: 'Brace', cost: 1, pitch: 'mid', type: 'brace', rarity: 'starter',
    block: 6, text: 'Gain <b>6</b> Block.' },
  { id: 'deep-note', name: 'Deep Note', cost: 2, pitch: 'low', type: 'strike', rarity: 'starter',
    dmg: 12, text: 'Deal <b>12</b> damage.' },
  { id: 'rope-pull', name: 'Rope Pull', cost: 1, pitch: 'high', type: 'chime', rarity: 'starter',
    draw: 2, text: 'Draw <b>2</b> cards.' },

  // ---- strikes ------------------------------------------------------------
  { id: 'clapper-jab', name: 'Clapper Jab', cost: 0, pitch: 'high', type: 'strike', rarity: 'common',
    dmg: 4, text: 'Deal <b>4</b> damage.' },
  { id: 'swing-arc', name: 'Swing Arc', cost: 2, pitch: 'mid', type: 'strike', rarity: 'common',
    dmg: 8, all: true, text: 'Deal <b>8</b> damage to <b>ALL</b> keepers.' },
  { id: 'cracked-peal', name: 'Cracked Peal', cost: 1, pitch: 'mid', type: 'strike', rarity: 'common',
    dmg: 4, hits: 2, text: 'Deal <b>4</b> damage <b>twice</b>.' },
  { id: 'iron-tongue', name: 'Iron Tongue', cost: 1, pitch: 'low', type: 'strike', rarity: 'common',
    dmg: 7, block: 3, text: 'Deal <b>7</b> damage. Gain <b>3</b> Block.' },
  { id: 'salt-lash', name: 'Salt Lash', cost: 1, pitch: 'mid', type: 'strike', rarity: 'common',
    dmg: 5, poison: 3, text: 'Deal <b>5</b> damage. Apply <b>3 Brine</b>.' },
  { id: 'undertow-hook', name: 'Undertow Hook', cost: 1, pitch: 'low', type: 'strike', rarity: 'common',
    dmg: 6, draw: 1, text: 'Deal <b>6</b> damage. Draw <b>1</b> card.' },
  { id: 'muffled-blow', name: 'Muffled Blow', cost: 0, pitch: 'low', type: 'strike', rarity: 'common',
    dmg: 5, exhaust: true, text: 'Deal <b>5</b> damage. <b>Exhaust</b>.' },
  { id: 'chain-rattle', name: 'Chain Rattle', cost: 1, pitch: 'high', type: 'strike', rarity: 'uncommon',
    dmg: 3, hits: 3, text: 'Deal <b>3</b> damage <b>3 times</b>.' },
  { id: 'echo-strike', name: 'Echo Strike', cost: 1, pitch: 'high', type: 'strike', rarity: 'uncommon',
    dmg: 5, echo: 3, text: 'Deal <b>5</b> damage, <b>+3</b> per peal-chain link.' },
  { id: 'widows-toll', name: "Widow's Toll", cost: 2, pitch: 'mid', type: 'strike', rarity: 'uncommon',
    dmg: 10, vuln: 2, text: 'Deal <b>10</b> damage. Apply <b>2 Cracked</b>.' },
  { id: 'floodgate-slam', name: 'Floodgate Slam', cost: 2, pitch: 'low', type: 'strike', rarity: 'uncommon',
    dmg: 12, block: 6, text: 'Deal <b>12</b> damage. Gain <b>6</b> Block.' },
  { id: 'drown-bell', name: 'Drown the Bell', cost: 2, pitch: 'low', type: 'strike', rarity: 'uncommon',
    dmg: 16, selfWeak: 1, text: 'Deal <b>16</b> damage. Gain <b>1 Weak</b>.' },
  { id: 'final-stroke', name: 'Final Stroke', cost: 3, pitch: 'high', type: 'strike', rarity: 'rare',
    dmg: 20, text: 'Deal <b>20</b> damage.' },
  { id: 'ninth-stroke', name: 'The Ninth Stroke', cost: 3, pitch: 'high', type: 'strike', rarity: 'rare',
    dmg: 9, hits: 3, text: 'Deal <b>9</b> damage <b>3 times</b>.' },

  // ---- braces & chimes ------------------------------------------------------
  { id: 'wax-guard', name: 'Waxed Guard', cost: 2, pitch: 'mid', type: 'brace', rarity: 'common',
    block: 11, text: 'Gain <b>11</b> Block.' },
  { id: 'still-water', name: 'Still Water', cost: 1, pitch: 'low', type: 'brace', rarity: 'common',
    block: 6, chainBlock: 5, text: 'Gain <b>6</b> Block. <b>+5</b> if your peal chain is 3+.' },
  { id: 'counterweight', name: 'Counterweight', cost: 1, pitch: 'mid', type: 'brace', rarity: 'common',
    block: 5, nextAtk: 5, text: 'Gain <b>5</b> Block. Your next strike deals <b>+5</b>.' },
  { id: 'listen', name: 'Listen', cost: 0, pitch: 'high', type: 'chime', rarity: 'common',
    energy: 1, draw: 1, text: 'Gain <b>1 Energy</b>. Draw <b>1</b> card.' },
  { id: 'muffle', name: 'Muffle', cost: 1, pitch: 'low', type: 'chime', rarity: 'common',
    weak: 2, text: 'Apply <b>2 Weak</b>.' },
  { id: 'crack-shell', name: 'Crack the Shell', cost: 1, pitch: 'high', type: 'chime', rarity: 'common',
    vuln: 2, draw: 1, text: 'Apply <b>2 Cracked</b>. Draw <b>1</b> card.' },
  { id: 'ringers-mark', name: "Ringer's Mark", cost: 1, pitch: 'mid', type: 'chime', rarity: 'uncommon',
    mark: 3, text: 'Mark a keeper: it takes <b>+3</b> from every strike.' },
  { id: 'plumb-line', name: 'Plumb Line', cost: 1, pitch: 'mid', type: 'chime', rarity: 'uncommon',
    draw: 2, block: 4, text: 'Draw <b>2</b> cards. Gain <b>4</b> Block.' },
  { id: 'dry-rope', name: 'Dry Rope', cost: 1, pitch: 'high', type: 'chime', rarity: 'uncommon',
    cleanse: true, draw: 1, text: 'Remove your Weak and Brine. Draw <b>1</b> card.' },
  { id: 'second-wind', name: 'Second Wind', cost: 1, pitch: 'mid', type: 'chime', rarity: 'uncommon',
    heal: 6, exhaust: true, text: 'Heal <b>6</b> HP. <b>Exhaust</b>.' },
  { id: 'half-mast', name: 'Half-Mast', cost: 0, pitch: 'low', type: 'chime', rarity: 'uncommon',
    energy: 2, exhaust: true, text: 'Gain <b>2 Energy</b>. <b>Exhaust</b>.' },
  { id: 'choir-loft', name: 'Choir Loft', cost: 2, pitch: 'high', type: 'chime', rarity: 'rare',
    draw: 3, energy: 1, text: 'Draw <b>3</b> cards. Gain <b>1 Energy</b>.' },

  // ---- rites (powers) -------------------------------------------------------
  { id: 'resonant-frame', name: 'Resonant Frame', cost: 1, pitch: 'mid', type: 'rite', rarity: 'uncommon',
    str: 2, text: '<b>Rite:</b> gain <b>2 Fervor</b> (strikes deal +2).' },
  { id: 'bronze-skin', name: 'Bronze Skin', cost: 2, pitch: 'low', type: 'rite', rarity: 'uncommon',
    blockPerTurn: 4, text: '<b>Rite:</b> gain <b>4</b> Block at each turn start.' },
  { id: 'perfect-pitch', name: 'Perfect Pitch', cost: 1, pitch: 'high', type: 'rite', rarity: 'rare',
    chainBonus: 2, text: '<b>Rite:</b> each peal-chain link grants <b>+2</b> more.' },
  { id: 'flood-ward', name: 'Flood Ward', cost: 1, pitch: 'low', type: 'rite', rarity: 'uncommon',
    floodWard: true, block: 4, text: '<b>Rite:</b> the floodline cannot hurt you. Gain <b>4</b> Block.' },
  { id: 'deep-lungs', name: 'Deep Lungs', cost: 3, pitch: 'mid', type: 'rite', rarity: 'rare',
    maxEnergy: 1, text: '<b>Rite:</b> gain <b>1 Energy</b> every turn.' },
  { id: 'tollkeepers-oath', name: "Tollkeeper's Oath", cost: 1, pitch: 'high', type: 'rite', rarity: 'rare',
    healOnKill: 4, text: '<b>Rite:</b> heal <b>4</b> HP whenever a keeper falls.' },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export const STARTER_DECK = [
  'toll', 'toll', 'toll', 'toll', 'brace', 'brace', 'brace', 'brace',
  'deep-note', 'rope-pull',
];
export const REWARD_POOL = CARDS.filter((c) => c.rarity !== 'starter');

// A deck entry is { id, up } — the upgraded printing of a card.
export function cardDef(entry) {
  const base = CARD_BY_ID[entry.id];
  if (!entry.up) return base;
  const up = { ...base, name: `${base.name}+`, upgraded: true };
  if (up.dmg) up.dmg += 3;
  if (up.block) up.block += 3;
  if (up.heal) up.heal += 3;
  if (up.draw && up.cost >= 2) up.draw += 1;
  up.text = upgradeText(base);
  return up;
}

function upgradeText(base) {
  let t = base.text;
  if (base.dmg) t = t.replace(`<b>${base.dmg}</b>`, `<b>${base.dmg + 3}</b>`);
  if (base.block) t = t.replace(`<b>${base.block}</b>`, `<b>${base.block + 3}</b>`);
  if (base.heal) t = t.replace(`<b>${base.heal}</b>`, `<b>${base.heal + 3}</b>`);
  return t;
}

export function pitchCounts(deck) {
  const counts = { low: 0, mid: 0, high: 0 };
  for (const entry of deck) counts[CARD_BY_ID[entry.id].pitch] += 1;
  return counts;
}

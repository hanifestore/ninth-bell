// The 12 bell charms (relics). Each is a small permanent rule the run
// carries down the tower; combat-turn.js and run-ledger.js read the flags.

export const CHARMS = [
  { id: 'brass-ear', icon: '◉', name: 'Brass Ear', text: 'Your peal chain starts each combat at 1 link.' },
  { id: 'dry-gloves', icon: '✋', name: 'Dry Gloves', text: 'Gain 4 Block at the start of every combat.' },
  { id: 'salt-cake', icon: '▣', name: 'Salt Cake', text: 'Heal 3 HP after every combat.' },
  { id: 'miniature-bell', icon: '♩', name: 'Miniature Bell', text: 'The first card you play each turn costs 0.' },
  { id: 'waxed-rope', icon: '§', name: 'Waxed Rope', text: 'Draw 1 extra card on the first turn of combat.' },
  { id: 'iron-clapper', icon: '†', name: 'Iron Clapper', text: 'Strikes deal +1 damage.' },
  { id: 'choir-ribbon', icon: '🎀', name: 'Choir Ribbon', text: 'Brace cards grant +2 Block.' },
  { id: 'plumb-bob', icon: '⬇', name: 'Plumb Bob', text: 'Gain 25 gold whenever you enter a treasure room.' },
  { id: 'eelskin-purse', icon: '◈', name: 'Eelskin Purse', text: 'Keepers drop 40% more gold.' },
  { id: 'candle-stub', icon: '♨', name: 'Candle Stub', text: 'Resting heals 12 more HP.' },
  { id: 'ninth-key', icon: '⚷', name: 'The Ninth Key', text: 'Elite keepers drop a second charm choice.' },
  { id: 'divers-token', icon: '◎', name: "Diver's Token", text: 'The floodline deals you no damage.' },
];

export const CHARM_BY_ID = Object.fromEntries(CHARMS.map((c) => [c.id, c]));

export function unownedCharms(ownedIds) {
  return CHARMS.filter((c) => !ownedIds.includes(c.id));
}

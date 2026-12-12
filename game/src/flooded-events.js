// The 6 flooded events: rooms where the tower offers a bargain instead of
// a fight. Each choice is data — cost, gain, and the line the ledger writes.

export const EVENTS = [
  { id: 'flooded-chapel', icon: '⛪', name: 'The Flooded Chapel',
    text: 'Pews float like rafts. Something glitters on the altar, just under the surface, and the water around it is very still.',
    choices: [
      { icon: '✋', title: 'Reach under the water', body: 'Take what glitters. The stillness has teeth.', price: 'Lose 7 HP · gain a bell charm', effect: { hp: -7, charm: true } },
      { icon: '♩', title: 'Ring the handbell', body: 'One clear note. The pews settle, and so do you.', price: 'Heal 12 HP', effect: { hp: 12 } },
      { icon: '➤', title: 'Wade on', body: 'Some altars are bait. Keep your hands dry.', price: 'Nothing happens', effect: {} },
    ] },
  { id: 'rope-merchant', icon: '§', name: 'The Rope Merchant',
    text: 'A ghost with a stall of dry rope, priced in memories. “One card, dear. I’ll give you a better one. Fair is fair.”',
    choices: [
      { icon: '⇄', title: 'Trade a memory', body: 'She takes a card at random and hands back a finer chime.', price: 'Lose a random card · gain a rare card', effect: { tradeCard: true } },
      { icon: '◈', title: 'Buy dry rope', body: 'Good rope is worth its weight in dry land.', price: 'Pay 45 gold · gain a bell charm', effect: { gold: -45, charm: true } },
      { icon: '➤', title: 'Keep your memories', body: 'She shrugs and counts her coils.', price: 'Nothing happens', effect: {} },
    ] },
  { id: 'cracked-bell', icon: '♩', name: 'The Cracked Bell',
    text: 'The fourth bell split the winter the river rose. Bronze shards lie in the shallows, each still humming its own note.',
    choices: [
      { icon: '⬆', title: 'Tune a shard to your deck', body: 'A shard’s note, worked into a card you already carry.', price: 'Upgrade a random card', effect: { upgradeRandom: true } },
      { icon: '◈', title: 'Gather the shards', body: 'Bronze is bronze, even drowned bronze.', price: 'Gain 70 gold', effect: { gold: 70 } },
      { icon: '✋', title: 'Strike the cracked bell', body: 'It answers with a sound like a door closing underwater.', price: 'Lose 5 HP · gain 2 Max HP', effect: { hp: -5, maxHp: 2 } },
    ] },
  { id: 'eel-pool', icon: '≋', name: 'The Eel Pool',
    text: 'A landing pool, green-lit from below. Eels write slow sentences in the light, and one sentence is your name.',
    choices: [
      { icon: '◎', title: 'Read your sentence', body: 'The eels finish it. You would rather they hadn’t.', price: 'Lose 6 HP · gain a rare card', effect: { hp: -6, rareCard: true } },
      { icon: '♨', title: 'Warm your hands', body: 'The light is warm. The eels allow it, this once.', price: 'Heal 9 HP', effect: { hp: 9 } },
      { icon: '➤', title: 'Leave the pool unread', body: 'Some sentences are better unfinished.', price: 'Nothing happens', effect: {} },
    ] },
  { id: 'drowned-library', icon: '▤', name: 'The Drowned Library',
    text: 'Hymnals swell on the shelves like loaves. One dry page turns itself as you pass, over and over.',
    choices: [
      { icon: '▤', title: 'Read the dry page', body: 'A fingering pattern no living ringer knows.', price: 'Gain a rare card', effect: { rareCard: true } },
      { icon: '✂', title: 'Tear out a page of your own', body: 'Forget a card on purpose. The shelf approves.', price: 'Remove a random starter card', effect: { removeStarter: true } },
      { icon: '➤', title: 'Let it keep turning', body: 'It was turning before you. It will turn after.', price: 'Nothing happens', effect: {} },
    ] },
  { id: 'tolling-statue', icon: '♜', name: 'The Tolling Statue',
    text: 'A stone ringer, mid-swing, with a slot in its chest shaped exactly like a coin. The rope in its hands is real, and dry.',
    choices: [
      { icon: '◈', title: 'Feed the statue', body: 'Stone arms complete the swing. Somewhere below, a door unlocks.', price: 'Pay 60 gold · gain a bell charm', effect: { gold: -60, charm: true } },
      { icon: '§', title: 'Take the dry rope', body: 'The statue does not object. Statues rarely do, at first.', price: 'Gain 40 gold', effect: { gold: 40 } },
      { icon: '♩', title: 'Toll with it', body: 'Two ringers, one note. Your arms remember the work.', price: 'Heal 6 HP · gain 1 Max HP', effect: { hp: 6, maxHp: 1 } },
    ] },
];

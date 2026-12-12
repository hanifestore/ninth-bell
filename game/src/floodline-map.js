// The flooded tower: 9 floors of branching rooms, drawn top (the dry
// belfry) to bottom (the First Ringer's flooded chamber). Each cleared room
// raises the floodline; deep floors bite back at combat start.

export const ROOM_TYPES = {
  combat: { icon: '⚔', name: 'Keepers', cost: 'fight · card + gold' },
  elite: { icon: '♜', name: 'Elite keeper', cost: 'hard fight · charm' },
  event: { icon: '?', name: 'Flooded event', cost: 'a bargain' },
  rest: { icon: '♨', name: 'Dry landing', cost: 'heal or upgrade' },
  shop: { icon: '◈', name: 'Salvage stall', cost: 'spend gold' },
  treasure: { icon: '▣', name: 'Sunken coffer', cost: 'gold + charm' },
  boss: { icon: '♩', name: 'The First Ringer', cost: 'ends the run' },
};

export const FLOOR_NAMES = [
  'The Dry Belfry', 'Rope Gallery', 'Choir Loft', 'The Fourth Bell',
  'Flooded Landing', 'Eel Stair', 'The Mason’s Vault', 'Widow’s Gallery',
  'The First Ringer’s Chamber',
];

// Deterministic RNG so a seed always builds the same tower (and screenshots
// stage the same run every time).
export function seededRng(seed) {
  let a = seed >>> 0 || 1;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildTower(seed) {
  const rng = seededRng(seed);
  const floors = [];
  for (let f = 0; f < 9; f += 1) {
    if (f === 8) {
      floors.push([{ id: 'f8-0', floor: f, type: 'boss', x: 0.5, links: [] }]);
      continue;
    }
    const count = f === 0 ? 3 : 3 + Math.floor(rng() * 2); // 3–4 rooms
    const rooms = [];
    for (let i = 0; i < count; i += 1) {
      rooms.push({
        id: `f${f}-${i}`, floor: f, type: roomTypeFor(f, rng),
        x: count === 1 ? 0.5 : 0.14 + (0.72 * i) / (count - 1) + (rng() - 0.5) * 0.05,
        links: [],
      });
    }
    floors.push(rooms);
  }
  // Guarantee the shape of a run: a coffer mid-tower, a dry landing before
  // the boss, at least one elite worth fearing.
  floors[4][1].type = 'treasure';
  floors[7].forEach((r) => { r.type = 'rest'; });
  if (!floors.flat().some((r) => r.type === 'elite')) floors[5][0].type = 'elite';
  if (!floors.flat().some((r) => r.type === 'shop')) floors[3][floors[3].length - 1].type = 'shop';
  // Link each room to the nearest one or two rooms on the floor below.
  for (let f = 0; f < 8; f += 1) {
    for (const room of floors[f]) {
      const below = [...floors[f + 1]].sort((a, b) => Math.abs(a.x - room.x) - Math.abs(b.x - room.x));
      room.links = below.slice(0, rng() < 0.55 ? 2 : 1).map((r) => r.id);
    }
    // No orphan rooms below: every room needs a way in.
    for (const room of floors[f + 1]) {
      if (!floors[f].some((r) => r.links.includes(room.id))) {
        const nearest = [...floors[f]].sort((a, b) => Math.abs(a.x - room.x) - Math.abs(b.x - room.x))[0];
        nearest.links.push(room.id);
      }
    }
  }
  return floors;
}

function roomTypeFor(floor, rng) {
  if (floor === 0) return 'combat';
  const roll = rng();
  if (floor >= 3 && roll < 0.14) return 'elite';
  if (roll < 0.52) return 'combat';
  if (roll < 0.68) return 'event';
  if (roll < 0.8) return 'rest';
  if (roll < 0.9) return 'shop';
  return 'treasure';
}

export function roomById(floors, id) {
  for (const floor of floors) {
    const room = floor.find((r) => r.id === id);
    if (room) return room;
  }
  return null;
}

// Floodline damage when a combat starts this deep: 0 on the dry floors,
// then 2 / 4 / 6 / 8 as the water takes the stairs.
export function floodDamage(floor) {
  if (floor < 5) return 0;
  return (floor - 4) * 2;
}

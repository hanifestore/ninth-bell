// The run ledger: everything one descent carries — deck, gold, charms,
// position in the tower, and the stats the ending screen reads back.

import { STARTER_DECK } from './chime-cards.js';
import { buildTower, seededRng } from './floodline-map.js';

export function newRun(seed) {
  return {
    seed,
    rng: seededRng(seed * 7919 + 13),
    hp: 84,
    maxHp: 84,
    gold: 60,
    deck: STARTER_DECK.map((id) => ({ id, up: false })),
    charms: [],
    floors: buildTower(seed),
    here: null,          // room id the ringer stands in (null = belfry door)
    cleared: new Set(),
    floor: 0,
    stats: {
      rooms: 0, keepersFelled: 0, cardsPlayed: 0, bestChain: 0,
      goldEarned: 0, damageDealt: 0, turns: 0,
    },
    ending: null,
  };
}

export function hasCharm(run, id) {
  return run.charms.includes(id);
}

export function heal(run, amount) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  return run.hp - before;
}

export function hurt(run, amount) {
  run.hp = Math.max(0, run.hp - amount);
  return run.hp <= 0;
}

export function gainGold(run, amount) {
  const total = hasCharm(run, 'eelskin-purse') && amount > 0
    ? Math.round(amount * 1.4) : amount;
  run.gold = Math.max(0, run.gold + total);
  if (total > 0) run.stats.goldEarned += total;
  return total;
}

// Score the ledger reads at the end of a run, win or drowned.
export function runScore(run) {
  const s = run.stats;
  return s.rooms * 40 + s.keepersFelled * 25 + s.bestChain * 30
    + run.deck.length * 5 + run.charms.length * 60
    + (run.ending === 'silenced' ? 500 : run.ending === 'left' ? 200 : 0)
    + run.hp * 2;
}

export const ENDINGS = {
  silenced: {
    title: 'THE TOWER FALLS SILENT',
    text: 'The First Ringer lets go of the rope. Nine bells settle, one by one, '
      + 'and for the first time in a hundred years the river has nothing to answer. '
      + 'You climb toward daylight with dry hands.',
  },
  left: {
    title: 'YOU RING THE NINTH AND LEAVE',
    text: 'One stroke, exactly as the old ringers taught: not to summon, but to say '
      + 'goodbye. The water lets you pass. Behind you, very faintly, something rings back.',
  },
  drowned: {
    title: 'THE RIVER KEEPS YOU',
    text: 'The last note you hear is your own, coming back up through the water '
      + 'a third lower. The tower gains a keeper. The peal goes on without you.',
  },
};

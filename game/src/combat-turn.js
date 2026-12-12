// One combat, turn by turn: draw, spend energy on chime-cards, watch the
// keepers' telegraphed intents land. The peal chain adds resonance to every
// strike and brace; statuses are Weak, Cracked (vulnerable), Brine (poison)
// and Fervor (strength).

import { cardDef } from './chime-cards.js';
import { KEEPER_BY_ID } from './drowned-keepers.js';
import { PealChain } from './peal-chain.js';
import { floodDamage } from './floodline-map.js';
import { hasCharm, heal } from './run-ledger.js';

export function startCombat(run, keeperIds, floor, kind) {
  const rng = run.rng;
  const combat = {
    run, floor, kind, turn: 1, over: false, won: false,
    energy: 3, maxEnergy: 3, block: 0,
    drawPile: shuffle(run.deck.map((e) => ({ ...e })), rng),
    hand: [], discardPile: [], exhaustPile: [],
    chain: new PealChain(hasCharm(run, 'brass-ear') ? 1 : 0),
    str: 0, weak: 0, brine: 0, nextAtk: 0,
    blockPerTurn: 0, healOnKill: 0, floodWard: false,
    firstCardFree: hasCharm(run, 'miniature-bell'),
    log: [],
    enemies: keeperIds.map((id, i) => {
      const def = KEEPER_BY_ID[id];
      const hp = def.hp + Math.floor(rng() * 7) - 3;
      return {
        def, hp, maxHp: hp, block: 0, str: 0, weak: 0, vuln: 0, brine: 0, mark: 0,
        intentIndex: i % def.intents.length, dead: false,
      };
    }),
  };
  if (hasCharm(run, 'dry-gloves')) combat.block += 4;
  const flood = floodDamage(floor);
  if (flood > 0 && !hasCharm(run, 'divers-token')) {
    run.hp = Math.max(1, run.hp - flood);
    combat.log.push(`The floodline bites: <span class="hurt">−${flood} HP</span> wading in.`);
  } else if (flood > 0) {
    combat.log.push('Your diver’s token keeps the floodline off your skin.');
  }
  drawCards(combat, 5 + (hasCharm(run, 'waxed-rope') ? 1 : 0));
  return combat;
}

export function shuffle(pile, rng) {
  const arr = [...pile];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function drawCards(combat, count) {
  for (let n = 0; n < count; n += 1) {
    if (combat.hand.length >= 10) return;
    if (combat.drawPile.length === 0) {
      if (combat.discardPile.length === 0) return;
      combat.drawPile = shuffle(combat.discardPile, combat.run.rng);
      combat.discardPile = [];
      combat.log.push('Discard reshuffled into the deck.');
    }
    combat.hand.push(combat.drawPile.pop());
  }
}

export function cardCost(combat, entry) {
  if (combat.firstCardFree && !combat.playedThisTurn) return 0;
  return cardDef(entry).cost;
}

export function needsTarget(entry) {
  const def = cardDef(entry);
  return !def.all && (def.dmg || def.weak || def.vuln || def.poison || def.mark);
}

// Play hand[index] at enemies[targetIndex]. Returns false if unplayable.
export function playCard(combat, index, targetIndex) {
  const entry = combat.hand[index];
  if (!entry || combat.over) return false;
  const def = cardDef(entry);
  const cost = cardCost(combat, entry);
  if (cost > combat.energy) return false;
  const living = combat.enemies.filter((e) => !e.dead);
  let target = combat.enemies[targetIndex];
  if (needsTarget(entry) && (!target || target.dead)) target = living[0];
  if (needsTarget(entry) && !target) return false;

  combat.energy -= cost;
  combat.playedThisTurn = true;
  combat.hand.splice(index, 1);
  const { links, resonance, broke } = combat.chain.play(def.pitch);
  combat.run.stats.cardsPlayed += 1;
  combat.run.stats.bestChain = Math.max(combat.run.stats.bestChain, links);
  if (broke) combat.log.push(`The peal <b>breaks</b> — ${def.name} rings lower.`);
  else if (links >= 3) combat.log.push(`<b>Peal chain ×${links}</b> — resonance +${resonance}.`);

  if (def.dmg) {
    const targets = def.all ? living : [target];
    for (const enemy of targets) {
      for (let hit = 0; hit < (def.hits || 1); hit += 1) {
        let dmg = def.dmg + combat.str + resonance + (def.echo ? def.echo * (links - 1) : 0);
        if (hasCharm(combat.run, 'iron-clapper')) dmg += 1;
        if (combat.nextAtk) { dmg += combat.nextAtk; combat.nextAtk = 0; }
        if (enemy.mark) dmg += enemy.mark;
        if (combat.weak > 0) dmg = Math.floor(dmg * 0.75);
        if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
        dealDamage(combat, enemy, dmg, def.name);
      }
    }
  }
  if (target && !def.all) {
    if (def.weak) target.weak += def.weak;
    if (def.vuln) target.vuln += def.vuln;
    if (def.poison) target.brine += def.poison;
    if (def.mark) target.mark += def.mark;
  }
  if (def.block) {
    let block = def.block + resonance;
    if (def.chainBlock && links >= 3) block += def.chainBlock;
    if (def.type === 'brace' && hasCharm(combat.run, 'choir-ribbon')) block += 2;
    combat.block += block;
    combat.log.push(`${def.name}: <b>+${block} Block</b>.`);
  }
  if (def.energy) combat.energy += def.energy;
  if (def.draw) drawCards(combat, def.draw);
  if (def.heal) combat.log.push(`${def.name} heals <b>${heal(combat.run, def.heal)} HP</b>.`);
  if (def.selfWeak) combat.weak += def.selfWeak;
  if (def.cleanse) { combat.weak = 0; combat.brine = 0; }
  if (def.nextAtk) combat.nextAtk += def.nextAtk;
  if (def.str) combat.str += def.str;
  if (def.blockPerTurn) combat.blockPerTurn += def.blockPerTurn;
  if (def.chainBonus) combat.chain.bonusPerLink += def.chainBonus;
  if (def.maxEnergy) { combat.maxEnergy += def.maxEnergy; combat.energy += def.maxEnergy; }
  if (def.healOnKill) combat.healOnKill += def.healOnKill;
  if (def.floodWard) combat.floodWard = true;

  (def.exhaust ? combat.exhaustPile : combat.discardPile).push(entry);
  checkVictory(combat);
  return true;
}

function dealDamage(combat, enemy, dmg, source) {
  if (enemy.dead) return;
  const absorbed = Math.min(enemy.block, dmg);
  enemy.block -= absorbed;
  const through = dmg - absorbed;
  enemy.hp -= through;
  combat.run.stats.damageDealt += through;
  combat.log.push(`${source} hits ${enemy.def.name} for <b>${through}</b>${absorbed ? ` (${absorbed} blocked)` : ''}.`);
  if (enemy.hp <= 0) {
    enemy.dead = true;
    enemy.hp = 0;
    combat.run.stats.keepersFelled += 1;
    combat.log.push(`<b>${enemy.def.name} sinks.</b>`);
    if (combat.healOnKill) heal(combat.run, combat.healOnKill);
  }
}

function checkVictory(combat) {
  if (combat.enemies.every((e) => e.dead)) {
    combat.over = true;
    combat.won = true;
  }
}

// End the ringer's turn: discard, then every living keeper does exactly
// what its intent promised, then a fresh hand is drawn.
export function endTurn(combat) {
  if (combat.over) return;
  const run = combat.run;
  run.stats.turns += 1;
  combat.discardPile.push(...combat.hand);
  combat.hand = [];
  combat.chain.resetTurn();
  combat.playedThisTurn = false;

  for (const enemy of combat.enemies) {
    if (enemy.dead) continue;
    if (enemy.brine > 0) {
      enemy.hp -= enemy.brine;
      combat.log.push(`Brine eats ${enemy.def.name} for <b>${enemy.brine}</b>.`);
      enemy.brine = Math.max(0, enemy.brine - 1);
      if (enemy.hp <= 0) { dealDamage(combat, enemy, 0, 'Brine'); enemy.dead = true; enemy.hp = 0; run.stats.keepersFelled += 1; combat.log.push(`<b>${enemy.def.name} sinks.</b>`); continue; }
    }
    const intent = enemy.def.intents[enemy.intentIndex % enemy.def.intents.length];
    enemy.intentIndex += 1;
    enemy.block = 0;
    if (intent.kind === 'hit') {
      for (let hit = 0; hit < (intent.hits || 1); hit += 1) {
        let dmg = intent.dmg + enemy.str;
        if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
        const absorbed = Math.min(combat.block, dmg);
        combat.block -= absorbed;
        const through = dmg - absorbed;
        run.hp -= through;
        combat.log.push(`${enemy.def.name} strikes for <span class="hurt">${through}</span>${absorbed ? ` (${absorbed} blocked)` : ''}.`);
      }
    } else if (intent.kind === 'guard') {
      enemy.block += intent.block;
      combat.log.push(`${enemy.def.name} braces behind <b>${intent.block} Block</b>.`);
    } else if (intent.kind === 'swell') {
      enemy.str += intent.str;
      combat.log.push(`${enemy.def.name} swells with <b>+${intent.str} Fervor</b>.`);
    } else if (intent.kind === 'hex') {
      if (intent.weak) combat.weak += intent.weak;
      if (intent.brine) combat.brine += intent.brine;
      combat.log.push(`${enemy.def.name}: ${intent.label || 'a hex settles on you'}.`);
    } else if (intent.kind === 'flood') {
      if (!combat.floodWard && !hasCharm(run, 'divers-token')) {
        run.hp -= 4;
        combat.log.push(`The water surges: <span class="hurt">−4 HP</span>.`);
      } else combat.log.push('The surge breaks around your ward.');
    }
    if (run.hp <= 0) { run.hp = 0; combat.over = true; combat.won = false; return; }
  }

  if (combat.brine > 0) {
    run.hp -= combat.brine;
    combat.log.push(`Brine burns you for <span class="hurt">${combat.brine}</span>.`);
    combat.brine = Math.max(0, combat.brine - 1);
    if (run.hp <= 0) { run.hp = 0; combat.over = true; combat.won = false; return; }
  }
  for (const enemy of combat.enemies) {
    enemy.weak = Math.max(0, enemy.weak - 1);
    enemy.vuln = Math.max(0, enemy.vuln - 1);
  }
  combat.weak = Math.max(0, combat.weak - 1);
  combat.turn += 1;
  combat.energy = combat.maxEnergy;
  combat.block = combat.blockPerTurn;
  drawCards(combat, 5);
  checkVictory(combat);
}

// The Ninth Bell — a roguelike deckbuilder. You are the last ringer,
// descending a flooded bell tower: play chime-cards in rising pitch to build
// a peal chain, read the drowned keepers' intents, choose your rooms down
// nine branching floors, and silence the First Ringer — or ring the ninth
// bell and leave. Keyboard and mouse, offline, no network.

import { CARDS, REWARD_POOL, attunementsFor, cardDef, pitchCounts } from './chime-cards.js';
import { encounterFor, intentIcon, intentLabel } from './drowned-keepers.js';
import { CHARMS, CHARM_BY_ID, unownedCharms } from './bell-charms.js';
import { EVENTS } from './flooded-events.js';
import { FLOOR_NAMES, ROOM_TYPES, roomById } from './floodline-map.js';
import { startCombat, playCard, endTurn, cardCost, needsTarget } from './combat-turn.js';
import { newRun, hasCharm, heal, gainGold, runScore, ENDINGS } from './run-ledger.js';
import { towerScene, keeperArt, ringerArt } from './tower-paint.js';
import { SCOPE_LINE, topbarHtml, cardHtml, statusPips, deckOverlayHtml } from './hud-panels.js';
import { BellSound } from './bell-sound.js';

const screenEl = document.getElementById('screen');
const topbarEl = document.getElementById('topbar');
const sceneEl = document.getElementById('tower-scene');
const toastEl = document.getElementById('toast');
document.getElementById('scope-footer').innerHTML = SCOPE_LINE;

const sound = new BellSound();
const params = new URLSearchParams(location.search);
let run = null;
let combat = null;
let view = 'title';        // title | map | combat | reward | event | rest | shop | end
let selectedCard = null;   // hand index awaiting a target
let focusedCard = 0;
let targetIndex = 0;
let showDeck = false;
let pending = null;        // reward/event/shop payload for the current screen
let toastTimer = null;

function toast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
}

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 800);
  document.getElementById('stage').style.transform = `scale(${scale})`;
}
addEventListener('resize', fitStage);
fitStage();

function floorLabel() {
  if (!run) return '—';
  return `${Math.min(9, run.floor + 1)} / 9`;
}

function render() {
  sceneEl.innerHTML = towerScene(run ? 0.18 + run.floor * 0.075 : 0.3);
  topbarEl.innerHTML = run ? topbarHtml(run, floorLabel()) : topbarHtml(newRun(1), '— / 9');
  const views = {
    title: titleHtml, map: mapHtml, combat: combatHtml, reward: rewardHtml,
    event: eventHtml, rest: restHtml, shop: shopHtml, end: endHtml,
  };
  screenEl.innerHTML = views[view]() + (showDeck && run ? deckOverlayHtml(run) : '');
  bindScreen();
}

/* ---------------- title ---------------- */

function titleHtml() {
  return `<div class="title-wrap">
    <div class="pre">A roguelike deckbuilder in a drowned bell tower</div>
    <h1>THE NINTH BELL</h1>
    <p class="tag">Eight bells hang silent under the flood. The ninth still rings itself.
      Descend nine floors with a deck of chime-cards — 48 cards, 288 forms once upgrades
      and pitch attunements are counted — keep the peal rising, and silence
      the First Ringer — or ring the ninth bell once and leave.</p>
    <div class="how">
      <div class="panel"><b>♩ Play in rising pitch</b>Low → mid → high extends your
        <b>peal chain</b>; every link adds resonance to strikes and braces. Drop a pitch and the peal breaks.</div>
      <div class="panel"><b>⚔ Read the intents</b>Every drowned keeper shows its next move —
        damage, block, hex or flood. Spend your 3 energy against what is actually coming.</div>
      <div class="panel"><b>≋ Choose the descent</b>Branching rooms, elites, bargains and dry
        landings — but the floodline rises with every floor, and the water bites.</div>
    </div>
    <button class="btn" id="begin" style="font-size:22px;padding:16px 42px">Begin the descent</button>
    <p class="key-hint" style="margin-top:16px"><kbd>1</kbd>–<kbd>9</kbd> play card · <kbd>←</kbd><kbd>→</kbd> choose target ·
      <kbd>E</kbd> end turn · <kbd>D</kbd> deck · <kbd>M</kbd> sound · mouse works everywhere</p>
  </div>`;
}

/* ---------------- map ---------------- */

function openRooms() {
  if (!run.here) return run.floors[0].map((r) => r.id);
  const here = roomById(run.floors, run.here);
  return here ? here.links : [];
}

function mapHtml() {
  const open = openRooms();
  const W = 880; const H = 690;
  const pos = (room) => ({ x: room.x * W, y: 92 + room.floor * 70 });
  let edges = '';
  for (const floor of run.floors) {
    for (const room of floor) {
      for (const linkId of room.links) {
        const to = roomById(run.floors, linkId);
        const a = pos(room); const b = pos(to);
        const lit = run.cleared.has(room.id) && (run.cleared.has(linkId) || open.includes(linkId));
        edges += `<path d="M ${a.x} ${a.y} Q ${(a.x + b.x) / 2} ${(a.y + b.y) / 2 + 12} ${b.x} ${b.y}"
          stroke="${lit ? '#d8a441' : 'rgba(159,198,186,.4)'}" stroke-width="${lit ? 3.4 : 2.2}"
          stroke-dasharray="${lit ? 'none' : '5 6'}" fill="none"/>`;
      }
    }
  }
  let nodes = '';
  for (const floor of run.floors) {
    for (const room of floor) {
      const p = pos(room);
      const type = ROOM_TYPES[room.type];
      const cls = ['room-node', room.type === 'boss' ? 'boss' : '',
        run.cleared.has(room.id) ? 'done' : '', run.here === room.id ? 'here' : '',
        open.includes(room.id) ? 'open' : ''].join(' ');
      const icon = run.cleared.has(room.id) ? '✓' : type.icon;
      nodes += `<button class="${cls}" style="left:${p.x}px;top:${p.y}px" data-room="${room.id}"
        ${open.includes(room.id) ? '' : 'disabled'} title="${type.name} — ${type.cost}">
        ${icon}<span class="rname">${room.type === 'boss' ? 'The First Ringer' : type.name}</span></button>`;
    }
  }
  const mix = pitchCounts(run.deck);
  const total = run.deck.length;
  const legend = Object.values(ROOM_TYPES).map((t) =>
    `<li><span class="ic">${t.icon}</span>${t.name}<span class="cost">${t.cost}</span></li>`).join('');
  return `<div class="map-wrap">
    <div class="map-board">
      <div class="map-title"><div class="where">The flooded tower · floor ${run.floor + 1} of 9</div>
      <div class="who">${FLOOR_NAMES[run.floor]} — choose your next room</div></div>
      <svg class="edges" viewBox="0 0 ${W} ${H}">${edges}</svg>
      ${nodes}
    </div>
    <aside class="map-side panel">
      <div><h3>Rooms below</h3><ul class="legend">${legend}</ul></div>
      <div><h3>Your deck · ${total} cards</h3>
        <div class="pitch-mix">
          <i class="pl" style="width:${(mix.low / total) * 100}%"></i>
          <i class="pm" style="width:${(mix.mid / total) * 100}%"></i>
          <i class="ph" style="width:${(mix.high / total) * 100}%"></i>
        </div>
        <div class="pitch-legend"><span>♩ low ×${mix.low}</span><span>♩ mid ×${mix.mid}</span><span>♩ high ×${mix.high}</span></div>
        <p class="deck-summary" style="margin-top:8px">A deck that can climb
          <b>low → mid → high</b> every turn keeps the peal chain — and its resonance — alive.
          Press <kbd>D</kbd> to read every card.</p></div>
      <div><h3>The floodline</h3>
        <div class="flood-gauge"><i style="width:${18 + run.floor * 9}%"></i></div>
        <p class="deck-summary" style="margin-top:6px">Water at floor <b>${run.floor + 1}</b>.
          From floor 6 the flood bites when combat starts; deeper is worse.</p></div>
      <div><h3>Ledger</h3><p class="deck-summary">
        Rooms cleared <b>${run.stats.rooms}</b> · keepers felled <b>${run.stats.keepersFelled}</b> ·
        best peal chain <b>×${run.stats.bestChain}</b> · charms <b>${run.charms.length}/12</b></p></div>
    </aside>
  </div>`;
}

function enterRoom(roomId) {
  const room = roomById(run.floors, roomId);
  if (!room || !openRooms().includes(roomId)) return;
  run.here = roomId;
  run.floor = room.floor;
  sound.splash();
  if (room.type === 'combat' || room.type === 'elite' || room.type === 'boss') {
    if (room.type === 'boss' && !pending?.bossDoorSeen) {
      pending = { bossDoorSeen: true, roomId };
      view = 'event';
      pending.event = {
        icon: '♩', name: 'The Ninth Bell',
        text: 'The last chamber is waist-deep and warm as breath. The ninth bell hangs '
          + 'within reach of its rope, and below it the First Ringer turns toward you, '
          + 'unhurried. Ring once and the water will let you leave. Or finish the peal.',
        choices: [
          { icon: '♩', title: 'Ring the ninth bell and leave', body: 'One stroke, exactly as taught: not to summon, but to say goodbye.', price: 'End the run, alive', effect: { leave: true } },
          { icon: '⚔', title: 'Face the First Ringer', body: '168 HP of drowned patience, and every intent it owns.', price: 'The final combat', effect: { bossFight: true } },
        ],
      };
      render();
      return;
    }
    startFight(room);
  } else if (room.type === 'event') {
    pending = { event: EVENTS[Math.floor(run.rng() * EVENTS.length)] };
    view = 'event';
  } else if (room.type === 'rest') {
    view = 'rest';
  } else if (room.type === 'shop') {
    pending = shopStock();
    view = 'shop';
  } else if (room.type === 'treasure') {
    const gold = gainGold(run, 55 + Math.floor(run.rng() * 30) + (hasCharm(run, 'plumb-bob') ? 25 : 0));
    const charm = grantCharm();
    pending = { gains: [`◈ +${gold} gold`, charm ? `${CHARM_BY_ID[charm].icon} ${CHARM_BY_ID[charm].name}` : 'no charm left to find'],
      title: 'The Sunken Coffer', sub: 'It opens like it was waiting for your hands specifically.' };
    clearRoom();
    view = 'reward';
    pending.cards = [];
  }
  render();
}

function clearRoom() {
  run.cleared.add(run.here);
  run.stats.rooms += 1;
}

function grantCharm() {
  const pool = unownedCharms(run.charms);
  if (!pool.length) return null;
  const charm = pool[Math.floor(run.rng() * pool.length)];
  run.charms.push(charm.id);
  return charm.id;
}

function startFight(room) {
  const keeperIds = encounterFor(room.floor, room.type, run.rng);
  combat = startCombat(run, keeperIds, room.floor, room.type);
  selectedCard = null;
  focusedCard = 0;
  targetIndex = 0;
  view = 'combat';
  render();
}

/* ---------------- combat ---------------- */

function combatHtml() {
  const c = combat;
  const room = roomById(run.floors, run.here);
  const banner = c.kind === 'boss' ? 'The First Ringer’s Chamber'
    : `${FLOOR_NAMES[c.floor]} · ${c.kind === 'elite' ? 'elite keeper' : 'keepers'} below`;
  const enemies = c.enemies.map((enemy, i) => {
    const intent = enemy.def.intents[enemy.intentIndex % enemy.def.intents.length];
    const hpPct = Math.max(0, Math.round((enemy.hp / enemy.maxHp) * 100));
    return `<div class="enemy ${enemy.def.tier === 'boss' ? 'boss' : ''} ${enemy.dead ? 'dead' : ''} ${i === targetIndex && !enemy.dead ? 'targeted' : ''}"
        data-enemy="${i}" title="${enemy.def.blurb}">
      ${enemy.dead ? '' : `<div class="intent ${intent.kind === 'hit' ? '' : intent.kind === 'guard' ? 'guard' : 'buff'}">
        <span>${intentIcon(intent)}</span> ${intentLabel(intent, enemy.str)}
        <span class="intent-lbl">intent</span></div>`}
      <div class="enemy-art">${keeperArt(enemy.def.art, enemy.def.tier === 'boss')}</div>
      <div class="name">${enemy.def.name}</div>
      <div class="hpwrap"><span class="hpbar"><i style="width:${hpPct}%"></i></span>
        <span class="hpnum">${enemy.hp}/${enemy.maxHp} HP</span></div>
      <div class="status-row">${statusPips(enemy)}</div>
    </div>`;
  }).join('');

  const chain = c.chain;
  const pips = Array.from({ length: 7 }, (_, i) =>
    `<span class="peal-pip ${i < chain.links ? 'lit' : ''}" style="height:${12 + i * 3.4}px"></span>`).join('');
  const log = c.log.slice(-4).map((line) => `<li>${line}</li>`).join('');
  const hand = c.hand.map((entry, i) => {
    const def = cardDef(entry);
    const cost = cardCost(c, entry);
    const extendsChain = chain.lastPitch === null
      || ({ low: 0, mid: 1, high: 2 })[def.pitch] >= ({ low: 0, mid: 1, high: 2 })[chain.lastPitch];
    return cardHtml(entry, {
      index: i, cost, hotkey: i + 1,
      unplayable: cost > c.energy,
      selected: selectedCard === i,
      focused: focusedCard === i && selectedCard === null,
      chainNext: extendsChain && chain.links >= 1 ? (chain.links + 1) : null,
    });
  }).join('');

  return `<div class="combat">
    <div class="floor-banner"><div class="where">Floor ${c.floor + 1} of 9 · ${room ? ROOM_TYPES[room.type].name : ''}</div>
      <div class="who">${banner}</div></div>
    <div class="ringer">
      <div class="portrait">${ringerArt()}</div>
      <div class="plate panel">
        <div class="pname"><span>The Ringer</span><span>${run.hp}/${run.maxHp} HP</span></div>
        <div class="hpbar"><i style="width:${Math.max(0, (run.hp / run.maxHp) * 100)}%"></i></div>
        <div class="prow">
          <span class="block-shield">🛡 Block ${c.block}</span>
          ${statusPips({ block: 0, str: c.str, weak: c.weak, brine: c.brine })}
          ${c.nextAtk ? `<span class="status-pip good">next strike +${c.nextAtk}</span>` : ''}
        </div>
      </div>
    </div>
    <div class="combat-log panel"><h4>Combat ledger</h4><ul>${log || '<li>The water waits.</li>'}</ul></div>
    <div class="enemies ${c.kind === 'boss' ? 'boss-row' : '' }">${enemies}</div>
    <div class="rail">
      <div class="panel"><h4>Peal chain</h4>
        <div class="peal-pips">${pips}</div>
        <p class="peal-note">${chain.links > 0
          ? `<b>×${chain.links} links</b> · <b>+${chain.resonance()} resonance</b>.<br>${chain.nextPitchHint()}.`
          : 'Play <b>low → mid → high</b>: each link adds <b>+2 resonance</b>.'}</p></div>
      <div class="panel"><h4>Floodline · floor ${c.floor + 1}</h4>
        <div class="flood-gauge"><i style="width:${18 + c.floor * 9}%"></i></div>
</div>
    </div>
    <div class="hand-zone">
      <div class="pile draw" data-pile="draw" title="Draw pile — click to read your deck">
        <div><div class="count">${c.drawPile.length}</div><div class="lbl">Draw pile</div></div></div>
      <div class="energy-orb"><div><div class="num">${c.energy}/${c.maxEnergy}</div><div class="lbl">Energy</div></div></div>
      <div class="hand">${hand}</div>
      <div class="pile discard" data-pile="discard" title="Discard pile">
        <div><div class="count">${c.discardPile.length}</div><div class="lbl">Discard</div></div></div>
      <div class="turn-tag">Turn<b>${c.turn}</b></div>
      <div class="end-turn"><button class="btn" id="end-turn">End turn ⏎</button>
        <div class="key-hint" style="margin-top:6px">keepers then act on their intents</div></div>
    </div>
  </div>`;
}

function tryPlay(index) {
  const entry = combat.hand[index];
  if (!entry) return;
  const def = cardDef(entry);
  if (cardCost(combat, entry) > combat.energy) { toast(`Not enough energy for ${def.name}.`); return; }
  if (needsTarget(entry) && combat.enemies.filter((e) => !e.dead).length > 1 && selectedCard !== index) {
    selectedCard = index;
    toast(`${def.name} — choose a keeper (click, or ← → then Enter).`);
    render();
    return;
  }
  resolvePlay(index, targetIndex);
}

function resolvePlay(index, target) {
  const def = cardDef(combat.hand[index]);
  if (playCard(combat, index, target)) {
    sound.ring(def.pitch, def.type === 'strike' ? 1 : 0.7);
    selectedCard = null;
    focusedCard = Math.min(focusedCard, Math.max(0, combat.hand.length - 1));
    if (combat.over) return finishCombat();
    render();
  }
}

function finishCombat() {
  if (!combat.won) {
    run.ending = 'drowned';
    view = 'end';
    sound.splash();
    render();
    return;
  }
  const kind = combat.kind;
  clearRoom();
  heal(run, 3); // catch your breath on the stairs
  if (hasCharm(run, 'salt-cake')) heal(run, 3);
  if (kind === 'boss') {
    run.ending = 'silenced';
    view = 'end';
    sound.peal();
    render();
    return;
  }
  const gold = gainGold(run, kind === 'elite' ? 55 + Math.floor(run.rng() * 25) : 18 + Math.floor(run.rng() * 18));
  const gains = [`◈ +${gold} gold`];
  if (kind === 'elite') {
    const charm = grantCharm();
    if (charm) gains.push(`${CHARM_BY_ID[charm].icon} ${CHARM_BY_ID[charm].name} — ${CHARM_BY_ID[charm].text}`);
    if (hasCharm(run, 'ninth-key')) {
      const second = grantCharm();
      if (second) gains.push(`${CHARM_BY_ID[second].icon} ${CHARM_BY_ID[second].name}`);
    }
  }
  pending = {
    gains,
    title: kind === 'elite' ? 'The elite keeper sinks' : 'The keepers sink',
    sub: 'Choose a chime-card for your deck — mind its pitch, the peal needs a way up.',
    cards: drawRewardCards(3),
  };
  view = 'reward';
  sound.coin();
  render();
}

// Drafted and bought cards sometimes come already attuned to another pitch
// (30%): the tower re-tunes its bells, and a card that rings high where the
// foundry cast it low can save a peal chain.
function maybeAttuned(card) {
  if (run.rng() >= 0.3) return { id: card.id, up: false };
  const options = attunementsFor(card);
  return { id: card.id, up: false, attune: options[Math.floor(run.rng() * options.length)] };
}

function drawRewardCards(count, rarity = null) {
  const pool = REWARD_POOL.filter((c) => !rarity || c.rarity === rarity);
  const picks = [];
  const used = new Set();
  while (picks.length < count && used.size < pool.length) {
    const card = pool[Math.floor(run.rng() * pool.length)];
    if (used.has(card.id)) continue;
    used.add(card.id);
    picks.push(maybeAttuned(card));
  }
  return picks;
}

// Re-tuning at a dry landing or a cracked bell: upgrade the card and, if it
// is not attuned yet, attune it to one of its other pitches.
function retune(entry) {
  entry.up = true;
  if (!entry.attune) {
    const options = attunementsFor(cardDef({ id: entry.id }));
    entry.attune = options[Math.floor(run.rng() * options.length)];
  }
  return entry;
}

/* ---------------- reward / event / rest / shop ---------------- */

function rewardHtml() {
  const cards = (pending.cards || []).map((entry, i) =>
    cardHtml(entry, { big: true, index: i, hotkey: i + 1 })).join('');
  return `<div class="choice-wrap">
    <div class="where">Floor ${run.floor + 1} of 9 · ${FLOOR_NAMES[run.floor]}</div>
    <h2>${pending.title}</h2>
    <p class="sub">${pending.sub}</p>
    <div class="reward-gains">${pending.gains.map((g) => `<span class="gain-chip">${g}</span>`).join('')}</div>
    ${cards ? `<div class="choice-row">${cards}</div>` : ''}
    <div class="choice-foot">
      ${cards ? '<button class="btn ghost" id="skip-reward">Skip the card · +15 gold</button>' : ''}
      <button class="btn" id="to-map">${cards ? 'Take none, climb on' : 'Climb on'} ⏎</button>
    </div>
    <div class="reward-gains" style="margin-top:20px">
      <span class="gain-chip">Deck ${run.deck.length} cards</span>
      <span class="gain-chip">♩ low ×${pitchCounts(run.deck).low} · mid ×${pitchCounts(run.deck).mid} · high ×${pitchCounts(run.deck).high}</span>
      <span class="gain-chip">Charms ${run.charms.length}/12</span>
      <span class="gain-chip">Best peal chain ×${run.stats.bestChain}</span>
    </div>
  </div>`;
}

function eventHtml() {
  const event = pending.event;
  const choices = event.choices.map((choice, i) => `
    <button class="choice-card panel" data-choice="${i}">
      <div class="ic">${choice.icon}</div><h3>${choice.title}</h3>
      <p>${choice.body}</p><div class="price">${choice.price}</div>
    </button>`).join('');
  return `<div class="choice-wrap">
    <div class="where">Floor ${run.floor + 1} of 9 · flooded event</div>
    <h2>${event.icon} ${event.name}</h2>
    <p class="sub">${event.text}</p>
    <div class="choice-row">${choices}</div>
    <div class="choice-foot"><span class="key-hint">choose with mouse or <kbd>1</kbd>–<kbd>3</kbd> — every bargain is final</span></div>
  </div>`;
}

function applyEventEffect(effect) {
  const notes = [];
  if (effect.leave) { run.ending = 'left'; view = 'end'; sound.peal(); render(); return; }
  if (effect.bossFight) { pending = null; startFight(roomById(run.floors, run.here)); return; }
  if (effect.hp) {
    if (effect.hp > 0) notes.push(`Healed ${heal(run, effect.hp)} HP.`);
    else { run.hp = Math.max(1, run.hp + effect.hp); notes.push(`Lost ${-effect.hp} HP.`); }
  }
  if (effect.maxHp) { run.maxHp += effect.maxHp; run.hp += effect.maxHp; notes.push(`Max HP +${effect.maxHp}.`); }
  if (effect.gold) {
    if (effect.gold < 0 && run.gold < -effect.gold) { toast('Not enough gold for that bargain.'); return; }
    notes.push(`${effect.gold > 0 ? '+' : ''}${gainGold(run, effect.gold)} gold.`);
  }
  if (effect.charm) {
    const charm = grantCharm();
    notes.push(charm ? `Gained ${CHARM_BY_ID[charm].name}.` : 'No charms remain unfound.');
  }
  if (effect.rareCard) {
    const [card] = drawRewardCards(1, 'rare');
    run.deck.push(card);
    notes.push(`Added ${cardDef(card).name} to your deck.`);
  }
  if (effect.tradeCard) {
    const i = Math.floor(run.rng() * run.deck.length);
    const [gone] = run.deck.splice(i, 1);
    const [card] = drawRewardCards(1, 'rare');
    run.deck.push(card);
    notes.push(`She took ${cardDef(gone).name}; you carry ${cardDef(card).name} now.`);
  }
  if (effect.upgradeRandom) {
    const candidates = run.deck.filter((e) => !e.up);
    if (candidates.length) {
      const pick = retune(candidates[Math.floor(run.rng() * candidates.length)]);
      notes.push(`Re-tuned ${cardDef(pick).name}.`);
    }
  }
  if (effect.removeStarter) {
    const i = run.deck.findIndex((e) => cardDef(e).rarity === 'starter');
    if (i >= 0) notes.push(`Forgot ${cardDef(run.deck.splice(i, 1)[0]).name}.`);
  }
  clearRoom();
  toast(notes.join(' ') || 'You wade on.');
  view = 'map';
  render();
}

function restHtml() {
  const healAmount = Math.round(run.maxHp * 0.3) + (hasCharm(run, 'candle-stub') ? 12 : 0);
  const upgradeable = run.deck.filter((e) => !e.up).length;
  return `<div class="choice-wrap">
    <div class="where">Floor ${run.floor + 1} of 9 · dry landing</div>
    <h2>♨ A Dry Landing</h2>
    <p class="sub">A candle someone left burning a century ago, still lit. The rope here is dry,
      the stone is warm, and for one room the tower is not trying to drown you.</p>
    <div class="choice-row">
      <button class="choice-card panel" data-rest="heal"><div class="ic">♨</div>
        <h3>Rest by the candle</h3><p>Sleep with your boots on and your deck under your head.</p>
        <div class="price">Heal ${healAmount} HP (now ${run.hp}/${run.maxHp})</div></button>
      <button class="choice-card panel" data-rest="upgrade"><div class="ic">⬆</div>
        <h3>Re-tune a chime</h3><p>File one card’s edge until it rings truer: upgraded (+3 damage or block)
          and attuned to another pitch, forever.</p>
        <div class="price">Upgrade + attune a random card (${upgradeable} not yet tuned)</div></button>
      <button class="choice-card panel" data-rest="leave"><div class="ic">➤</div>
        <h3>Keep descending</h3><p>Rest is a debt the flood collects later. Move.</p>
        <div class="price">Nothing happens</div></button>
    </div>
  </div>`;
}

function shopStock() {
  return {
    cards: drawRewardCards(3).map((entry) => ({
      entry, price: { common: 45, uncommon: 70, rare: 110 }[cardDef(entry).rarity] || 60, sold: false,
    })),
    charmPrice: 130, charmSold: false, removePrice: 60, removed: false,
  };
}

function shopHtml() {
  const cards = pending.cards.map((item, i) => `
    <div style="text-align:center">${cardHtml(item.entry, { big: true, index: i, unplayable: item.sold || run.gold < item.price })}
      <div class="gain-chip" style="margin-top:12px">${item.sold ? 'sold' : `◈ ${item.price} gold — click card to buy`}</div></div>`).join('');
  return `<div class="choice-wrap">
    <div class="where">Floor ${run.floor + 1} of 9 · salvage stall</div>
    <h2>◈ The Salvage Stall</h2>
    <p class="sub">Everything here was someone’s, once. The stall-keeper is a hat on a post,
      but the prices are honest and the gold bowl is real. You carry <b>◈ ${run.gold}</b>.</p>
    <div class="choice-row">${cards}</div>
    <div class="choice-foot">
      <button class="btn ghost" id="buy-charm" ${pending.charmSold || run.gold < pending.charmPrice ? 'disabled' : ''}>
        ${pending.charmSold ? 'Charm sold' : `Buy a bell charm · ◈ ${pending.charmPrice}`}</button>
      <button class="btn ghost" id="buy-remove" ${pending.removed || run.gold < pending.removePrice ? 'disabled' : ''}>
        ${pending.removed ? 'Card forgotten' : `Forget a starter card · ◈ ${pending.removePrice}`}</button>
      <button class="btn" id="to-map">Leave the stall ⏎</button>
    </div>
  </div>`;
}

/* ---------------- ending ---------------- */

function endHtml() {
  const ending = ENDINGS[run.ending] || ENDINGS.drowned;
  const s = run.stats;
  return `<div class="choice-wrap">
    <div class="where">The descent ends · floor ${run.floor + 1} of 9</div>
    <h2>${ending.title}</h2>
    <p class="sub">${ending.text}</p>
    <div class="run-stats">
      <div class="stat panel"><b>${runScore(run)}</b><span>Ledger score</span></div>
      <div class="stat panel"><b>${s.rooms}</b><span>Rooms cleared</span></div>
      <div class="stat panel"><b>${s.keepersFelled}</b><span>Keepers felled</span></div>
      <div class="stat panel"><b>×${s.bestChain}</b><span>Best peal chain</span></div>
      <div class="stat panel"><b>${run.deck.length}</b><span>Cards in deck</span></div>
      <div class="stat panel"><b>${run.charms.length}/12</b><span>Bell charms</span></div>
    </div>
    <div class="choice-foot">
      <button class="btn" id="again" style="font-size:19px;padding:14px 34px">Descend again</button>
      <span class="key-hint">a new seed builds a new tower</span>
    </div>
  </div>`;
}

/* ---------------- input ---------------- */

function bindScreen() {
  const on = (selector, fn) => screenEl.querySelectorAll(selector).forEach((el) => el.addEventListener('click', fn));
  on('#begin', () => beginRun(Math.floor(Math.random() * 1e9)));
  on('#again', () => beginRun(Math.floor(Math.random() * 1e9)));
  on('[data-room]', (e) => enterRoom(e.currentTarget.dataset.room));
  on('[data-enemy]', (e) => {
    targetIndex = Number(e.currentTarget.dataset.enemy);
    if (selectedCard !== null) resolvePlay(selectedCard, targetIndex);
    else render();
  });
  on('.hand .card', (e) => tryPlay(Number(e.currentTarget.dataset.card)));
  on('#end-turn', () => {
    endTurn(combat);
    selectedCard = null;
    focusedCard = 0;
    sound.splash();
    if (combat.over) finishCombat(); else render();
  });
  on('[data-pile]', () => { showDeck = !showDeck; render(); });
  on('.choice-row .card', (e) => {
    const i = Number(e.currentTarget.dataset.card);
    if (view === 'reward') {
      run.deck.push(pending.cards[i]);
      toast(`${cardDef(pending.cards[i]).name} joins your deck (${run.deck.length} cards).`);
      sound.coin();
      view = 'map';
      render();
    } else if (view === 'shop') {
      const item = pending.cards[i];
      if (item.sold || run.gold < item.price) { toast('The bowl is short.'); return; }
      run.gold -= item.price;
      item.sold = true;
      run.deck.push(item.entry);
      toast(`${cardDef(item.entry).name} joins your deck.`);
      sound.coin();
      render();
    }
  });
  on('#skip-reward', () => { gainGold(run, 15); view = 'map'; render(); });
  on('#to-map', () => {
    if (view === 'shop' && !run.cleared.has(run.here)) clearRoom();
    view = 'map';
    render();
  });
  on('[data-choice]', (e) => applyEventEffect(pending.event.choices[Number(e.currentTarget.dataset.choice)].effect));
  on('[data-rest]', (e) => {
    const action = e.currentTarget.dataset.rest;
    if (action === 'heal') {
      const amount = Math.round(run.maxHp * 0.3) + (hasCharm(run, 'candle-stub') ? 12 : 0);
      toast(`You rest. +${heal(run, amount)} HP.`);
    } else if (action === 'upgrade') {
      const candidates = run.deck.filter((entry) => !entry.up);
      if (candidates.length) {
        const pick = retune(candidates[Math.floor(run.rng() * candidates.length)]);
        toast(`Re-tuned: ${cardDef(pick).name}.`);
        sound.ring(cardDef(pick).pitch);
      }
    }
    clearRoom();
    view = 'map';
    render();
  });
  on('#buy-charm', () => {
    run.gold -= pending.charmPrice;
    pending.charmSold = true;
    const charm = grantCharm();
    toast(charm ? `Gained ${CHARM_BY_ID[charm].name} — ${CHARM_BY_ID[charm].text}` : 'No charms remain.');
    sound.coin();
    render();
  });
  on('#buy-remove', () => {
    const i = run.deck.findIndex((entry) => cardDef(entry).rarity === 'starter');
    if (i < 0) { toast('No starter cards left to forget.'); return; }
    run.gold -= pending.removePrice;
    pending.removed = true;
    toast(`Forgot ${cardDef(run.deck.splice(i, 1)[0]).name}.`);
    render();
  });
}

function beginRun(seed) {
  run = newRun(seed);
  combat = null;
  pending = null;
  showDeck = false;
  view = 'map';
  sound.ensure();
  render();
}

addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (key === 'm') { sound.muted = !sound.muted; toast(sound.muted ? 'Sound off.' : 'Sound on.'); return; }
  if (key === 'd' && run) { showDeck = !showDeck; render(); return; }
  if (showDeck) { showDeck = false; render(); return; }
  if (view === 'title' && (key === 'enter' || key === ' ')) { beginRun(Math.floor(Math.random() * 1e9)); return; }
  if (view === 'combat' && combat && !combat.over) {
    if (/^[1-9]$/.test(key)) tryPlay(Number(key) - 1);
    else if (key === 'arrowleft' || key === 'arrowright') {
      const living = combat.enemies.map((en, i) => (en.dead ? -1 : i)).filter((i) => i >= 0);
      const at = living.indexOf(targetIndex);
      targetIndex = living[(at + (key === 'arrowright' ? 1 : living.length - 1)) % living.length];
      render();
    } else if (key === 'enter' && selectedCard !== null) resolvePlay(selectedCard, targetIndex);
    else if (key === 'e' || key === ' ') document.getElementById('end-turn')?.click();
    else if (key === 'escape') { selectedCard = null; render(); }
  } else if (view === 'reward' && /^[1-3]$/.test(key) && pending.cards?.length) {
    screenEl.querySelectorAll('.choice-row .card')[Number(key) - 1]?.click();
  } else if (view === 'event' && /^[1-3]$/.test(key)) {
    screenEl.querySelectorAll('[data-choice]')[Number(key) - 1]?.click();
  } else if ((view === 'reward' || view === 'shop') && key === 'enter') {
    document.getElementById('to-map')?.click();
  } else if (view === 'end' && key === 'enter') beginRun(Math.floor(Math.random() * 1e9));
});

/* ---------------- screenshot staging (?shot=1..4) ----------------
   Real game states, staged deterministically so the four screenshots always
   show the same mid-run moments: elite combat, the tower map, a card reward,
   and the First Ringer. */

function stagedRun() {
  const r = newRun(9);
  r.hp = 47; r.gold = 132; r.floor = 5;
  r.deck = [
    'toll', 'toll', 'toll', 'brace', 'brace', 'brace', 'deep-note', 'rope-pull',
    'clapper-jab', 'cracked-peal', 'salt-lash', 'iron-tongue', 'listen',
    'echo-strike', 'still-water', 'resonant-frame', 'widows-toll', 'chain-rattle',
  ].map((id, i) => ({ id, up: i === 6, ...(i === 10 ? { attune: 'high' } : {}) }));
  r.charms = ['brass-ear', 'dry-gloves', 'iron-clapper', 'salt-cake'];
  r.stats = { rooms: 7, keepersFelled: 11, cardsPlayed: 64, bestChain: 6, goldEarned: 210, damageDealt: 412, turns: 19 };
  // A cleared path down the first five floors, standing on floor 6's door.
  let room = r.floors[0][1];
  for (let f = 0; f < 5; f += 1) {
    r.cleared.add(room.id);
    r.here = room.id;
    room = roomById(r.floors, room.links[0]);
  }
  r.here = r.floors[4][1].id;
  r.cleared.add(r.here);
  return r;
}

function stageShot(n) {
  run = stagedRun();
  if (n === 1) {
    run.hp = 49; // floodline takes 2 on entry, leaving 47
    run.here = run.floors[5].find((r) => r.type === 'elite')?.id || run.floors[5][0].id;
    roomById(run.floors, run.here).type = 'elite';
    combat = startCombat(run, ['mother-of-ropes', 'silt-choirboy'], 5, 'elite');
    combat.turn = 4; combat.energy = 2; combat.block = 11; combat.str = 2;
    combat.hand = ['echo-strike', 'cracked-peal', 'brace', 'clapper-jab', 'deep-note']
      .map((id) => ({ id, up: id === 'deep-note', ...(id === 'brace' ? { attune: 'high' } : {}) }));
    combat.drawPile = run.deck.slice(0, 8);
    combat.discardPile = run.deck.slice(8, 13);
    combat.chain.links = 3; combat.chain.lastPitch = 'mid'; combat.chain.best = 6;
    combat.enemies[0].hp = 52; combat.enemies[0].maxHp = 78;
    combat.enemies[0].vuln = 1; combat.enemies[0].intentIndex = 0;
    combat.enemies[1].hp = 21; combat.enemies[1].maxHp = 34;
    combat.enemies[1].brine = 3; combat.enemies[1].intentIndex = 1;
    combat.log = [
      'Resonant Frame: <b>+2 Fervor</b> for the fight.',
      'Toll hits Mother of Ropes for <b>12</b>.',
      '<b>Peal chain ×3</b> — resonance +4.',
      'Salt Lash hits Silt Choirboy for <b>9</b>. Brine 3.',
      'Mother of Ropes tangles you: <b>Weak 1</b>.',
    ];
    combat.weak = 1;
    targetIndex = 0;
    view = 'combat';
  } else if (n === 2) {
    view = 'map';
  } else if (n === 3) {
    pending = {
      title: 'The elite keeper sinks',
      sub: 'Choose a chime-card for your deck — mind its pitch, the peal needs a way up.',
      gains: ['◈ +68 gold', '♨ Candle Stub — Resting heals 12 more HP.'],
      cards: [{ id: 'ninth-stroke', up: false }, { id: 'perfect-pitch', up: false, attune: 'low' }, { id: 'floodgate-slam', up: false }],
    };
    view = 'reward';
  } else if (n === 4) {
    run.hp = 46; run.floor = 8; // floodline takes 8, leaving 38 run.gold = 96;
    run.here = run.floors[8][0].id;
    for (let f = 0; f < 8; f += 1) run.cleared.add(run.floors[f][0].id);
    combat = startCombat(run, ['first-ringer'], 8, 'boss');
    combat.turn = 6; combat.energy = 3; combat.block = 9; combat.str = 2;
    combat.hand = ['toll', 'cracked-peal', 'echo-strike', 'wax-guard', 'final-stroke']
      .map((id) => ({ id, up: false }));
    combat.drawPile = run.deck.slice(0, 7);
    combat.discardPile = run.deck.slice(7, 13);
    combat.chain.links = 4; combat.chain.lastPitch = 'high'; combat.chain.best = 7;
    combat.enemies[0].hp = 121; combat.enemies[0].maxHp = 168;
    combat.enemies[0].intentIndex = 2; combat.enemies[0].str = 3;
    combat.log = [
      'Widow’s Toll hits The First Ringer for <b>18</b>. Cracked 2.',
      '<b>Peal chain ×4</b> — resonance +6.',
      'The First Ringer swells with <b>+3 Fervor</b>.',
      'Echo Strike hits The First Ringer for <b>21</b>.',
    ];
    view = 'combat';
  }
  render();
}

const shot = Number(params.get('shot'));
if (shot >= 1 && shot <= 4) stageShot(shot);
else render();

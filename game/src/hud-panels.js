// HUD panels: the top bar (HP, gold, deck, charms), the scope footer under
// every screen, and the HTML face of a chime-card.

import { cardDef, PITCH_LABEL } from './chime-cards.js';
import { CHARM_BY_ID } from './bell-charms.js';
import { cardArt } from './tower-paint.js';

export const SCOPE_LINE =
  '<b>288</b> chime-card forms (48 × upgrades × attunements) · <b>14</b> drowned keepers · '
  + '<b>9</b>-floor branching tower · <b>12</b> bell charms · <b>6</b> flooded events · <b>3</b> endings · peal-chain combat';

export function topbarHtml(run, floorLabel) {
  const hpPct = Math.max(0, Math.round((run.hp / run.maxHp) * 100));
  const charms = run.charms.map((id) => {
    const c = CHARM_BY_ID[id];
    return `<span class="charm" title="${c.name} — ${c.text}">${c.icon}</span>`;
  }).join('');
  return `
    <div class="game-title">THE NINTH BELL<small>288 CHIME-CARD FORMS · 9 FLOODED FLOORS · PEAL-CHAIN COMBAT</small></div>
    <div class="hud-chip"><span class="lbl">HP</span><span class="hpbar"><i style="width:${hpPct}%"></i></span><b>${run.hp}/${run.maxHp}</b></div>
    <div class="hud-chip"><span class="lbl">Gold</span><b>◈ ${run.gold}</b></div>
    <div class="hud-chip"><span class="lbl">Deck</span><b>${run.deck.length} cards</b></div>
    <div class="hud-chip"><span class="lbl">Floor</span><b>${floorLabel}</b></div>
    <div class="spacer"></div>
    <div class="charm-row">${charms || '<span class="key-hint">no charms yet</span>'}</div>`;
}

export function cardHtml(entry, opts = {}) {
  const def = cardDef(entry);
  const cost = opts.cost !== undefined ? opts.cost : def.cost;
  const classes = ['card', opts.big ? 'big' : '', opts.unplayable ? 'unplayable' : '',
    opts.selected ? 'selected' : '', opts.focused ? 'focused' : ''].join(' ');
  const chainNext = opts.chainNext
    ? `<span class="chain-next">▲ chain ×${opts.chainNext}</span>` : '';
  return `<button class="${classes}" data-card="${opts.index ?? ''}" aria-label="${def.name}, cost ${cost}, ${def.pitch} pitch">
    <span class="cost">${cost}</span>
    <span class="rarity-gem ${def.rarity === 'starter' ? 'common' : def.rarity}"></span>
    <span class="pitch-tag ${def.pitch}">♩ ${PITCH_LABEL[def.pitch]}</span>
    <span class="art">${cardArt(def)}</span>
    <span class="cname">${def.name}</span>
    <span class="ctype">${def.type}${def.exhaust ? ' · exhaust' : ''}</span>
    <span class="ctext">${def.text}</span>
    ${chainNext}
    ${opts.hotkey ? `<span class="hotkey">${opts.hotkey}</span>` : ''}
  </button>`;
}

export function statusPips(entity) {
  const pips = [];
  if (entity.block > 0) pips.push(`<span class="status-pip good">🛡 Block ${entity.block}</span>`);
  if (entity.str > 0) pips.push(`<span class="status-pip good">▲ Fervor ${entity.str}</span>`);
  if (entity.weak > 0) pips.push(`<span class="status-pip bad">Weak ${entity.weak}</span>`);
  if (entity.vuln > 0) pips.push(`<span class="status-pip bad">Cracked ${entity.vuln}</span>`);
  if (entity.brine > 0) pips.push(`<span class="status-pip bad">Brine ${entity.brine}</span>`);
  if (entity.mark > 0) pips.push(`<span class="status-pip bad">Marked +${entity.mark}</span>`);
  return pips.join('');
}

export function deckOverlayHtml(run) {
  const groups = new Map();
  for (const entry of run.deck) {
    const def = cardDef(entry);
    const key = def.name;
    if (!groups.has(key)) groups.set(key, { def, n: 0 });
    groups.get(key).n += 1;
  }
  const rows = [...groups.values()]
    .sort((a, b) => a.def.name.localeCompare(b.def.name))
    .map(({ def, n }) => `<div class="deck-row"><span class="dot ${def.pitch}"></span>${def.name}
      <span class="key-hint">${def.cost}⚡ ${def.pitch}</span><span class="n">×${n}</span></div>`)
    .join('');
  return `<div class="deck-overlay panel">
    <h3>Your deck — ${run.deck.length} chime-cards</h3>
    <div class="sub">Low → mid → high extends the peal chain. Press <kbd>D</kbd> or click a pile to close.</div>
    <div class="deck-grid">${rows}</div>
  </div>`;
}

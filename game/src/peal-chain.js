// The peal chain — the Ninth Bell's central system. Cards ring low, mid or
// high; playing a card whose pitch is the same or higher than the last one
// extends the chain, and every link adds resonance to strikes and braces.
// Drop to a lower pitch and the peal breaks: the chain resets to that card.

import { PITCH_ORDER } from './chime-cards.js';

export class PealChain {
  constructor(startingLinks = 0) {
    this.links = startingLinks;
    this.lastPitch = null;
    this.best = startingLinks;
    this.bonusPerLink = 2; // resonance granted per link beyond the first
  }

  // Returns { links, resonance, broke } for the card about to resolve.
  play(pitch) {
    const order = PITCH_ORDER[pitch];
    let broke = false;
    if (this.lastPitch === null) {
      this.links = Math.max(this.links, 1);
    } else if (order >= PITCH_ORDER[this.lastPitch]) {
      this.links += 1;
    } else {
      this.links = 1;
      broke = true;
    }
    this.lastPitch = pitch;
    this.best = Math.max(this.best, this.links);
    return { links: this.links, resonance: this.resonance(), broke };
  }

  resonance() {
    return Math.max(0, this.links - 1) * this.bonusPerLink;
  }

  nextPitchHint() {
    if (this.lastPitch === null) return 'any pitch starts the peal';
    if (this.lastPitch === 'low') return 'mid or high extends it';
    if (this.lastPitch === 'mid') return 'mid or high extends it';
    return 'only high extends it now';
  }

  resetTurn() {
    this.links = 0;
    this.lastPitch = null;
  }
}

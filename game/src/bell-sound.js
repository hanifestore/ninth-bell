// Bell sound, synthesized: each pitch rings with the inharmonic partials of
// a real cast bell (hum, prime, tierce, quint, nominal), so a peal chain is
// literally heard rising. No audio files, no network.

const PITCH_FREQ = { low: 196.0, mid: 293.66, high: 440.0 }; // G3 · D4 · A4
const PARTIALS = [
  { ratio: 0.5, gain: 0.55, decay: 2.6 },   // hum
  { ratio: 1.0, gain: 0.9, decay: 1.9 },    // prime
  { ratio: 1.19, gain: 0.42, decay: 1.2 },  // tierce
  { ratio: 1.5, gain: 0.3, decay: 0.9 },    // quint
  { ratio: 2.0, gain: 0.5, decay: 0.7 },    // nominal
  { ratio: 2.74, gain: 0.16, decay: 0.35 },
];

export class BellSound {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (!this.ctx && typeof window !== 'undefined' && window.AudioContext) {
      this.ctx = new window.AudioContext();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  ring(pitch, strength = 1) {
    if (this.muted || !this.ensure()) return;
    const t = this.ctx.currentTime;
    const base = PITCH_FREQ[pitch] || 293.66;
    for (const p of PARTIALS) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = base * p.ratio;
      gain.gain.setValueAtTime(p.gain * 0.16 * strength, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + p.decay);
      osc.connect(gain).connect(this.master);
      osc.start(t);
      osc.stop(t + p.decay + 0.05);
    }
  }

  thud() { this.noiseBurst(90, 0.18, 0.5); }
  splash() { this.noiseBurst(900, 0.32, 0.16); }
  coin() { this.ring('high', 0.45); }

  noiseBurst(freq, seconds, volume) {
    if (this.muted || !this.ensure()) return;
    const t = this.ctx.currentTime;
    const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * seconds, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = freq;
    const gain = this.ctx.createGain();
    gain.gain.value = volume;
    src.connect(filter).connect(gain).connect(this.master);
    src.start(t);
  }

  // The victory peal: low, mid, high, and the ninth bell over all of them.
  peal() {
    this.ring('low', 1);
    setTimeout(() => this.ring('mid', 1), 260);
    setTimeout(() => this.ring('high', 1), 520);
    setTimeout(() => this.ring('low', 1.4), 820);
  }
}

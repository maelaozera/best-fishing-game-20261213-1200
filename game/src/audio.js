'use strict';
/* Lantern Pier — every sound is synthesised with WebAudio.
   No audio files, no network: splashes, reel clicks and the catch bell
   are all built from oscillators and filtered noise. */

const Sound = {
  ctx: null,
  muted: false,
  lastReelClick: 0,

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return true;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    this.ctx = new AC();
    this.startWaves();
    return true;
  },

  /* A soft looping wash of water under everything. */
  startWaves() {
    const ctx = this.ctx;
    const len = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    const gain = ctx.createGain();
    gain.gain.value = 0.05;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.09;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.025;
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
    lfo.start();
    this.waveGain = gain;
  },

  tone(freq, dur, type, gain, slideTo, delay) {
    if (this.muted || !this.ensure()) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    }
    g.gain.setValueAtTime(gain || 0.12, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  },

  noise(dur, filterFreq, gain, type) {
    if (this.muted || !this.ensure()) return;
    const ctx = this.ctx;
    const len = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = type || 'bandpass';
    filter.frequency.value = filterFreq;
    const g = ctx.createGain();
    g.gain.value = gain;
    src.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    src.start();
  },

  castWhoosh() {
    this.noise(0.35, 900, 0.10, 'bandpass');
    this.tone(520, 0.3, 'sine', 0.03, 180);
  },

  splash(big) {
    this.noise(big ? 0.55 : 0.3, big ? 700 : 1100, big ? 0.22 : 0.12, 'lowpass');
    this.tone(big ? 220 : 320, 0.18, 'sine', 0.05, 90);
  },

  pluck() {
    this.tone(880, 0.16, 'triangle', 0.10, 660);
    this.tone(1320, 0.22, 'sine', 0.06, 990, 0.05);
  },

  biteAlarm() {
    this.tone(1175, 0.12, 'square', 0.045);
    this.tone(1175, 0.12, 'square', 0.045, null, 0.14);
  },

  reelClick() {
    const now = performance.now();
    if (now - this.lastReelClick < 70) return;
    this.lastReelClick = now;
    this.noise(0.03, 2600, 0.05, 'highpass');
  },

  strainCreak() {
    this.tone(140, 0.25, 'sawtooth', 0.035, 210);
  },

  lineSnap() {
    this.noise(0.12, 3200, 0.18, 'highpass');
    this.tone(1400, 0.3, 'sine', 0.08, 300);
  },

  catchBell(legendary) {
    const notes = legendary ? [784, 988, 1175, 1568, 2093] : [784, 988, 1319];
    notes.forEach((f, i) => {
      this.tone(f, 0.7, 'sine', 0.11, null, i * 0.11);
      this.tone(f * 2, 0.35, 'sine', 0.03, null, i * 0.11);
    });
  },

  coin() {
    this.tone(1568, 0.1, 'square', 0.04);
    this.tone(2093, 0.22, 'square', 0.04, null, 0.07);
  },

  buyChime() {
    this.tone(659, 0.18, 'triangle', 0.09);
    this.tone(988, 0.3, 'triangle', 0.09, null, 0.09);
  },

  denied() {
    this.tone(196, 0.2, 'square', 0.05, 147);
  },

  gullCry() {
    this.tone(1450, 0.28, 'sawtooth', 0.018, 980);
    this.tone(1320, 0.22, 'sawtooth', 0.014, 900, 0.3);
  },

  toggleMute() {
    this.muted = !this.muted;
    if (this.waveGain) {
      this.waveGain.gain.value = this.muted ? 0 : 0.05;
    }
    return this.muted;
  }
};

// Synthesized Web Audio FX (paper fold, gold wax seal chime, bounce pop, curved flight swoosh)
class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  private ensureCtx(): AudioContext | null {
    if (this.muted) return null;
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    if (!this.ctx) this.ctx = new AC();
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private createNoiseBuffer(audioCtx: AudioContext, durationSec: number): AudioBuffer {
    const len = Math.floor(audioCtx.sampleRate * durationSec);
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.08 * white) / 1.08;
      lastOut = data[i];
    }
    return buf;
  }

  isMuted(): boolean {
    return this.muted;
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    return this.muted;
  }

  unlock(): void {
    this.ensureCtx();
  }

  paperFold(): void {
    const c = this.ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = this.createNoiseBuffer(c, 0.24);
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, now);
    filter.frequency.exponentialRampToValueAtTime(520, now + 0.2);
    filter.Q.value = 1.4;

    const gain = c.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    src.connect(filter).connect(gain).connect(c.destination);
    src.start(now);
    src.stop(now + 0.24);
  }

  sealChime(): void {
    const c = this.ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const notes = [880, 1108.73, 1318.51];
    notes.forEach((freq, idx) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.055;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.075, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.42);
      osc.connect(gain).connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  bouncePop(): void {
    const c = this.ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(490, now + 0.13);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain).connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  swoosh(): void {
    const c = this.ensureCtx();
    if (!c) return;
    const now = c.currentTime;

    const src = c.createBufferSource();
    src.buffer = this.createNoiseBuffer(c, 0.92);

    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(2.0, now);
    filter.frequency.setValueAtTime(220, now);
    filter.frequency.exponentialRampToValueAtTime(2400, now + 0.34);
    filter.frequency.exponentialRampToValueAtTime(420, now + 0.86);

    const gain = c.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.55, now + 0.16);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.88);

    src.connect(filter).connect(gain).connect(c.destination);
    src.start(now);
    src.stop(now + 0.9);

    const osc = c.createOscillator();
    const oGain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(1080, now + 0.45);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.72);
    oGain.gain.setValueAtTime(0.001, now);
    oGain.gain.linearRampToValueAtTime(0.045, now + 0.18);
    oGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.74);
    osc.connect(oGain).connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.76);
  }

  catScratch(): void {
    const c = this.ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = this.createNoiseBuffer(c, 0.22);

    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(3.2, now);
    filter.frequency.setValueAtTime(3200, now);
    filter.frequency.exponentialRampToValueAtTime(850, now + 0.18);

    const gain = c.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.42, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    src.connect(filter).connect(gain).connect(c.destination);
    src.start(now);
    src.stop(now + 0.22);
  }

  confettiPop(): void {
    const c = this.ensureCtx();
    if (!c) return;
    const now = c.currentTime;

    // Punchy festive pop
    const pop = c.createOscillator();
    const popGain = c.createGain();
    pop.type = 'triangle';
    pop.frequency.setValueAtTime(190, now);
    pop.frequency.exponentialRampToValueAtTime(640, now + 0.09);
    pop.frequency.exponentialRampToValueAtTime(120, now + 0.2);
    popGain.gain.setValueAtTime(0.001, now);
    popGain.gain.linearRampToValueAtTime(0.32, now + 0.015);
    popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    pop.connect(popGain).connect(c.destination);
    pop.start(now);
    pop.stop(now + 0.24);

    // Bright celebratory chord shimmer
    const freqs = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    freqs.forEach((f, i) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      const t = now + 0.05 + i * 0.045;
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.07, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.55);
      osc.connect(g).connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.58);
    });
  }
}

export const SoundFX = new SoundEngine();

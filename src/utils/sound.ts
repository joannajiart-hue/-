class PixelAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    volume = 0.08,
    delay = 0,
    slideToFreq?: number
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(slideToFreq, now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick() {
    this.playTone(520, 0.06, 'triangle', 0.06, 0, 640);
  }

  public playEat() {
    // Cozy crunchy nibbles
    this.playTone(440, 0.06, 'square', 0.035, 0, 360);
    this.playTone(520, 0.06, 'square', 0.035, 0.09, 410);
    this.playTone(580, 0.08, 'triangle', 0.06, 0.18, 680);
  }

  public playDrink() {
    // Bubbly water drop notes
    this.playTone(520, 0.08, 'sine', 0.08, 0, 760);
    this.playTone(660, 0.09, 'sine', 0.08, 0.11, 940);
    this.playTone(880, 0.12, 'sine', 0.07, 0.22, 1080);
  }

  public playWheelTick() {
    this.playTone(300, 0.035, 'triangle', 0.04, 0, 240);
  }

  public playWheelFinish() {
    this.playTone(523.25, 0.1, 'triangle', 0.08, 0);
    this.playTone(659.25, 0.1, 'triangle', 0.08, 0.09);
    this.playTone(783.99, 0.12, 'triangle', 0.08, 0.18);
    this.playTone(1046.5, 0.22, 'triangle', 0.09, 0.28);
  }

  public playPet() {
    // Cute hamster squeak + soft mochi bounce
    this.playTone(680, 0.09, 'sine', 0.075, 0, 920);
    this.playTone(860, 0.11, 'sine', 0.065, 0.08, 1060);
  }

  public playClean() {
    this.playTone(587.33, 0.07, 'sine', 0.07, 0);
    this.playTone(880, 0.09, 'sine', 0.07, 0.07);
    this.playTone(1174.66, 0.14, 'triangle', 0.07, 0.14);
  }

  public playCoin() {
    this.playTone(987.77, 0.08, 'square', 0.04, 0);
    this.playTone(1318.51, 0.18, 'square', 0.04, 0.08);
  }

  public playHappyBonus() {
    this.playTone(659.25, 0.09, 'triangle', 0.06, 0);
    this.playTone(783.99, 0.09, 'triangle', 0.06, 0.09);
    this.playTone(987.77, 0.12, 'triangle', 0.06, 0.18);
    this.playTone(1318.51, 0.18, 'triangle', 0.06, 0.27);
  }

  public playBuy() {
    this.playTone(523.25, 0.08, 'triangle', 0.08, 0);
    this.playTone(659.25, 0.08, 'triangle', 0.08, 0.08);
    this.playTone(783.99, 0.08, 'triangle', 0.08, 0.16);
    this.playTone(1046.5, 0.2, 'triangle', 0.09, 0.24);
  }

  public playWarning() {
    this.playTone(340, 0.1, 'triangle', 0.06, 0, 280);
  }

  public playGroom() {
    this.playTone(620, 0.05, 'sine', 0.035, 0, 740);
    this.playTone(720, 0.05, 'sine', 0.035, 0.14, 840);
  }

  public playSandBath() {
    this.playTone(380, 0.05, 'triangle', 0.03, 0, 440);
    this.playTone(430, 0.05, 'triangle', 0.03, 0.12, 360);
  }

  public playSniff() {
    this.playTone(540, 0.04, 'sine', 0.03, 0, 620);
    this.playTone(580, 0.04, 'sine', 0.03, 0.09, 650);
  }

  public playStartledBoing() {
    this.playTone(420, 0.09, 'triangle', 0.08, 0, 1080);
    this.playTone(880, 0.08, 'sine', 0.06, 0.08, 1240);
  }

  public playWheelTapBoost(taps: number) {
    const clamped = Math.min(taps, 55);
    const baseFreq = 410 + clamped * 13;
    this.playTone(baseFreq, 0.045, 'triangle', 0.06, 0, baseFreq * 1.28);
    if (taps >= 30) {
      this.playTone(baseFreq * 1.45, 0.035, 'sine', 0.035, 0.015, baseFreq * 1.8);
    }
  }

  public playWheelTierFanfare(tier: 1 | 2 | 3 | 4) {
    if (tier === 4) {
      this.playTone(587.33, 0.09, 'triangle', 0.08, 0);
      this.playTone(783.99, 0.09, 'triangle', 0.08, 0.07);
      this.playTone(987.77, 0.09, 'triangle', 0.08, 0.14);
      this.playTone(1174.66, 0.12, 'triangle', 0.09, 0.21);
      this.playTone(1567.98, 0.26, 'sine', 0.09, 0.3);
      return;
    }
    if (tier === 3) {
      this.playTone(523.25, 0.09, 'triangle', 0.08, 0);
      this.playTone(659.25, 0.09, 'triangle', 0.08, 0.08);
      this.playTone(987.77, 0.18, 'triangle', 0.09, 0.16);
      return;
    }
    this.playWheelFinish();
  }

  public playSnackFinish(kind: 'NORMAL' | 'BUFF' | 'JACKPOT') {
    if (kind === 'JACKPOT') {
      this.playCoin();
      this.playTone(1046.5, 0.14, 'triangle', 0.08, 0.14);
      return;
    }
    if (kind === 'BUFF') {
      this.playTone(783.99, 0.08, 'sine', 0.07, 0);
      this.playTone(987.77, 0.09, 'sine', 0.07, 0.08);
      this.playTone(1318.51, 0.15, 'triangle', 0.08, 0.16);
      return;
    }
    this.playTone(620, 0.06, 'sine', 0.06, 0, 780);
    this.playTone(860, 0.09, 'sine', 0.055, 0.07, 980);
  }

  public playShutter() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Crisp mechanical shutter click + tiny filtered noise burst ("咔嚓")
    const bufferSize = Math.floor(ctx.sampleRate * 0.045);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
    }

    const playNoiseBurst = (startOffset: number, filterFreq: number, vol: number) => {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(filterFreq, now + startOffset);
      filter.Q.setValueAtTime(1.4, now + startOffset);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(vol, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + 0.045);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now + startOffset);
    };

    // First leaf click ("咔")
    playNoiseBurst(0, 2600, 0.24);
    this.playTone(1350, 0.028, 'triangle', 0.065, 0, 620);

    // Second leaf snap ("嚓")
    playNoiseBurst(0.055, 3400, 0.28);
    this.playTone(1780, 0.032, 'triangle', 0.055, 0.055, 920);
  }
}

export const soundEngine = new PixelAudioEngine();

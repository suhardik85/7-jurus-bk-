import { AudioSettings } from '../types/game';

class ProceduralAudioEngine {
  private ctx: AudioContext | null = null;
  private settings: AudioSettings = {
    musicEnabled: true,
    sfxEnabled: true,
    volume: 0.45,
  };
  private musicTimer: number | null = null;
  private musicStep = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public updateSettings(next: AudioSettings) {
    this.settings = { ...next };
    if (!this.settings.musicEnabled) {
      this.stopMusic();
    } else {
      this.startMusic();
    }
  }

  public getSettings(): AudioSettings {
    return this.settings;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainScale = 0.2,
    delay = 0,
    slideToFreq?: number
  ) {
    if (!this.settings.sfxEnabled) return;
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

    const peak = Math.max(0.001, this.settings.volume * gainScale);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick() {
    this.playTone(540, 0.07, 'triangle', 0.14, 0, 680);
  }

  public playStep() {
    this.playTone(150 + Math.random() * 25, 0.045, 'sine', 0.05, 0, 110);
  }

  public playClue() {
    this.playTone(523.25, 0.12, 'triangle', 0.2, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.2, 0.08);
    this.playTone(783.99, 0.22, 'sine', 0.22, 0.16);
  }

  public playCorrect() {
    this.playTone(587.33, 0.11, 'sine', 0.2, 0);
    this.playTone(880, 0.2, 'triangle', 0.22, 0.09);
  }

  public playWrong() {
    this.playTone(290, 0.14, 'sine', 0.15, 0, 230);
    this.playTone(220, 0.18, 'sine', 0.12, 0.12, 195);
  }

  public playPuzzle() {
    this.playTone(440, 0.1, 'triangle', 0.18, 0);
    this.playTone(554.37, 0.12, 'triangle', 0.18, 0.07);
  }

  public playXp() {
    this.playTone(740, 0.09, 'sine', 0.16, 0);
    this.playTone(987.77, 0.16, 'sine', 0.16, 0.06);
  }

  public playBadge() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.28, 'triangle', 0.22, idx * 0.1);
    });
  }

  public playUnlock() {
    this.playTone(493.88, 0.15, 'triangle', 0.18, 0);
    this.playTone(739.99, 0.25, 'sine', 0.2, 0.12);
  }

  public playVictory() {
    const melody = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5];
    const delays = [0, 0.11, 0.22, 0.34, 0.5, 0.65];
    melody.forEach((n, i) => {
      this.playTone(n, i === melody.length - 1 ? 0.55 : 0.16, 'triangle', 0.24, delays[i]);
    });
  }

  public startMusic() {
    if (!this.settings.musicEnabled || this.musicTimer !== null) return;
    // Gentle cheerful mystery-academy marimba/pad progression
    const pattern = [
      261.63, 329.63, 392.0, 329.63,
      293.66, 349.23, 440.0, 349.23,
      246.94, 329.63, 392.0, 493.88,
      261.63, 392.0, 523.25, 392.0,
    ];
    this.musicTimer = window.setInterval(() => {
      if (!this.settings.musicEnabled) return;
      const ctx = this.ctx;
      if (!ctx || ctx.state !== 'running') return;
      const freq = pattern[this.musicStep % pattern.length];
      this.musicStep += 1;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      const peak = Math.max(0.0005, this.settings.volume * 0.045);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peak, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.48);
    }, 520);
  }

  public stopMusic() {
    if (this.musicTimer !== null) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const audioEngine = new ProceduralAudioEngine();

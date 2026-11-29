import { EnemyKind, LevelTheme } from './types';

export type MusicMood = 'none' | 'explore' | 'boss' | 'memory';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private oceanNode: AudioNode | null = null;
  private oceanGain: GainNode | null = null;

  private musicVol = 0.55;
  private sfxVol = 0.7;
  private muted = false;
  private mood: MusicMood = 'none';
  private activeTheme: LevelTheme = 'shore';
  private activeBossKind: EnemyKind | null = null;
  private stepTimer: number | null = null;
  private stepIdx = 0;

  private ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain.connect(this.ctx.destination);
      this.sfxGain.connect(this.ctx.destination);
      this.applyVolumes();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public unlock() {
    this.ensureContext();
  }

  public setVolumes(music: number, sfx: number, muted: boolean) {
    this.musicVol = music;
    this.sfxVol = sfx;
    this.muted = muted;
    this.applyVolumes();
  }

  private applyVolumes() {
    if (!this.ctx || !this.musicGain || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    this.musicGain.gain.setTargetAtTime(this.muted ? 0 : this.musicVol * 0.45, now, 0.08);
    this.sfxGain.gain.setTargetAtTime(this.muted ? 0 : this.sfxVol * 0.55, now, 0.04);
  }

  public setMusicMood(
    nextMood: MusicMood,
    theme: LevelTheme = this.activeTheme,
    bossKind: EnemyKind | null = this.activeBossKind
  ) {
    if (
      this.mood === nextMood &&
      this.activeTheme === theme &&
      this.activeBossKind === bossKind
    ) {
      return;
    }
    this.mood = nextMood;
    this.activeTheme = theme;
    this.activeBossKind = bossKind;
    if (this.stepTimer !== null) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
    this.stepIdx = 0;
    if (nextMood === 'none') {
      this.stopOcean();
      return;
    }
    this.ensureContext();
    this.startOcean(nextMood === 'boss' ? 0.04 : 0.08);

    const bossInterval =
      bossKind === 'tide_heart' || bossKind === 'admiral_veyr'
        ? 195
        : bossKind === 'clock_warden'
        ? 210
        : 230;
    const exploreInterval =
      theme === 'citadel' || theme === 'final_tide' ? 410 : theme === 'silent_kingdom' ? 520 : 470;
    const intervalMs =
      nextMood === 'boss' ? bossInterval : nextMood === 'memory' ? 680 : exploreInterval;
    this.tickMusic();
    this.stepTimer = window.setInterval(() => this.tickMusic(), intervalMs);
  }

  private startOcean(level: number) {
    if (!this.ctx || !this.musicGain) return;
    if (!this.oceanNode) {
      const bufferSize = this.ctx.sampleRate * 2;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 2.8;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 340;

      const gain = this.ctx.createGain();
      gain.gain.value = level;

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);
      noise.start();
      this.oceanNode = noise;
      this.oceanGain = gain;
    } else if (this.oceanGain) {
      this.oceanGain.gain.setTargetAtTime(level, this.ctx.currentTime, 0.4);
    }
  }

  private stopOcean() {
    if (this.oceanGain && this.ctx) {
      this.oceanGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.2);
    }
  }

  private tickMusic() {
    if (!this.ctx || !this.musicGain || this.muted) return;
    if (this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;

    if (this.mood === 'explore') {
      const scales: Record<LevelTheme, number[]> = {
        shore: [146.83, 220.0, 261.63, 293.66, 329.63, 349.23, 293.66, 220.0, 174.61, 220.0, 261.63, 349.23, 329.63, 261.63, 220.0, 196.0],
        ship: [164.81, 196.0, 246.94, 293.66, 329.63, 293.66, 246.94, 196.0, 146.83, 196.0, 246.94, 329.63, 293.66, 246.94, 185.0, 164.81],
        silent_kingdom: [220.0, 261.63, 329.63, 440.0, 392.0, 329.63, 293.66, 261.63, 196.0, 246.94, 293.66, 392.0, 329.63, 293.66, 246.94, 220.0],
        citadel: [130.81, 196.0, 233.08, 261.63, 311.13, 261.63, 233.08, 196.0, 155.56, 196.0, 261.63, 311.13, 293.66, 233.08, 196.0, 174.61],
        void_throne: [110.0, 164.81, 207.65, 220.0, 261.63, 220.0, 196.0, 164.81, 130.81, 196.0, 220.0, 261.63, 246.94, 207.65, 164.81, 146.83],
        final_tide: [146.83, 174.61, 220.0, 277.18, 293.66, 349.23, 277.18, 220.0, 130.81, 174.61, 220.0, 293.66, 261.63, 220.0, 174.61, 146.83],
      };
      const scale = scales[this.activeTheme] ?? scales.shore;
      const freq = scale[this.stepIdx % scale.length];
      this.playPianoNote(freq, now, 1.35, 0.22);
      if (this.stepIdx % 8 === 0) {
        this.playPadNote(freq * 0.5, now, 3.2, 0.14);
      }
    } else if (this.mood === 'memory') {
      const notes = [220.0, 261.63, 329.63, 392.0, 349.23, 329.63, 293.66, 261.63];
      const freq = notes[this.stepIdx % notes.length];
      this.playPianoNote(freq, now, 1.8, 0.24);
      if (this.stepIdx % 4 === 0) {
        this.playPadNote(freq * 0.5, now, 2.6, 0.16);
      }
    } else if (this.mood === 'boss') {
      const bossKey = this.activeBossKind;
      const bassPattern =
        bossKey === 'clock_warden'
          ? [130.81, 130.81, 155.56, 130.81, 174.61, 155.56, 146.83, 123.47]
          : bossKey === 'admiral_veyr' || bossKey === 'tide_heart'
          ? [98.0, 98.0, 116.54, 130.81, 146.83, 130.81, 116.54, 92.5]
          : [110, 110, 130.81, 110, 146.83, 110, 123.47, 98];
      const leadPattern =
        bossKey === 'clock_warden'
          ? [261.63, 0, 311.13, 349.23, 392.0, 0, 349.23, 311.13, 261.63, 293.66, 311.13, 0, 246.94, 261.63, 311.13, 0]
          : bossKey === 'tide_heart'
          ? [196.0, 233.08, 293.66, 0, 349.23, 311.13, 293.66, 233.08, 220.0, 261.63, 329.63, 0, 392.0, 349.23, 293.66, 0]
          : [220, 0, 261.63, 293.66, 329.63, 0, 349.23, 329.63, 293.66, 261.63, 220, 0, 196, 220, 246.94, 0];
      const bass = bassPattern[this.stepIdx % bassPattern.length];
      const lead = leadPattern[this.stepIdx % leadPattern.length];
      this.playBrassBass(bass, now, 0.2, 0.22);
      if (lead > 0) {
        this.playPianoNote(lead, now, 0.35, 0.16);
      }
      if (this.stepIdx % 2 === 0) {
        this.playTimpani(now, this.stepIdx % 4 === 0 ? 0.25 : 0.12);
      }
    }
    this.stepIdx++;
  }

  private playPianoNote(freq: number, time: number, dur: number, vol: number) {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc2.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    osc2.frequency.setValueAtTime(freq * 2, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, time);
    filter.frequency.exponentialRampToValueAtTime(320, time + dur);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    osc.start(time);
    osc2.start(time);
    osc.stop(time + dur + 0.05);
    osc2.stop(time + dur + 0.05);
  }

  private playPadNote(freq: number, time: number, dur: number, vol: number) {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.6);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + dur + 0.05);
  }

  private playBrassBass(freq: number, time: number, dur: number, vol: number) {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, time);
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + dur + 0.03);
  }

  private playTimpani(time: number, vol: number) {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(95, time);
    osc.frequency.exponentialRampToValueAtTime(38, time + 0.18);
    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 0.24);
  }

  // --- SFX ---
  public playSword(combo = 1) {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    const base = combo >= 4 ? 620 : combo === 3 ? 520 : combo === 2 ? 440 : 380;
    const dur = combo >= 4 ? 0.16 : 0.1;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(combo >= 4 ? 95 : 115, now + dur);
    gain.gain.setValueAtTime(combo >= 4 ? 0.23 : 0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur + 0.02);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + dur + 0.03);

    if (combo >= 4) {
      const sub = this.ctx.createOscillator();
      const subGain = this.ctx.createGain();
      sub.type = 'triangle';
      sub.frequency.setValueAtTime(175, now);
      sub.frequency.exponentialRampToValueAtTime(62, now + 0.16);
      subGain.gain.setValueAtTime(0.2, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
      sub.connect(subGain);
      subGain.connect(this.sfxGain);
      sub.start(now);
      sub.stop(now + 0.18);
    }
  }

  public playHit(heavy = false) {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(heavy ? 180 : 250, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + (heavy ? 0.16 : 0.09));
    gain.gain.setValueAtTime(heavy ? 0.32 : 0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.17 : 0.1));
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  public playHollowFlame() {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc2.type = 'triangle';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.22);
    osc.frequency.exponentialRampToValueAtTime(130, now + 0.45);
    osc2.frequency.setValueAtTime(240, now);
    osc2.frequency.exponentialRampToValueAtTime(660, now + 0.25);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc2.start(now);
    osc.stop(now + 0.5);
    osc2.stop(now + 0.5);
  }

  public playJump(isDouble = false) {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isDouble ? 300 : 210, now);
    osc.frequency.exponentialRampToValueAtTime(isDouble ? 560 : 410, now + 0.12);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  public playCoin() {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.setValueAtTime(1318.5, now + 0.06);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  public playCheckpoint() {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    [329.63, 440, 523.25, 659.25].forEach((freq, i) => {
      this.playPianoSfx(freq, now + i * 0.08, 0.45, 0.15);
    });
  }

  private playPianoSfx(freq: number, time: number, dur: number, vol: number) {
    if (!this.ctx || !this.sfxGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);
    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  public playHurt() {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.linearRampToValueAtTime(75, now + 0.22);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  public playParry(perfect = true) {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc2.type = 'sine';
    osc.frequency.setValueAtTime(perfect ? 980 : 520, now);
    osc.frequency.exponentialRampToValueAtTime(perfect ? 1480 : 320, now + 0.14);
    osc2.frequency.setValueAtTime(perfect ? 1320 : 410, now);
    gain.gain.setValueAtTime(perfect ? 0.28 : 0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc2.start(now);
    osc.stop(now + 0.22);
    osc2.stop(now + 0.22);
  }

  public playHeal() {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    [392.0, 523.25, 659.25].forEach((freq, i) => {
      this.playPianoSfx(freq, now + i * 0.06, 0.35, 0.16);
    });
  }

  public playUiClick() {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(540, now);
    osc.frequency.exponentialRampToValueAtTime(720, now + 0.05);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.08);
  }
}

export const soundEngine = new SoundEngine();

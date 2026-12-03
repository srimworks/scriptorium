import type { RaidEvent, SpellKind, WardKind } from '../game/raidTypes';

export type MusicMood = 'vigil' | 'raid';

class SoundDirector {
  private ctx: AudioContext | null = null;
  private vigilAudio: HTMLAudioElement | null = null;
  private raidAudio: HTMLAudioElement | null = null;
  private currentMood: MusicMood = 'vigil';
  private started = false;
  private bgmVolume = 0.55;
  private sfxVolume = 0.65;
  private muted = false;
  private crossfadeTimer: number | null = null;

  public unlockAndStart(mood: MusicMood = 'vigil'): void {
    this.currentMood = mood;
    if (typeof window === 'undefined') return;

    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    if (!this.vigilAudio) {
      this.vigilAudio = new Audio('./assets/audio/crypt-vigil.mp3');
      this.vigilAudio.loop = true;
      this.vigilAudio.preload = 'auto';
      this.vigilAudio.volume = 0;
    }
    if (!this.raidAudio) {
      this.raidAudio = new Audio('./assets/audio/exorcism-raid.mp3');
      this.raidAudio.loop = true;
      this.raidAudio.preload = 'auto';
      this.raidAudio.volume = 0;
    }

    if (!this.started) {
      this.started = true;
      void this.vigilAudio.play().catch(() => {});
      void this.raidAudio.play().catch(() => {});
    }

    this.applyVolumes(true);
  }

  public setMood(mood: MusicMood): void {
    if (this.currentMood === mood && this.started) return;
    this.currentMood = mood;
    if (this.started) {
      this.applyVolumes(true);
    }
  }

  public setBgmVolume(vol: number): void {
    this.bgmVolume = Math.max(0, Math.min(1, vol));
    this.applyVolumes(false);
  }

  public setSfxVolume(vol: number): void {
    this.sfxVolume = Math.max(0, Math.min(1, vol));
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    this.applyVolumes(false);
  }

  public getState() {
    return {
      started: this.started,
      mood: this.currentMood,
      bgmVolume: this.bgmVolume,
      sfxVolume: this.sfxVolume,
      muted: this.muted,
    };
  }

  private applyVolumes(smooth: boolean): void {
    if (!this.vigilAudio || !this.raidAudio) return;
    const targetVigil = this.muted ? 0 : this.currentMood === 'vigil' ? this.bgmVolume : 0;
    const targetRaid = this.muted ? 0 : this.currentMood === 'raid' ? this.bgmVolume : 0;

    if (this.crossfadeTimer !== null) {
      window.clearInterval(this.crossfadeTimer);
      this.crossfadeTimer = null;
    }

    if (!smooth) {
      this.vigilAudio.volume = targetVigil;
      this.raidAudio.volume = targetRaid;
      return;
    }

    const steps = 18;
    let step = 0;
    const startVigil = this.vigilAudio.volume;
    const startRaid = this.raidAudio.volume;

    this.crossfadeTimer = window.setInterval(() => {
      step += 1;
      const t = Math.min(1, step / steps);
      if (this.vigilAudio) this.vigilAudio.volume = Math.max(0, Math.min(1, startVigil + (targetVigil - startVigil) * t));
      if (this.raidAudio) this.raidAudio.volume = Math.max(0, Math.min(1, startRaid + (targetRaid - startRaid) * t));
      if (t >= 1 && this.crossfadeTimer !== null) {
        window.clearInterval(this.crossfadeTimer);
        this.crossfadeTimer = null;
      }
    }, 55);
  }

  public playEvents(events: RaidEvent[]): void {
    if (this.muted || this.sfxVolume <= 0.01 || !this.ctx || this.ctx.state !== 'running') return;
    for (const ev of events.slice(0, 4)) {
      switch (ev.type) {
        case 'ward-built':
        case 'ward-upgraded':
          this.playTone(ev.type === 'ward-upgraded' ? 520 : 280, 740, 0.14, 'triangle', 0.22);
          break;
        case 'ward-fired':
          this.playWardShot(ev.wardKind ?? 'treeshake', Boolean(ev.isCrit));
          break;
        case 'stake-fired':
          this.playTone(980, 420, 0.08, 'sawtooth', 0.16);
          break;
        case 'exorcised':
          this.playChord([587.33, 880, 1174.66], 0.28, 0.18);
          break;
        case 'spell-cast':
          this.playSpellSfx(ev.spellKind ?? 'freeze');
          break;
        case 'altar-hit':
          this.playTone(130, 58, 0.26, 'sawtooth', 0.3);
          break;
        case 'wave-started':
          this.playBellGong(98);
          break;
        case 'victory':
          this.playBellGong(146.83);
          this.playChord([293.66, 369.99, 440, 587.33], 0.9, 0.22);
          break;
        default:
          break;
      }
    }
  }

  public playBellGong(baseHz = 98): void {
    if (this.muted || this.sfxVolume <= 0.01 || !this.ctx || this.ctx.state !== 'running') return;
    // Authentic Undertaker-style bronze cathedral bell partials
    const partials: Array<[number, number, number]> = [
      [0.5, 1.8, 0.16],
      [1.0, 2.2, 0.24],
      [1.183, 1.6, 0.16],
      [2.0, 1.2, 0.12],
      [2.76, 0.7, 0.08],
    ];
    partials.forEach(([ratio, dur, peak]) => {
      this.playTone(baseHz * ratio, baseHz * ratio * 0.995, dur, 'sine', peak);
    });
  }

  private playWardShot(kind: WardKind, isCrit: boolean): void {
    if (kind === 'treeshake') this.playTone(620, 310, 0.07, 'sine', isCrit ? 0.16 : 0.1);
    else if (kind === 'ballista') this.playTone(840, 220, 0.08, 'triangle', isCrit ? 0.18 : 0.11);
    else if (kind === 'tesla') this.playTone(1180, 460, 0.09, 'sawtooth', isCrit ? 0.14 : 0.09);
    else this.playTone(440, 330, 0.11, 'sine', 0.1);
  }

  private playSpellSfx(spell: SpellKind): void {
    if (spell === 'freeze') this.playChord([783.99, 1046.5, 1567.98], 0.45, 0.2);
    else if (spell === 'chain') this.playTone(1320, 260, 0.35, 'sawtooth', 0.22);
    else this.playChord([220, 440, 659.25, 880], 0.85, 0.26);
  }

  private playTone(
    startFreq: number,
    endFreq: number,
    durationSec: number,
    type: OscillatorType,
    gainPeak: number,
  ): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + durationSec);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak * this.sfxVolume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  private playChord(freqs: number[], durationSec: number, gainPeak: number): void {
    freqs.forEach((f, idx) => {
      this.playTone(f, f * 1.005, durationSec, idx % 2 === 0 ? 'triangle' : 'sine', gainPeak / freqs.length);
    });
  }
}

export const soundDirector = new SoundDirector();

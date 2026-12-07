// Safari (desktop and iOS) only exposes the Web Audio API constructor under
// its old vendor-prefixed name — lib.dom.d.ts has no `webkitAudioContext`
// on Window since it was never standardized, so this declares the one
// fallback property both this file and useLessonRun.ts read.
declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext;
  }
}

// Web Audio API Synthesizer and Audio Engine for Robot Game
class AudioEngine {
  private ctx: AudioContext | null = null;
  private initialized = false;
  private musicPlaying = false;
  private sfxEnabled = true;
  private masterVolume = 0.7;
  private musicVolume = 0.6;
  private sfxVolume = 0.8;
  private activeTrack: 'cyberpunk' | 'synthwave' | 'chiptune' | 'drone' = 'cyberpunk';
  private subscribers: Array<() => void> = [];
  private musicInterval: ReturnType<typeof setInterval> | null = null;

  constructor() {}

  public init() {
    if (this.initialized && this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return;
    }
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.initialized = true;
        if (this.ctx.state === 'suspended') {
          this.ctx.resume();
        }
      }
    } catch (e) {
      console.warn("Web Audio API not supported or blocked:", e);
    }
  }

  public subscribe(cb: () => void) {
    this.subscribers.push(cb);
    return () => {
      this.subscribers = this.subscribers.filter(s => s !== cb);
    };
  }

  private notify() {
    this.subscribers.forEach(cb => cb());
  }

  public getInitialized() { return this.initialized; }
  public getMusicPlaying() { return this.musicPlaying; }
  public getSFXEnabled() { return this.sfxEnabled; }
  public getMasterVolume() { return this.masterVolume; }
  public getMusicVolume() { return this.musicVolume; }
  public getSFXVolume() { return this.sfxVolume; }
  public getActiveTrack() { return this.activeTrack; }

  public setMasterVolume(v: number) {
    this.masterVolume = Math.max(0, Math.min(1, v));
    this.notify();
  }

  public setMusicVolume(v: number) {
    this.musicVolume = Math.max(0, Math.min(1, v));
    this.notify();
  }

  public setSFXVolume(v: number) {
    this.sfxVolume = Math.max(0, Math.min(1, v));
    this.notify();
  }

  public setSFXEnabled(val: boolean) {
    this.sfxEnabled = val;
    this.notify();
  }

  public setTrack(track: 'cyberpunk' | 'synthwave' | 'chiptune' | 'drone') {
    this.activeTrack = track;
    if (this.musicPlaying) {
      this.stopMusic();
      this.startMusic();
    }
    this.notify();
  }

  public toggleMusic() {
    if (this.musicPlaying) {
      this.stopMusic();
    } else {
      this.startMusic();
    }
  }

  public startMusic() {
    this.init();
    if (this.musicPlaying || !this.ctx) return;
    this.musicPlaying = true;
    this.notify();

    let step = 0;
    // Cyberpunk / Synthwave scale (D minor / F major)
    const bassNotes = [73.42, 73.42, 82.41, 65.41, 73.42, 98.00, 87.31, 65.41]; // D2, E2, C2, etc.
    const leadNotes = [293.66, 349.23, 440, 523.25, 587.33, 523.25, 440, 349.23]; // D4, F4, A4, C5, D5...
    const arpNotes = [146.83, 220, 293.66, 349.23, 440, 587.33, 440, 349.23];

    const tempo = this.activeTrack === 'synthwave' ? 150 : this.activeTrack === 'cyberpunk' ? 120 : this.activeTrack === 'chiptune' ? 130 : 400;

    this.musicInterval = setInterval(() => {
      if (!this.musicPlaying || !this.ctx) return;
      const now = this.ctx.currentTime;
      const masterGain = this.masterVolume * this.musicVolume * 0.2;

      // 1. Bass Pulse (Sawtooth with lowpass filter)
      try {
        const bassOsc = this.ctx.createOscillator();
        const bassFilter = this.ctx.createBiquadFilter();
        const bassGain = this.ctx.createGain();

        bassOsc.type = 'sawtooth';
        const bFreq = bassNotes[Math.floor(step / 2) % bassNotes.length];
        bassOsc.frequency.setValueAtTime(bFreq, now);

        bassFilter.type = 'lowpass';
        bassFilter.frequency.setValueAtTime(300, now);
        bassFilter.frequency.exponentialRampToValueAtTime(120, now + 0.2);

        bassGain.gain.setValueAtTime(masterGain * 0.7, now);
        bassGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

        bassOsc.connect(bassFilter);
        bassFilter.connect(bassGain);
        bassGain.connect(this.ctx.destination);

        bassOsc.start(now);
        bassOsc.stop(now + 0.25);
      } catch (e) {
        // audio context error catch
      }

      // 2. Arpeggio / Lead
      try {
        if (step % 2 === 0) {
          const leadOsc = this.ctx.createOscillator();
          const leadGain = this.ctx.createGain();

          leadOsc.type = this.activeTrack === 'chiptune' ? 'square' : this.activeTrack === 'synthwave' ? 'triangle' : 'sawtooth';
          const lFreq = leadNotes[step % leadNotes.length];
          leadOsc.frequency.setValueAtTime(lFreq, now);

          leadGain.gain.setValueAtTime(masterGain * 0.4, now);
          leadGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

          leadOsc.connect(leadGain);
          leadGain.connect(this.ctx.destination);

          leadOsc.start(now);
          leadOsc.stop(now + 0.2);
        }
      } catch (e) {}

      // 3. Kick drum on beats 0, 4, 8, 12
      try {
        if (step % 4 === 0) {
          const kickOsc = this.ctx.createOscillator();
          const kickGain = this.ctx.createGain();

          kickOsc.type = 'sine';
          kickOsc.frequency.setValueAtTime(150, now);
          kickOsc.frequency.exponentialRampToValueAtTime(35, now + 0.1);

          kickGain.gain.setValueAtTime(masterGain * 1.2, now);
          kickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

          kickOsc.connect(kickGain);
          kickGain.connect(this.ctx.destination);

          kickOsc.start(now);
          kickOsc.stop(now + 0.15);
        }
      } catch (e) {}

      step++;
    }, tempo);
  }

  public stopMusic() {
    this.musicPlaying = false;
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
    this.notify();
  }

  // --- Sound Effects (SFX) ---
  public playClick() {
    if (!this.sfxEnabled || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.exponentialRampToValueAtTime(300, now + 0.04);

      const vol = this.masterVolume * this.sfxVolume * 0.25;
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.05);
    } catch (e) {}
  }

  public playLaser() {
    if (!this.sfxEnabled || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1200, now);
      osc.frequency.exponentialRampToValueAtTime(150, now + 0.25);

      const vol = this.masterVolume * this.sfxVolume * 0.4;
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.28);
    } catch (e) {}
  }

  public playSaw() {
    if (!this.sfxEnabled || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.linearRampToValueAtTime(450, now + 0.2);

      const vol = this.masterVolume * this.sfxVolume * 0.35;
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.22);
    } catch (e) {}
  }

  public playRam() {
    if (!this.sfxEnabled || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(100, now);
      osc.frequency.exponentialRampToValueAtTime(30, now + 0.35);

      const vol = this.masterVolume * this.sfxVolume * 0.5;
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.38);
    } catch (e) {}
  }

  public playShieldBlock() {
    if (!this.sfxEnabled || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1500, now);
      osc.frequency.exponentialRampToValueAtTime(500, now + 0.25);

      const vol = this.masterVolume * this.sfxVolume * 0.4;
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.28);
    } catch (e) {}
  }

  public playShieldPulse() {
    this.playShieldBlock();
  }

  public playExplosion() {
    if (!this.sfxEnabled || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const bufferSize = this.ctx.sampleRate * 0.6;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(500, now);
      filter.frequency.exponentialRampToValueAtTime(40, now + 0.6);

      const gain = this.ctx.createGain();
      const vol = this.masterVolume * this.sfxVolume * 0.6;
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      noise.start(now);
      noise.stop(now + 0.65);
    } catch (e) {}
  }

  public playVictory() {
    if (!this.sfxEnabled || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const notes = [293.66, 369.99, 440, 587.33]; // D major victory arpeggio
      notes.forEach((freq, idx) => {
        const timeOffset = idx * 0.15;
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + timeOffset);

        const vol = this.masterVolume * this.sfxVolume * 0.35;
        gain.gain.setValueAtTime(vol, now + timeOffset);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + timeOffset + 0.35);

        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        osc.start(now + timeOffset);
        osc.stop(now + timeOffset + 0.4);
      });
    } catch (e) {}
  }

  public playCountBeep(high = false) {
    if (!this.sfxEnabled || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(high ? 1046.50 : 523.25, now);

      const vol = this.masterVolume * this.sfxVolume * 0.3;
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.15);
    } catch (e) {}
  }
}

export const audio = new AudioEngine();


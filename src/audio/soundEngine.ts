import { AM_SABER_SCRIPTS } from '../data/gameData';
import type { AmSaberAlertType } from '../types/game';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private lastAlertAt: Partial<Record<AmSaberAlertType, number>> = {};
  private ambienceTimer: number | null = null;
  public voiceEnabled = true;
  public sfxEnabled = true;
  public ambienceEnabled = true;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock() {
    this.ensureContext();
  }

  public playCashRegister() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Metallic bell + coin clink
    [1318.5, 1975.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.07);
      gain.gain.setValueAtTime(0.14, now + i * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.35);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.36);
    });
  }

  public playWhatsAppPing() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [880, 1174.6].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      gain.gain.setValueAtTime(0.12, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.22);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.24);
    });
  }

  public playTaxiDoubleHonk() {
    if (!this.ambienceEnabled && !this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Classic Alexandria yellow-black taxi double honk!
    [0, 0.22].forEach((offset) => {
      [420, 530].forEach((freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now + offset);
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 780;
        gain.gain.setValueAtTime(0.045, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.14);
        osc.connect(filter).connect(gain).connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.15);
      });
    });
  }

  public playGrillSizzle() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const duration = 0.45;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.45));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 2600;
    const gain = ctx.createGain();
    gain.gain.value = 0.08;
    noise.connect(filter).connect(gain).connect(ctx.destination);
    noise.start();
  }

  public playMatchWhistleAndCheer() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Referee whistle
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2850, now);
    lfo.frequency.value = 32;
    lfoGain.gain.value = 120;
    lfo.connect(lfoGain).connect(osc.frequency);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.46);
    lfo.stop(now + 0.46);

    // Crowd cheer burst
    const duration = 0.9;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 950;
    const nGain = ctx.createGain();
    nGain.gain.value = 0.1;
    noise.connect(filter).connect(nGain).connect(ctx.destination);
    noise.start(now + 0.3);
  }

  public playLevelUp() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.09);
      gain.gain.setValueAtTime(0.13, now + i * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.3);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 0.32);
    });
  }

  public playClick() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, now);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  /**
   * «عم صابر» personal assistant:
   * 48-second cooldown per alert type to prevent spam.
   * Uses Arabic Egyptian Web Speech API when available + warm chime cue.
   */
  public speakAmSaber(alertType: AmSaberAlertType, force = false): boolean {
    const nowMs = Date.now();
    const last = this.lastAlertAt[alertType] ?? 0;
    if (!force && nowMs - last < 48000) {
      return false;
    }
    this.lastAlertAt[alertType] = nowMs;

    if (!this.voiceEnabled) return true;

    // Play a warm 2-note oud-like chime so the user always hears Am Saber even if TTS voice isn't installed
    const ctx = this.ensureContext();
    if (ctx) {
      const t = ctx.currentTime;
      [392, 493.88].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t + idx * 0.11);
        gain.gain.setValueAtTime(0.09, t + idx * 0.11);
        gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.11 + 0.25);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t + idx * 0.11);
        osc.stop(t + idx * 0.11 + 0.26);
      });
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(AM_SABER_SCRIPTS[alertType]);
        utter.lang = 'ar-EG';
        utter.rate = 1.02;
        utter.pitch = 0.92;
        const voices = window.speechSynthesis.getVoices();
        const arVoice =
          voices.find((v) => v.lang.toLowerCase().includes('ar-eg')) ||
          voices.find((v) => v.lang.toLowerCase().startsWith('ar'));
        if (arVoice) utter.voice = arVoice;
        window.speechSynthesis.speak(utter);
      } catch {
        // Fallback already handled via chime + visual Am Saber banner
      }
    }
    return true;
  }

  public startStreetAmbience() {
    if (this.ambienceTimer !== null) return;
    this.ambienceTimer = window.setInterval(() => {
      if (!this.ambienceEnabled) return;
      const r = Math.random();
      if (r < 0.35) {
        this.playTaxiDoubleHonk();
      } else if (r < 0.65) {
        this.playGrillSizzle();
      }
    }, 11000);
  }

  public stopStreetAmbience() {
    if (this.ambienceTimer !== null) {
      clearInterval(this.ambienceTimer);
      this.ambienceTimer = null;
    }
  }
}

export const soundEngine = new SoundEngine();

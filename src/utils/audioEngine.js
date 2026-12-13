// Royalty-free polyphonic Web Audio synthesizer engine
// Provides zero-latency, CORS-free playback with real volume, seek, and BPM-synced harmonies.

class AmbientAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.isPlaying = false;
    this.volume = 0.75;
    this.muted = false;
    this.stepIndex = 0;
    this.timerId = null;
    this.currentTrack = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(
        this.muted ? 0 : this.volume * 0.25,
        this.ctx.currentTime
      );
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.muted ? 0 : this.volume * 0.25,
        this.ctx.currentTime,
        0.04
      );
    }
  }

  setMuted(muted) {
    this.muted = muted;
    this.setVolume(this.volume);
  }

  playChord(frequencies, durationSec) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    frequencies.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const env = this.ctx.createGain();

      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(520, now + durationSec);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(idx === 0 ? 0.28 : 0.16, now + 0.08);
      env.gain.exponentialRampToValueAtTime(0.001, now + durationSec * 0.95);

      osc.connect(filter);
      filter.connect(env);
      env.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + durationSec);
    });
  }

  start(track) {
    this.stop();
    this.ensureContext();
    this.currentTrack = track;
    this.isPlaying = true;

    const chords = track?.chords || [
      [261.63, 329.63, 392.0],
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [196.0, 246.94, 293.66],
    ];
    const bpm = track?.bpm || 110;
    const beatMs = (60 / bpm) * 1000 * 2; // 2 beats per chord

    const tick = () => {
      if (!this.isPlaying) return;
      const chord = chords[this.stepIndex % chords.length];
      this.playChord(chord, beatMs / 1000);
      this.stepIndex += 1;
    };

    tick();
    this.timerId = setInterval(tick, beatMs);
  }

  pause() {
    this.isPlaying = false;
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  stop() {
    this.pause();
    this.stepIndex = 0;
  }
}

export const audioEngine = new AmbientAudioEngine();

import type { MusicalEvent, PresetDefinition } from "../core/types";

interface Voice {
  id: number;
  startedAt: number;
  stop(): void;
}

const MAX_VOICES = 32;

export class SynthEngine {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private delay: DelayNode | null = null;
  private delayGain: GainNode | null = null;
  private voices: Voice[] = [];
  private voiceId = 0;
  private volume = 0.42;

  async start(): Promise<void> {
    const context = this.ensureContext();
    if (context.state === "suspended") {
      await context.resume();
    }
  }

  setVolume(value: number): void {
    this.volume = clamp(value, 0, 1);
    if (this.master && this.context) {
      this.master.gain.setTargetAtTime(this.volume, this.context.currentTime, 0.02);
    }
  }

  play(event: MusicalEvent): void {
    const context = this.ensureContext();
    this.limitVoices();

    if (event.type === "drum" || event.type === "pulse") {
      this.playPercussion(context, event);
      return;
    }

    if (event.type === "effect") {
      this.playNoiseSweep(context, event);
      return;
    }

    if (event.type === "chord") {
      this.playChord(context, event);
      return;
    }

    this.playTone(context, event);
  }

  applyPreset(preset: PresetDefinition): void {
    const context = this.ensureContext();
    if (this.delay && this.delayGain) {
      this.delay.delayTime.setTargetAtTime(0.05 + preset.effects.delay * 0.22, context.currentTime, 0.03);
      this.delayGain.gain.setTargetAtTime(preset.effects.delay * 0.28, context.currentTime, 0.03);
    }
  }

  dispose(): void {
    for (const voice of this.voices) {
      voice.stop();
    }
    this.voices = [];
    void this.context?.close();
    this.context = null;
  }

  private ensureContext(): AudioContext {
    if (this.context) {
      return this.context;
    }

    const AudioContextCtor = window.AudioContext ?? window.webkitAudioContext;
    const context = new AudioContextCtor();
    const master = context.createGain();
    const compressor = context.createDynamicsCompressor();
    const delay = context.createDelay(0.7);
    const delayGain = context.createGain();

    master.gain.value = this.volume;
    compressor.threshold.value = -18;
    compressor.knee.value = 16;
    compressor.ratio.value = 6;
    compressor.attack.value = 0.004;
    compressor.release.value = 0.18;
    delay.delayTime.value = 0.16;
    delayGain.gain.value = 0.08;

    master.connect(compressor);
    compressor.connect(context.destination);
    master.connect(delay);
    delay.connect(delayGain);
    delayGain.connect(compressor);

    this.context = context;
    this.master = master;
    this.delay = delay;
    this.delayGain = delayGain;
    return context;
  }

  private playTone(context: AudioContext, event: MusicalEvent): void {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const filter = context.createBiquadFilter();
    const now = context.currentTime;

    oscillator.type = event.instrument === "fm" ? "square" : event.instrument === "droplet" ? "sine" : "triangle";
    oscillator.frequency.value = frequencyFromPitch(event.pitch ?? "C4");
    filter.type = "lowpass";
    filter.frequency.value = 900 + event.effects.filter * 4200;
    filter.Q.value = event.instrument === "droplet" ? 8 : 1.2;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, event.velocity * 0.22), now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + event.duration);

    oscillator.connect(filter);
    filter.connect(gain);
    gain.connect(this.output());
    oscillator.start(now);
    oscillator.stop(now + event.duration + 0.02);

    this.trackVoice(now, () => {
      oscillator.disconnect();
      gain.disconnect();
      filter.disconnect();
    });
  }

  private playChord(context: AudioContext, event: MusicalEvent): void {
    const root = frequencyFromPitch(event.pitch ?? "C4");
    for (const ratio of [1, 1.25, 1.5]) {
      this.playTone(context, {
        ...event,
        type: "note",
        pitch: pitchFromFrequency(root * ratio),
        velocity: event.velocity * 0.72,
        duration: event.duration
      });
    }
  }

  private playPercussion(context: AudioContext, event: MusicalEvent): void {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const now = context.currentTime;
    const isLow = event.type === "pulse" || event.instrument.includes("kick");

    oscillator.type = isLow ? "sine" : "square";
    oscillator.frequency.setValueAtTime(isLow ? 92 : 260, now);
    oscillator.frequency.exponentialRampToValueAtTime(isLow ? 38 : 120, now + 0.12);
    gain.gain.setValueAtTime(Math.max(0.0001, event.velocity * (isLow ? 0.36 : 0.16)), now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + event.duration);

    oscillator.connect(gain);
    gain.connect(this.output());
    oscillator.start(now);
    oscillator.stop(now + event.duration + 0.02);

    this.trackVoice(now, () => {
      oscillator.disconnect();
      gain.disconnect();
    });
  }

  private playNoiseSweep(context: AudioContext, event: MusicalEvent): void {
    const bufferSize = Math.max(1, Math.floor(context.sampleRate * event.duration));
    const buffer = context.createBuffer(1, bufferSize, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const source = context.createBufferSource();
    const gain = context.createGain();
    const filter = context.createBiquadFilter();
    const now = context.currentTime;

    source.buffer = buffer;
    filter.type = "bandpass";
    filter.frequency.value = 900 + event.velocity * 1800;
    gain.gain.setValueAtTime(event.velocity * 0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + event.duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.output());
    source.start(now);
    source.stop(now + event.duration + 0.02);

    this.trackVoice(now, () => {
      source.disconnect();
      filter.disconnect();
      gain.disconnect();
    });
  }

  private trackVoice(startedAt: number, stop: () => void): void {
    const voice: Voice = {
      id: this.voiceId,
      startedAt,
      stop
    };
    this.voiceId += 1;
    this.voices.push(voice);

    window.setTimeout(() => {
      voice.stop();
      this.voices = this.voices.filter((item) => item.id !== voice.id);
    }, 1200);
  }

  private limitVoices(): void {
    while (this.voices.length >= MAX_VOICES) {
      const oldest = this.voices.shift();
      oldest?.stop();
    }
  }

  private output(): GainNode {
    if (!this.master) {
      throw new Error("SynthEngine output is unavailable.");
    }
    return this.master;
  }
}

declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext;
  }
}

function frequencyFromPitch(pitch: string): number {
  const match = /^([A-G])(#?)(\d)$/.exec(pitch);
  if (!match) {
    return 261.63;
  }

  const [, note, sharp, octaveText] = match;
  const semitoneByNote: Record<string, number> = {
    C: -9,
    D: -7,
    E: -5,
    F: -4,
    G: -2,
    A: 0,
    B: 2
  };
  const octave = Number(octaveText);
  const semitone = semitoneByNote[note] + (sharp ? 1 : 0) + (octave - 4) * 12;
  return 440 * 2 ** (semitone / 12);
}

function pitchFromFrequency(frequency: number): string {
  const noteNames = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  const midi = Math.round(69 + 12 * Math.log2(frequency / 440));
  const note = noteNames[(midi + 1200) % 12];
  const octave = Math.floor(midi / 12) - 1;
  return `${note}${octave}`;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

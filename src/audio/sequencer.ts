import type { MusicalEvent } from "../core/types";

export interface PlayableSynth {
  play(event: MusicalEvent): void;
}

interface Clock {
  now(): number;
  schedule(callback: () => void, delay: number): number;
  cancel?(id: number): void;
}

interface SequencerOptions {
  quantize: boolean;
  bpm: number;
  subdivision: 8 | 16;
}

const DEFAULT_OPTIONS: SequencerOptions = {
  quantize: false,
  bpm: 92,
  subdivision: 8
};

export class Sequencer {
  private options = { ...DEFAULT_OPTIONS };
  private readonly scheduledIds = new Set<number>();

  constructor(
    private readonly synth: PlayableSynth,
    private readonly clock: Clock = browserClock()
  ) {}

  setOptions(options: Partial<SequencerOptions>): void {
    this.options = { ...this.options, ...options };
  }

  trigger(event: MusicalEvent): void {
    if (!this.options.quantize) {
      this.synth.play(event);
      return;
    }

    const delay = this.delayToNextGrid();
    const id = this.clock.schedule(() => {
      this.scheduledIds.delete(id);
      this.synth.play(event);
    }, delay);
    this.scheduledIds.add(id);
  }

  stop(): void {
    if (!this.clock.cancel) {
      this.scheduledIds.clear();
      return;
    }

    for (const id of this.scheduledIds) {
      this.clock.cancel(id);
    }
    this.scheduledIds.clear();
  }

  private delayToNextGrid(): number {
    const beatMs = 60000 / this.options.bpm;
    const gridMs = this.options.subdivision === 16 ? beatMs / 4 : beatMs / 2;
    const now = this.clock.now();
    const remainder = now % gridMs;
    return Math.round(remainder === 0 ? 0 : gridMs - remainder);
  }
}

function browserClock(): Clock {
  return {
    now: () => performance.now(),
    schedule: (callback, delay) => window.setTimeout(callback, delay),
    cancel: (id) => window.clearTimeout(id)
  };
}

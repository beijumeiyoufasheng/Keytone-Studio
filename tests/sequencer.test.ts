import { describe, expect, it, vi } from "vitest";
import { Sequencer } from "../src/audio/sequencer";
import type { MusicalEvent } from "../src/core/types";

const event: MusicalEvent = {
  type: "note",
  key: "a",
  code: "KeyA",
  pitch: "C4",
  duration: 0.2,
  velocity: 0.7,
  instrument: "pluck",
  scale: "pentatonic",
  effects: {
    reverb: 0.2,
    delay: 0.1,
    filter: 0.5,
    crush: 0
  },
  createdAt: 1000
};

describe("Sequencer", () => {
  it("plays events immediately when quantize is disabled", () => {
    const synth = { play: vi.fn() };
    const sequencer = new Sequencer(synth, {
      now: () => 1000,
      schedule: vi.fn()
    });

    sequencer.setOptions({ quantize: false, bpm: 120, subdivision: 8 });
    sequencer.trigger(event);

    expect(synth.play).toHaveBeenCalledWith(event);
  });

  it("delays events to the next subdivision when quantize is enabled", () => {
    const synth = { play: vi.fn() };
    const scheduled: Array<{ delay: number; callback: () => void }> = [];
    const sequencer = new Sequencer(synth, {
      now: () => 1060,
      schedule: (callback, delay) => {
        scheduled.push({ callback, delay });
        return 1;
      }
    });

    sequencer.setOptions({ quantize: true, bpm: 120, subdivision: 8 });
    sequencer.trigger(event);

    expect(scheduled[0].delay).toBe(190);
    expect(synth.play).not.toHaveBeenCalled();

    scheduled[0].callback();
    expect(synth.play).toHaveBeenCalledWith(event);
  });

  it("cancels scheduled playback when stopped", () => {
    const synth = { play: vi.fn() };
    const cancel = vi.fn();
    const sequencer = new Sequencer(synth, {
      now: () => 100,
      schedule: () => 42,
      cancel
    });

    sequencer.setOptions({ quantize: true, bpm: 120, subdivision: 16 });
    sequencer.trigger(event);
    sequencer.stop();

    expect(cancel).toHaveBeenCalledWith(42);
  });
});

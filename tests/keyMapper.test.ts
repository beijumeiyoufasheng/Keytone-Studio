import { describe, expect, it } from "vitest";
import { mapKeyboardEvent } from "../src/core/keyMapper";
import { PRESETS } from "../src/core/presets";

const preset = PRESETS[0];

describe("mapKeyboardEvent", () => {
  it("maps letter keys onto the selected harmonic scale without storing text", () => {
    const event = mapKeyboardEvent(
      { key: "a", code: "KeyA", type: "keydown", time: 120, repeat: false },
      { velocity: 0.72, bpm: 96, keysPerSecond: 4, pause: false, burst: false },
      preset,
      "pentatonic"
    );

    expect(event).not.toBeNull();
    if (!event) {
      throw new Error("Expected a musical event.");
    }
    expect(event).toMatchObject({
      type: "note",
      key: "a",
      instrument: "pluck",
      velocity: 0.72,
      scale: "pentatonic"
    });
    expect(event.pitch).toMatch(/^[A-G]#?\d$/);
    expect("text" in event).toBe(false);
  });

  it("maps digits and transport keys to percussion or special musical events", () => {
    expect(
      mapKeyboardEvent(
        { key: "1", code: "Digit1", type: "keydown", time: 10, repeat: false },
        { velocity: 0.5, bpm: 80, keysPerSecond: 2, pause: false, burst: false },
        preset,
        "pentatonic"
      )
    ).toMatchObject({ type: "drum", instrument: "kick" });

    expect(
      mapKeyboardEvent(
        { key: " ", code: "Space", type: "keydown", time: 20, repeat: false },
        { velocity: 0.5, bpm: 80, keysPerSecond: 2, pause: false, burst: false },
        preset,
        "pentatonic"
      )
    ).toMatchObject({ type: "pulse", instrument: "sub" });

    expect(
      mapKeyboardEvent(
        { key: "Backspace", code: "Backspace", type: "keydown", time: 30, repeat: false },
        { velocity: 0.5, bpm: 80, keysPerSecond: 2, pause: false, burst: false },
        preset,
        "pentatonic"
      )
    ).toMatchObject({ type: "effect", instrument: "glitch" });
  });

  it("ignores pure modifier keys and browser shortcuts", () => {
    expect(
      mapKeyboardEvent(
        { key: "Shift", code: "ShiftLeft", type: "keydown", time: 1, repeat: false },
        { velocity: 0.5, bpm: 80, keysPerSecond: 2, pause: false, burst: false },
        preset,
        "pentatonic"
      )
    ).toBeNull();

    expect(
      mapKeyboardEvent(
        {
          key: "s",
          code: "KeyS",
          type: "keydown",
          time: 2,
          repeat: false,
          ctrlKey: true
        },
        { velocity: 0.5, bpm: 80, keysPerSecond: 2, pause: false, burst: false },
        preset,
        "pentatonic"
      )
    ).toBeNull();
  });
});

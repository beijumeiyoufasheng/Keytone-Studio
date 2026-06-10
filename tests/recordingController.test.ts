import { describe, expect, it } from "vitest";
import { RecordingController, buildPlaybackPlan } from "../src/core/recordingController";

describe("RecordingController", () => {
  it("records key events relative to the start time without recording typed text", () => {
    const controller = new RecordingController();

    controller.start(1000, { presetId: "lofi-coding", scale: "pentatonic", bpm: 92 });
    controller.capture({
      key: "h",
      code: "KeyH",
      type: "keydown",
      time: 1120,
      velocity: 0.68
    });
    const session = controller.stop(1250);

    expect(session).toMatchObject({
      startedAt: 0,
      presetId: "lofi-coding",
      scale: "pentatonic",
      bpm: 92,
      duration: 250
    });
    expect(session.events).toEqual([
      { time: 120, key: "h", code: "KeyH", type: "keydown", velocity: 0.68 }
    ]);
    expect(JSON.stringify(session)).not.toContain("hello");
    expect("text" in session.events[0]).toBe(false);
  });

  it("serializes and restores recording sessions for JSON export", () => {
    const controller = new RecordingController();

    controller.start(0, { presetId: "rain-room", scale: "minor", bpm: 70 });
    controller.capture({ key: "Enter", code: "Enter", type: "keydown", time: 300, velocity: 0.9 });
    const json = controller.serialize(controller.stop(500));
    const restored = RecordingController.deserialize(json);

    expect(restored.presetId).toBe("rain-room");
    expect(restored.events[0]).toMatchObject({ key: "Enter", time: 300, velocity: 0.9 });
  });

  it("builds a playback plan that preserves recorded timing", () => {
    const plan = buildPlaybackPlan({
      startedAt: 0,
      presetId: "cyber-terminal",
      scale: "pentatonic",
      bpm: 128,
      duration: 800,
      events: [
        { time: 25, key: "a", code: "KeyA", type: "keydown", velocity: 0.5 },
        { time: 350, key: " ", code: "Space", type: "keydown", velocity: 0.8 }
      ]
    });

    expect(plan).toEqual([
      { delay: 25, key: "a", code: "KeyA", type: "keydown", velocity: 0.5 },
      { delay: 350, key: " ", code: "Space", type: "keydown", velocity: 0.8 }
    ]);
  });
});

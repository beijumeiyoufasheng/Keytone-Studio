import { describe, expect, it } from "vitest";
import { TypingAnalyzer } from "../src/core/typingAnalyzer";

describe("TypingAnalyzer", () => {
  it("raises velocity and BPM as key intervals get shorter", () => {
    const analyzer = new TypingAnalyzer();

    const slow = analyzer.accept({ key: "a", code: "KeyA", type: "keydown", time: 0, repeat: false });
    const fast = analyzer.accept({ key: "b", code: "KeyB", type: "keydown", time: 120, repeat: false });
    const faster = analyzer.accept({ key: "c", code: "KeyC", type: "keydown", time: 220, repeat: false });

    expect(slow).not.toBeNull();
    expect(fast).not.toBeNull();
    expect(faster).not.toBeNull();
    if (!slow || !fast || !faster) {
      throw new Error("Expected analyzer metrics.");
    }
    expect(fast.velocity).toBeGreaterThan(slow.velocity);
    expect(faster.bpm).toBeGreaterThanOrEqual(fast.bpm);
    expect(faster.keysPerSecond).toBeCloseTo(1.5, 1);
  });

  it("detects pauses and backspace runs", () => {
    const analyzer = new TypingAnalyzer();

    analyzer.accept({ key: "a", code: "KeyA", type: "keydown", time: 0, repeat: false });
    const afterPause = analyzer.accept({
      key: "Backspace",
      code: "Backspace",
      type: "keydown",
      time: 1200,
      repeat: false
    });
    const secondDelete = analyzer.accept({
      key: "Backspace",
      code: "Backspace",
      type: "keydown",
      time: 1320,
      repeat: false
    });

    expect(afterPause).not.toBeNull();
    expect(secondDelete).not.toBeNull();
    if (!afterPause || !secondDelete) {
      throw new Error("Expected analyzer metrics.");
    }
    expect(afterPause.pause).toBe(true);
    expect(afterPause.backspaceRun).toBe(1);
    expect(secondDelete.backspaceRun).toBe(2);
  });

  it("rate limits repeat keydown events", () => {
    const analyzer = new TypingAnalyzer({ repeatLimitMs: 90 });

    expect(analyzer.accept({ key: "a", code: "KeyA", type: "keydown", time: 0, repeat: false })).not.toBeNull();
    expect(analyzer.accept({ key: "a", code: "KeyA", type: "keydown", time: 30, repeat: true })).toBeNull();
    expect(analyzer.accept({ key: "a", code: "KeyA", type: "keydown", time: 100, repeat: true })).not.toBeNull();
  });
});

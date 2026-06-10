import { describe, expect, it } from "vitest";
import { getMappingPreview } from "../src/core/mappingPreview";
import { PRESETS } from "../src/core/presets";

describe("getMappingPreview", () => {
  it("summarizes the selected scale and keyboard sound mapping in Chinese", () => {
    const preview = getMappingPreview(PRESETS[0], "pentatonic", "zh");

    expect(preview.scaleLabel).toBe("五声音阶");
    expect(preview.scaleNotes).toEqual(["C", "D", "E", "G", "A"]);
    expect(preview.items).toContainEqual({ group: "字母键", sound: "旋律音符", detail: "pluck · qwerty 高音 / asdf 中音 / zxcv 低音" });
    expect(preview.items).toContainEqual({ group: "数字键", sound: "鼓组", detail: "1 kick · 2 snare · 3 hihat · 4 clap · 5 tom" });
  });
});

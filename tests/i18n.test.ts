import { describe, expect, it } from "vitest";
import { LANGUAGE_OPTIONS, getCopy } from "../src/core/i18n";

describe("i18n copy", () => {
  it("provides Chinese and English UI copy for the language switch", () => {
    expect(LANGUAGE_OPTIONS).toEqual([
      { value: "zh", label: "中文" },
      { value: "en", label: "English" }
    ]);

    expect(getCopy("zh").controls.language).toBe("语言");
    expect(getCopy("zh").actions.startAudio).toBe("启动音频");
    expect(getCopy("zh").actions.stopRecording).toBe("停止录制");
    expect(getCopy("zh").status.audioLocked).toBe("音频未启动");
    expect(getCopy("zh").scales.pentatonic).toBe("五声音阶");
    expect(getCopy("zh").mappingPreview.groups.letters).toBe("字母键");
    expect(getCopy("zh").keyHints.Space).toBe("低频");

    expect(getCopy("en").controls.language).toBe("Language");
    expect(getCopy("en").actions.startAudio).toBe("Start Audio");
    expect(getCopy("en").actions.stopRecording).toBe("Stop Recording");
    expect(getCopy("en").status.audioLocked).toBe("Audio locked");
    expect(getCopy("en").scales.minor).toBe("Natural Minor");
    expect(getCopy("en").mappingPreview.groups.digits).toBe("Number keys");
    expect(getCopy("en").keyHints.Enter).toBe("Chord");
  });
});

export type Language = "zh" | "en";

export const LANGUAGE_OPTIONS: Array<{ value: Language; label: string }> = [
  { value: "zh", label: "中文" },
  { value: "en", label: "English" }
];

interface UiCopy {
  controls: {
    language: string;
    preset: string;
    scale: string;
    volume: string;
    quantize: string;
  };
  actions: {
    startAudio: string;
    record: string;
    stopRecording: string;
    stop: string;
    playback: string;
    clear: string;
    exportJson: string;
    importJson: string;
  };
  labels: {
    typeSurface: string;
    status: string;
    mappingPreview: string;
    currentScale: string;
    keySounds: string;
  };
  scales: {
    pentatonic: string;
    minor: string;
  };
  presetDescriptions: Record<string, string>;
  mappingPreview: {
    groups: {
      letters: string;
      digits: string;
      space: string;
      enter: string;
      backspace: string;
    };
    sounds: {
      melody: string;
      drums: string;
      bassPulse: string;
      chordEnd: string;
      glitch: string;
    };
    details: {
      letters: string;
      digits: string;
      space: string;
      enter: string;
      backspace: string;
    };
  };
  keyHints: Record<string, string>;
  status: {
    audioReady: string;
    audioLocked: string;
    noRecording: string;
    recording: string;
    captured: (count: number) => string;
    playing: (count: number) => string;
    imported: (count: number) => string;
    invalidJson: string;
  };
  inputPlaceholder: string;
}

const COPY: Record<Language, UiCopy> = {
  zh: {
    controls: {
      language: "语言",
      preset: "音色",
      scale: "音阶",
      volume: "音量",
      quantize: "量化"
    },
    actions: {
      startAudio: "启动音频",
      record: "录制",
      stopRecording: "停止录制",
      stop: "停止",
      playback: "回放",
      clear: "清空",
      exportJson: "导出 JSON",
      importJson: "导入 JSON"
    },
    labels: {
      typeSurface: "打字演奏区",
      status: "状态",
      mappingPreview: "键盘声音预览",
      currentScale: "当前音阶",
      keySounds: "按键声音"
    },
    scales: {
      pentatonic: "五声音阶",
      minor: "自然小调"
    },
    presetDescriptions: {
      "lofi-coding": "柔和电钢琴、温暖和弦和轻微磁带质感，适合边写边保持低干扰氛围。",
      "rain-room": "玻璃琴、雨滴和长混响空间，把打字变成安静的水面节奏。",
      "cyber-terminal": "短促 FM 合成器、电子鼓和细碎 glitch，适合代码终端式的节奏反馈。"
    },
    mappingPreview: {
      groups: {
        letters: "字母键",
        digits: "数字键",
        space: "空格",
        enter: "回车",
        backspace: "删除"
      },
      sounds: {
        melody: "旋律音符",
        drums: "鼓组",
        bassPulse: "低频脉冲",
        chordEnd: "收束和弦",
        glitch: "反向 glitch"
      },
      details: {
        letters: "qwerty 高音 / asdf 中音 / zxcv 低音",
        digits: "1 kick · 2 snare · 3 hihat · 4 clap · 5 tom",
        space: "低频脉冲，用来标记停顿和节拍重音",
        enter: "播放当前音阶根音和弦，像一句话的句号",
        backspace: "短促噪声和滤波扫动，提示删除动作"
      }
    },
    keyHints: {
      Digit1: "kick",
      Digit2: "snare",
      Digit3: "hihat",
      Digit4: "clap",
      Digit5: "tom",
      Digit6: "鼓",
      Digit7: "鼓",
      Digit8: "鼓",
      Digit9: "鼓",
      Digit0: "鼓",
      Backspace: "glitch",
      Space: "低频",
      Enter: "和弦"
    },
    status: {
      audioReady: "音频已启动",
      audioLocked: "音频未启动",
      noRecording: "暂无录制片段",
      recording: "正在录制按键事件",
      captured: (count) => `已录制 ${count} 个事件`,
      playing: (count) => `正在回放 ${count} 个事件`,
      imported: (count) => `已导入 ${count} 个事件`,
      invalidJson: "录制 JSON 无效"
    },
    inputPlaceholder: "在这里打字。每一次按键都会变成音符、节拍或声音纹理。"
  },
  en: {
    controls: {
      language: "Language",
      preset: "Preset",
      scale: "Scale",
      volume: "Volume",
      quantize: "Quantize"
    },
    actions: {
      startAudio: "Start Audio",
      record: "Record",
      stopRecording: "Stop Recording",
      stop: "Stop",
      playback: "Playback",
      clear: "Clear",
      exportJson: "Export JSON",
      importJson: "Import JSON"
    },
    labels: {
      typeSurface: "Type Surface",
      status: "Status",
      mappingPreview: "Keyboard Sound Preview",
      currentScale: "Current Scale",
      keySounds: "Key Sounds"
    },
    scales: {
      pentatonic: "Pentatonic",
      minor: "Natural Minor"
    },
    presetDescriptions: {
      "lofi-coding": "Soft electric keys, warm chords, and restrained tape color.",
      "rain-room": "Glass tones, dampened ripples, and long room reflections.",
      "cyber-terminal": "Short FM blips, electronic hits, and precise digital grit."
    },
    mappingPreview: {
      groups: {
        letters: "Letter keys",
        digits: "Number keys",
        space: "Space",
        enter: "Enter",
        backspace: "Backspace"
      },
      sounds: {
        melody: "Melody notes",
        drums: "Drum kit",
        bassPulse: "Bass pulse",
        chordEnd: "Ending chord",
        glitch: "Reverse glitch"
      },
      details: {
        letters: "qwerty high / asdf mid / zxcv low",
        digits: "1 kick · 2 snare · 3 hihat · 4 clap · 5 tom",
        space: "Low pulse for rests and rhythmic accents",
        enter: "Root chord for closing a phrase",
        backspace: "Short noise and filter sweep for delete actions"
      }
    },
    keyHints: {
      Digit1: "kick",
      Digit2: "snare",
      Digit3: "hihat",
      Digit4: "clap",
      Digit5: "tom",
      Digit6: "drum",
      Digit7: "drum",
      Digit8: "drum",
      Digit9: "drum",
      Digit0: "drum",
      Backspace: "Glitch",
      Space: "Bass",
      Enter: "Chord"
    },
    status: {
      audioReady: "Audio ready",
      audioLocked: "Audio locked",
      noRecording: "No take recorded",
      recording: "Recording input events",
      captured: (count) => `${count} events captured`,
      playing: (count) => `Playing ${count} events`,
      imported: (count) => `${count} events imported`,
      invalidJson: "Invalid recording JSON"
    },
    inputPlaceholder: "Type here. Every key becomes a note, beat, or texture."
  }
};

export function getCopy(language: Language): UiCopy {
  return COPY[language];
}

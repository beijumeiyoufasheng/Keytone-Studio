import type { PresetDefinition } from "./types";

export const PRESETS: PresetDefinition[] = [
  {
    id: "lofi-coding",
    name: "Lo-fi Coding",
    description: "Soft electric keys, warm chords, and restrained tape color.",
    letterInstrument: "pluck",
    drumKit: ["kick", "snare", "hihat", "clap", "tom"],
    palette: {
      ink: "#171612",
      panel: "#f5efe3",
      accent: "#1f8a70",
      secondary: "#d45d38",
      glow: "#f2b84b"
    },
    effects: {
      reverb: 0.32,
      delay: 0.12,
      filter: 0.58,
      crush: 0
    }
  },
  {
    id: "rain-room",
    name: "Rain Room",
    description: "Glass tones, dampened ripples, and long room reflections.",
    letterInstrument: "droplet",
    drumKit: ["water-kick", "rim-drop", "mist-hat", "wood-click", "deep-ripple"],
    palette: {
      ink: "#10181a",
      panel: "#e9f2ef",
      accent: "#237c8f",
      secondary: "#6c8f3f",
      glow: "#8dc6d8"
    },
    effects: {
      reverb: 0.72,
      delay: 0.2,
      filter: 0.44,
      crush: 0
    }
  },
  {
    id: "cyber-terminal",
    name: "Cyber Terminal",
    description: "Short FM blips, electronic hits, and precise digital grit.",
    letterInstrument: "fm",
    drumKit: ["electro-kick", "laser-snare", "tick-hat", "chip-clap", "data-tom"],
    palette: {
      ink: "#111318",
      panel: "#f1f4f0",
      accent: "#e33f5f",
      secondary: "#1d7fbd",
      glow: "#50d890"
    },
    effects: {
      reverb: 0.18,
      delay: 0.28,
      filter: 0.76,
      crush: 0.35
    }
  }
];

export function getPresetById(id: string): PresetDefinition {
  return PRESETS.find((preset) => preset.id === id) ?? PRESETS[0];
}

import type { MusicalEvent, PresetDefinition, RawKeyEvent, ScaleName, TypingMetrics } from "./types";

const SCALES: Record<ScaleName, string[]> = {
  pentatonic: ["C", "D", "E", "G", "A"],
  minor: ["A", "C", "D", "E", "G"]
};

const LETTER_ROWS = [
  { letters: "qwertyuiop", octave: 5 },
  { letters: "asdfghjkl", octave: 4 },
  { letters: "zxcvbnm", octave: 3 }
];

const MODIFIER_KEYS = new Set(["Shift", "Control", "Alt", "Meta"]);
const DRUM_FALLBACK = ["kick", "snare", "hihat", "clap", "tom"];

export function mapKeyboardEvent(
  raw: RawKeyEvent,
  metrics: TypingMetrics,
  preset: PresetDefinition,
  scale: ScaleName
): MusicalEvent | null {
  if (raw.type !== "keydown" || shouldIgnore(raw)) {
    return null;
  }

  const common = {
    key: raw.key,
    code: raw.code,
    duration: metrics.burst ? 0.12 : 0.2,
    velocity: clamp(metrics.velocity, 0.08, 1),
    scale,
    effects: preset.effects,
    createdAt: raw.time
  };

  const letterPitch = pitchForLetter(raw.key, scale);
  if (letterPitch) {
    return {
      ...common,
      type: "note",
      pitch: letterPitch,
      instrument: preset.letterInstrument
    };
  }

  if (/^\d$/.test(raw.key)) {
    const index = Math.max(0, Number(raw.key) - 1);
    return {
      ...common,
      type: "drum",
      duration: 0.1,
      instrument: preset.drumKit[index] ?? DRUM_FALLBACK[index % DRUM_FALLBACK.length]
    };
  }

  if (raw.code === "Space" || raw.key === " ") {
    return {
      ...common,
      type: "pulse",
      pitch: "C2",
      duration: 0.18,
      instrument: "sub"
    };
  }

  if (raw.key === "Enter") {
    return {
      ...common,
      type: "chord",
      pitch: rootForScale(scale, 4),
      duration: 0.45,
      instrument: "chord"
    };
  }

  if (raw.key === "Backspace") {
    return {
      ...common,
      type: "effect",
      duration: 0.16,
      instrument: "glitch"
    };
  }

  return null;
}

export function pitchForLetter(key: string, scale: ScaleName): string | null {
  const normalized = key.toLowerCase();
  const row = LETTER_ROWS.find((entry) => entry.letters.includes(normalized));
  if (!row) {
    return null;
  }

  const rowIndex = row.letters.indexOf(normalized);
  const notes = SCALES[scale];
  const note = notes[rowIndex % notes.length];
  const octave = row.octave + Math.floor(rowIndex / notes.length);
  return `${note}${octave}`;
}

function shouldIgnore(raw: RawKeyEvent): boolean {
  if (MODIFIER_KEYS.has(raw.key)) {
    return true;
  }

  return Boolean((raw.ctrlKey || raw.metaKey) && raw.key.length === 1);
}

function rootForScale(scale: ScaleName, octave: number): string {
  return `${SCALES[scale][0]}${octave}`;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

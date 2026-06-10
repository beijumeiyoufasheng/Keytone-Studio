export type KeyboardEventType = "keydown" | "keyup";

export type ScaleName = "pentatonic" | "minor";

export type MusicalEventType = "note" | "drum" | "pulse" | "chord" | "effect";

export interface RawKeyEvent {
  key: string;
  code: string;
  type: KeyboardEventType;
  time: number;
  repeat: boolean;
  altKey?: boolean;
  ctrlKey?: boolean;
  metaKey?: boolean;
}

export interface TypingMetrics {
  velocity: number;
  bpm: number;
  keysPerSecond: number;
  pause: boolean;
  burst: boolean;
  backspaceRun?: number;
}

export interface PresetDefinition {
  id: string;
  name: string;
  description: string;
  letterInstrument: "pluck" | "droplet" | "fm";
  drumKit: string[];
  palette: {
    ink: string;
    panel: string;
    accent: string;
    secondary: string;
    glow: string;
  };
  effects: {
    reverb: number;
    delay: number;
    filter: number;
    crush: number;
  };
}

export interface MusicalEvent {
  type: MusicalEventType;
  key: string;
  code: string;
  pitch?: string;
  duration: number;
  velocity: number;
  instrument: string;
  scale: ScaleName;
  effects: PresetDefinition["effects"];
  createdAt: number;
}

export interface RecordedKeyEvent {
  time: number;
  key: string;
  code: string;
  type: KeyboardEventType;
  velocity: number;
}

export interface RecordingSession {
  startedAt: 0;
  presetId: string;
  scale: ScaleName;
  bpm: number;
  duration: number;
  events: RecordedKeyEvent[];
}

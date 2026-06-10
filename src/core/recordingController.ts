import type { KeyboardEventType, RecordedKeyEvent, RecordingSession, ScaleName } from "./types";

interface RecordingStartOptions {
  presetId: string;
  scale: ScaleName;
  bpm: number;
}

interface CapturedRecordingEvent {
  key: string;
  code: string;
  type: KeyboardEventType;
  time: number;
  velocity: number;
}

interface PlaybackPlanItem {
  delay: number;
  key: string;
  code: string;
  type: KeyboardEventType;
  velocity: number;
}

export class RecordingController {
  private active = false;
  private startedAt = 0;
  private options: RecordingStartOptions | null = null;
  private events: RecordedKeyEvent[] = [];

  start(now: number, options: RecordingStartOptions): void {
    this.active = true;
    this.startedAt = now;
    this.options = options;
    this.events = [];
  }

  capture(event: CapturedRecordingEvent): void {
    if (!this.active) {
      return;
    }

    this.events.push({
      time: Math.max(0, Math.round(event.time - this.startedAt)),
      key: event.key,
      code: event.code,
      type: event.type,
      velocity: event.velocity
    });
  }

  stop(now: number): RecordingSession {
    if (!this.options) {
      throw new Error("Recording has not been started.");
    }

    const session: RecordingSession = {
      startedAt: 0,
      presetId: this.options.presetId,
      scale: this.options.scale,
      bpm: this.options.bpm,
      duration: Math.max(0, Math.round(now - this.startedAt)),
      events: [...this.events]
    };

    this.active = false;
    return session;
  }

  serialize(session: RecordingSession): string {
    return JSON.stringify(session, null, 2);
  }

  static deserialize(json: string): RecordingSession {
    const value = JSON.parse(json) as RecordingSession;
    if (!Array.isArray(value.events) || typeof value.presetId !== "string") {
      throw new Error("Invalid Keytone recording JSON.");
    }
    return value;
  }

  get isRecording(): boolean {
    return this.active;
  }
}

export function buildPlaybackPlan(session: RecordingSession): PlaybackPlanItem[] {
  return session.events.map((event) => ({
    delay: event.time,
    key: event.key,
    code: event.code,
    type: event.type,
    velocity: event.velocity
  }));
}

import type { RawKeyEvent, TypingMetrics } from "./types";

interface TypingAnalyzerOptions {
  windowMs?: number;
  pauseThresholdMs?: number;
  repeatLimitMs?: number;
}

export class TypingAnalyzer {
  private readonly windowMs: number;
  private readonly pauseThresholdMs: number;
  private readonly repeatLimitMs: number;
  private readonly acceptedTimes: number[] = [];
  private readonly lastAcceptedByCode = new Map<string, number>();
  private lastAcceptedTime: number | null = null;
  private backspaceRun = 0;

  constructor(options: TypingAnalyzerOptions = {}) {
    this.windowMs = options.windowMs ?? 2000;
    this.pauseThresholdMs = options.pauseThresholdMs ?? 900;
    this.repeatLimitMs = options.repeatLimitMs ?? 80;
  }

  accept(raw: RawKeyEvent): TypingMetrics | null {
    if (raw.type !== "keydown") {
      return null;
    }

    const previousForCode = this.lastAcceptedByCode.get(raw.code);
    if (raw.repeat && previousForCode !== undefined && raw.time - previousForCode < this.repeatLimitMs) {
      return null;
    }

    const interval = this.lastAcceptedTime === null ? this.pauseThresholdMs : raw.time - this.lastAcceptedTime;
    const pause = this.lastAcceptedTime !== null && interval >= this.pauseThresholdMs;
    const velocity = velocityFromInterval(interval);

    this.acceptedTimes.push(raw.time);
    this.trimWindow(raw.time);
    this.lastAcceptedTime = raw.time;
    this.lastAcceptedByCode.set(raw.code, raw.time);

    if (raw.key === "Backspace") {
      this.backspaceRun += 1;
    } else {
      this.backspaceRun = 0;
    }

    const keysPerSecond = this.acceptedTimes.length / (this.windowMs / 1000);
    const bpm = bpmFromInterval(interval, keysPerSecond);

    return {
      velocity,
      bpm,
      keysPerSecond,
      pause,
      burst: interval < 140,
      backspaceRun: this.backspaceRun
    };
  }

  private trimWindow(now: number): void {
    while (this.acceptedTimes.length > 0 && now - this.acceptedTimes[0] > this.windowMs) {
      this.acceptedTimes.shift();
    }
  }
}

function velocityFromInterval(interval: number): number {
  if (interval <= 90) {
    return 0.95;
  }
  if (interval >= 900) {
    return 0.34;
  }

  const normalized = 1 - (interval - 90) / 810;
  return round(0.34 + normalized * 0.56);
}

function bpmFromInterval(interval: number, keysPerSecond: number): number {
  if (interval <= 0 || interval >= 900) {
    return Math.round(72 + keysPerSecond * 16);
  }

  return Math.round(clamp(60000 / interval, 64, 180));
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

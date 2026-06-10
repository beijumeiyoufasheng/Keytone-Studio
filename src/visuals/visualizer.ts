import type { MusicalEvent, PresetDefinition, TypingMetrics } from "../core/types";

interface Particle {
  x: number;
  y: number;
  radius: number;
  velocityY: number;
  life: number;
  maxLife: number;
  color: string;
  label: string;
}

interface TimelineMark {
  time: number;
  lane: number;
  color: string;
}

const VISUALIZER_BOTTOM_GUTTER = 72;

export class Visualizer {
  private readonly context: CanvasRenderingContext2D;
  private particles: Particle[] = [];
  private timeline: TimelineMark[] = [];
  private animationId = 0;
  private lastFrame = performance.now();

  constructor(private readonly canvas: HTMLCanvasElement) {
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("Canvas 2D context is unavailable.");
    }
    this.context = context;
    this.resize();
    window.addEventListener("resize", () => this.resize());
  }

  start(): void {
    const frame = (now: number) => {
      const delta = Math.min(32, now - this.lastFrame);
      this.lastFrame = now;
      this.draw(delta, now);
      this.animationId = requestAnimationFrame(frame);
    };
    this.animationId = requestAnimationFrame(frame);
  }

  push(event: MusicalEvent, metrics: TypingMetrics, preset: PresetDefinition): void {
    const width = this.canvas.width / devicePixelRatio;
    const height = this.canvas.height / devicePixelRatio;
    const lane = laneForEvent(event);
    const x = Math.max(36, Math.min(width - 36, positionForCode(event.code, width)));
    const y = height - VISUALIZER_BOTTOM_GUTTER - lane * 28;

    this.particles.push({
      x,
      y,
      radius: 4 + metrics.velocity * 10,
      velocityY: 0.035 + metrics.velocity * 0.08,
      life: 900,
      maxLife: 900,
      color: colorForEvent(event, preset),
      label: event.pitch ?? event.instrument
    });
    this.timeline.push({
      time: performance.now(),
      lane,
      color: colorForEvent(event, preset)
    });

    if (this.particles.length > 120) {
      this.particles.shift();
    }
  }

  clear(): void {
    this.particles = [];
    this.timeline = [];
  }

  stop(): void {
    cancelAnimationFrame(this.animationId);
  }

  private resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    this.canvas.width = Math.max(1, Math.floor(rect.width * ratio));
    this.canvas.height = Math.max(1, Math.floor(rect.height * ratio));
    this.context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  private draw(delta: number, now: number): void {
    const width = this.canvas.width / devicePixelRatio;
    const height = this.canvas.height / devicePixelRatio;
    const ctx = this.context;

    ctx.clearRect(0, 0, width, height);
    drawGrid(ctx, width, height);
    this.drawTimeline(ctx, width, height, now);

    for (const particle of this.particles) {
      particle.life -= delta;
      particle.y -= particle.velocityY * delta;
      const alpha = Math.max(0, particle.life / particle.maxLife);

      ctx.globalAlpha = alpha;
      ctx.fillStyle = particle.color;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = alpha * 0.72;
      ctx.font = "12px ui-monospace, SFMono-Regular, Consolas, monospace";
      ctx.fillText(particle.label, particle.x + 10, particle.y + 4);
    }
    ctx.globalAlpha = 1;

    this.particles = this.particles.filter((particle) => particle.life > 0);
    this.timeline = this.timeline.filter((mark) => now - mark.time < 8000);
  }

  private drawTimeline(ctx: CanvasRenderingContext2D, width: number, height: number, now: number): void {
    const baseY = height - VISUALIZER_BOTTOM_GUTTER + 18;
    ctx.strokeStyle = "rgba(20, 20, 20, 0.16)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(24, baseY);
    ctx.lineTo(width - 24, baseY);
    ctx.stroke();

    for (const mark of this.timeline) {
      const age = now - mark.time;
      const x = width - 24 - (age / 8000) * (width - 48);
      const y = baseY - mark.lane * 13;
      ctx.fillStyle = mark.color;
      ctx.globalAlpha = 1 - age / 8000;
      ctx.fillRect(x, y - 8, 3, 16);
    }
    ctx.globalAlpha = 1;
  }
}

function drawGrid(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = "rgba(20, 20, 20, 0.055)";
  ctx.lineWidth = 1;

  for (let x = 24; x < width; x += 42) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  for (let y = 24; y < height; y += 42) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
}

function positionForCode(code: string, width: number): number {
  const letters = "QWERTYUIOPASDFGHJKLZXCVBNM";
  const digit = /^Digit(\d)$/.exec(code);
  if (digit) {
    return (Number(digit[1]) / 10) * width;
  }

  const letter = code.replace("Key", "");
  const index = letters.indexOf(letter);
  if (index >= 0) {
    return ((index + 1) / (letters.length + 1)) * width;
  }

  if (code === "Space") {
    return width * 0.5;
  }
  if (code === "Backspace") {
    return width * 0.18;
  }
  if (code === "Enter") {
    return width * 0.82;
  }
  return width * 0.5;
}

function laneForEvent(event: MusicalEvent): number {
  if (event.type === "drum" || event.type === "pulse") {
    return 0;
  }
  if (event.type === "effect") {
    return 1;
  }
  if (event.type === "chord") {
    return 2;
  }
  return 3;
}

function colorForEvent(event: MusicalEvent, preset: PresetDefinition): string {
  if (event.type === "drum" || event.type === "pulse") {
    return preset.palette.secondary;
  }
  if (event.type === "effect") {
    return preset.palette.ink;
  }
  return preset.palette.accent;
}

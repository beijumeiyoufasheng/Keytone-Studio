import { Sequencer } from "./audio/sequencer";
import { SynthEngine } from "./audio/synthEngine";
import { mapKeyboardEvent } from "./core/keyMapper";
import { getCopy, LANGUAGE_OPTIONS, type Language } from "./core/i18n";
import { getMappingPreview } from "./core/mappingPreview";
import { getPresetById, PRESETS } from "./core/presets";
import { buildPlaybackPlan, RecordingController } from "./core/recordingController";
import { TypingAnalyzer } from "./core/typingAnalyzer";
import type { RawKeyEvent, RecordingSession, ScaleName } from "./core/types";
import { KeyboardView } from "./visuals/keyboardView";
import { Visualizer } from "./visuals/visualizer";

interface AppState {
  presetId: string;
  scale: ScaleName;
  volume: number;
  quantize: boolean;
  fixedBpm: number;
  audioReady: boolean;
  lastBpm: number;
  lastRecording: RecordingSession | null;
  language: Language;
}

const INITIAL_STATE: AppState = {
  presetId: PRESETS[0].id,
  scale: "pentatonic",
  volume: 0.42,
  quantize: false,
  fixedBpm: 92,
  audioReady: false,
  lastBpm: 92,
  lastRecording: null,
  language: "zh"
};

export class KeytoneApp {
  private readonly root: HTMLElement;
  private readonly state: AppState = { ...INITIAL_STATE };
  private readonly analyzer = new TypingAnalyzer();
  private readonly recorder = new RecordingController();
  private readonly synth = new SynthEngine();
  private readonly sequencer = new Sequencer(this.synth);
  private readonly activeKeys = new Set<string>();
  private keyHeat = new Map<string, number>();
  private visualizer: Visualizer | null = null;
  private keyboardView: KeyboardView | null = null;
  private textInput: HTMLTextAreaElement | null = null;
  private status: HTMLElement | null = null;
  private bpmReadout: HTMLElement | null = null;
  private recordingReadout: HTMLElement | null = null;
  private downloadLink: HTMLAnchorElement | null = null;
  private recordButton: HTMLButtonElement | null = null;
  private stopButton: HTMLButtonElement | null = null;
  private playbackTimers: number[] = [];
  private recordingMessage: "none" | "recording" | "invalid" | { type: "captured" | "playing" | "imported"; count: number } = "none";

  constructor(root: HTMLElement) {
    this.root = root;
  }

  mount(): void {
    this.root.innerHTML = this.template();
    this.bindElements();
    this.bindControls();
    this.syncUi();
    this.visualizer?.start();
    this.textInput?.focus();
  }

  private template(): string {
    return `
      <main class="studio-shell">
        <section class="topbar" aria-label="Studio controls">
          <div class="brand-block">
            <span class="brand-mark">KS</span>
            <div>
              <h1>Keytone Studio</h1>
              <p>键音工坊</p>
            </div>
          </div>
          <div class="control-strip">
            <label>
              <span data-copy="controls.preset">Preset</span>
              <select data-control="preset">
                ${PRESETS.map((preset) => `<option value="${preset.id}">${preset.name}</option>`).join("")}
              </select>
            </label>
            <label>
              <span data-copy="controls.language">Language</span>
              <select data-control="language">
                ${LANGUAGE_OPTIONS.map((option) => `<option value="${option.value}">${option.label}</option>`).join("")}
              </select>
            </label>
            <label>
              <span data-copy="controls.scale">Scale</span>
              <select data-control="scale">
                <option value="pentatonic">Pentatonic</option>
                <option value="minor">Minor</option>
              </select>
            </label>
            <label class="volume-control">
              <span data-copy="controls.volume">Volume</span>
              <input data-control="volume" type="range" min="0" max="1" step="0.01" value="${this.state.volume}" />
            </label>
            <label class="toggle-control">
              <input data-control="quantize" type="checkbox" />
              <span data-copy="controls.quantize">Quantize</span>
            </label>
            <button data-action="start-audio" class="primary-action" type="button" data-copy="actions.startAudio">Start Audio</button>
          </div>
        </section>

        <section class="performance-deck">
          <article class="typing-card">
              <div class="panel-heading">
                <span data-copy="labels.typeSurface">Type Surface</span>
                <output data-readout="bpm">92 BPM</output>
              </div>
              <textarea data-role="input" spellcheck="false" placeholder="Type here. Every key becomes a note, beat, or texture."></textarea>
          </article>

          <section class="visualizer-card" aria-label="Realtime typing music visualization">
            <div class="visualizer-head">
              <span>Keytone Trace</span>
              <strong>Live Notes</strong>
            </div>
            <canvas data-role="visualizer" aria-label="Realtime typing music visualization"></canvas>
          </section>

          <aside class="control-dock">
            <div class="meter-panel">
              <span data-copy="labels.status">Status</span>
              <strong data-readout="status">Audio locked</strong>
            </div>
            <div class="preset-notes" data-role="preset-notes"></div>
            <div class="recording-status">
              <span data-readout="recording">No take recorded</span>
            </div>
            <div class="transport">
              <button data-action="record" type="button" data-copy="actions.record">Record</button>
              <button data-action="stop" type="button" data-copy="actions.stop">Stop</button>
              <button data-action="playback" type="button" data-copy="actions.playback">Playback</button>
              <button data-action="clear" type="button" data-copy="actions.clear">Clear</button>
            </div>
            <div class="recording-panel">
              <a data-role="download" download="keytone-recording.json" data-copy="actions.exportJson">Export JSON</a>
              <label class="import-label">
                <span data-copy="actions.importJson">Import JSON</span>
                <input data-control="import" type="file" accept="application/json,.json" />
              </label>
            </div>
          </aside>
        </section>

        <section class="keyboard-section" aria-label="Virtual keyboard">
          <div class="mapping-panel" data-role="mapping-preview"></div>
          <div data-role="keyboard" class="keyboard-grid"></div>
        </section>
      </main>
    `;
  }

  private bindElements(): void {
    this.textInput = this.root.querySelector("[data-role='input']");
    this.status = this.root.querySelector("[data-readout='status']");
    this.bpmReadout = this.root.querySelector("[data-readout='bpm']");
    this.recordingReadout = this.root.querySelector("[data-readout='recording']");
    this.downloadLink = this.root.querySelector("[data-role='download']");
    this.recordButton = this.root.querySelector("[data-action='record']");
    this.stopButton = this.root.querySelector("[data-action='stop']");

    const canvas = this.root.querySelector<HTMLCanvasElement>("[data-role='visualizer']");
    const keyboard = this.root.querySelector<HTMLElement>("[data-role='keyboard']");
    if (canvas) {
      this.visualizer = new Visualizer(canvas);
    }
    if (keyboard) {
      this.keyboardView = new KeyboardView(keyboard);
    }
  }

  private bindControls(): void {
    this.textInput?.addEventListener("keydown", (event) => this.handleKeyEvent(event));
    this.textInput?.addEventListener("keyup", (event) => {
      this.activeKeys.delete(event.code);
      this.keyboardView?.render(this.activeKeys, this.keyHeat, this.currentPreset(), this.state.scale, this.state.language);
    });

    this.root.querySelector("[data-action='start-audio']")?.addEventListener("click", () => {
      void this.startAudio();
    });

    this.root.querySelector("[data-control='preset']")?.addEventListener("change", (event) => {
      const select = event.target as HTMLSelectElement;
      this.state.presetId = select.value;
      this.synth.applyPreset(this.currentPreset());
      this.syncUi();
    });

    this.root.querySelector("[data-control='scale']")?.addEventListener("change", (event) => {
      this.state.scale = (event.target as HTMLSelectElement).value as ScaleName;
      this.syncUi();
    });

    this.root.querySelector("[data-control='language']")?.addEventListener("change", (event) => {
      this.state.language = (event.target as HTMLSelectElement).value as Language;
      this.syncUi();
    });

    this.root.querySelector("[data-control='volume']")?.addEventListener("input", (event) => {
      this.state.volume = Number((event.target as HTMLInputElement).value);
      this.synth.setVolume(this.state.volume);
    });

    this.root.querySelector("[data-control='quantize']")?.addEventListener("change", (event) => {
      this.state.quantize = (event.target as HTMLInputElement).checked;
      this.updateSequencerOptions();
    });

    this.root.querySelector("[data-action='record']")?.addEventListener("click", () => {
      if (this.recorder.isRecording) {
        this.stopRecording();
        return;
      }
      this.startRecording();
    });
    this.root.querySelector("[data-action='stop']")?.addEventListener("click", () => this.stopRecording());
    this.root.querySelector("[data-action='playback']")?.addEventListener("click", () => {
      void this.playback();
    });
    this.root.querySelector("[data-action='clear']")?.addEventListener("click", () => this.clear());
    this.root.querySelector("[data-control='import']")?.addEventListener("change", (event) => {
      void this.importRecording(event.target as HTMLInputElement);
    });

    window.addEventListener("beforeunload", () => {
      this.sequencer.stop();
      this.synth.dispose();
    });
  }

  private async startAudio(): Promise<void> {
    await this.synth.start();
    this.synth.setVolume(this.state.volume);
    this.synth.applyPreset(this.currentPreset());
    this.state.audioReady = true;
    this.syncUi();
  }

  private handleKeyEvent(event: KeyboardEvent): void {
    const raw = toRawKeyEvent(event);
    const metrics = this.analyzer.accept(raw);
    if (!metrics) {
      return;
    }

    this.state.lastBpm = this.state.quantize ? this.state.fixedBpm : metrics.bpm;
    this.updateSequencerOptions();

    const musical = mapKeyboardEvent(raw, metrics, this.currentPreset(), this.state.scale);
    this.activeKeys.add(raw.code);
    this.keyHeat = incrementHeat(this.keyHeat, raw.code);

    if (this.recorder.isRecording) {
      this.recorder.capture({
        key: raw.key,
        code: raw.code,
        type: raw.type,
        time: raw.time,
        velocity: metrics.velocity
      });
      this.setRecordingMessage("recording");
    }

    if (musical) {
      if (this.state.audioReady) {
        this.sequencer.trigger(musical);
      }
      this.visualizer?.push(musical, metrics, this.currentPreset());
    }

    this.keyboardView?.render(this.activeKeys, this.keyHeat, this.currentPreset(), this.state.scale, this.state.language);
    this.syncMeters();
  }

  private startRecording(): void {
    this.recorder.start(performance.now(), {
      presetId: this.state.presetId,
      scale: this.state.scale,
      bpm: this.state.lastBpm
    });
    this.state.lastRecording = null;
    this.setRecordingMessage("recording");
    this.syncDownload();
  }

  private stopRecording(): void {
    if (!this.recorder.isRecording) {
      this.stopPlayback();
      return;
    }

    this.state.lastRecording = this.recorder.stop(performance.now());
    this.setRecordingMessage({ type: "captured", count: this.state.lastRecording.events.length });
    this.syncDownload();
  }

  private async playback(): Promise<void> {
    if (!this.state.lastRecording) {
      return;
    }

    await this.startAudio();
    this.stopPlayback();
    const session = this.state.lastRecording;
    const preset = getPresetById(session.presetId);
    const plan = buildPlaybackPlan(session);
    this.setRecordingMessage({ type: "playing", count: plan.length });

    for (const item of plan) {
      const id = window.setTimeout(() => {
        const musical = mapKeyboardEvent(
          {
            key: item.key,
            code: item.code,
            type: item.type,
            time: performance.now(),
            repeat: false
          },
          {
            velocity: item.velocity,
            bpm: session.bpm,
            keysPerSecond: 0,
            pause: false,
            burst: false
          },
          preset,
          session.scale
        );

        if (musical) {
          this.sequencer.trigger(musical);
          this.visualizer?.push(musical, { velocity: item.velocity, bpm: session.bpm, keysPerSecond: 0, pause: false, burst: false }, preset);
          this.activeKeys.add(item.code);
          this.keyboardView?.render(this.activeKeys, this.keyHeat, preset, session.scale, this.state.language);
          window.setTimeout(() => {
            this.activeKeys.delete(item.code);
            this.keyboardView?.render(this.activeKeys, this.keyHeat, preset, session.scale, this.state.language);
          }, 110);
        }
      }, item.delay);
      this.playbackTimers.push(id);
    }

    const endId = window.setTimeout(() => {
      this.setRecordingMessage({ type: "captured", count: session.events.length });
    }, session.duration + 120);
    this.playbackTimers.push(endId);
  }

  private clear(): void {
    this.stopPlayback();
    if (this.textInput) {
      this.textInput.value = "";
    }
    this.keyHeat = new Map();
    this.activeKeys.clear();
    this.state.lastRecording = null;
    this.visualizer?.clear();
    this.keyboardView?.render(this.activeKeys, this.keyHeat, this.currentPreset(), this.state.scale, this.state.language);
    this.setRecordingMessage("none");
    this.syncDownload();
  }

  private async importRecording(input: HTMLInputElement): Promise<void> {
    const file = input.files?.[0];
    if (!file) {
      return;
    }

    try {
      this.state.lastRecording = RecordingController.deserialize(await file.text());
      this.state.presetId = this.state.lastRecording.presetId;
      this.state.scale = this.state.lastRecording.scale;
      this.state.lastBpm = this.state.lastRecording.bpm;
      this.setRecordingMessage({ type: "imported", count: this.state.lastRecording.events.length });
      this.syncUi();
      this.syncDownload();
    } catch {
      this.setRecordingMessage("invalid");
    } finally {
      input.value = "";
    }
  }

  private stopPlayback(): void {
    for (const id of this.playbackTimers) {
      window.clearTimeout(id);
    }
    this.playbackTimers = [];
    this.sequencer.stop();
  }

  private syncUi(): void {
    const preset = this.currentPreset();
    this.root.dataset.preset = preset.id;
    const presetSelect = this.root.querySelector<HTMLSelectElement>("[data-control='preset']");
    const scaleSelect = this.root.querySelector<HTMLSelectElement>("[data-control='scale']");
    const languageSelect = this.root.querySelector<HTMLSelectElement>("[data-control='language']");
    const quantizeToggle = this.root.querySelector<HTMLInputElement>("[data-control='quantize']");
    if (presetSelect) {
      presetSelect.value = this.state.presetId;
    }
    if (scaleSelect) {
      scaleSelect.value = this.state.scale;
    }
    if (languageSelect) {
      languageSelect.value = this.state.language;
    }
    if (quantizeToggle) {
      quantizeToggle.checked = this.state.quantize;
    }

    const notes = this.root.querySelector<HTMLElement>("[data-role='preset-notes']");
    if (notes) {
      notes.innerHTML = `<strong>${preset.name}</strong><p>${getCopy(this.state.language).presetDescriptions[preset.id]}</p>`;
    }

    this.renderMappingPreview();
    this.keyboardView?.render(this.activeKeys, this.keyHeat, preset, this.state.scale, this.state.language);
    this.renderCopy();
    this.syncMeters();
  }

  private syncMeters(): void {
    const copy = getCopy(this.state.language);
    if (this.status) {
      this.status.textContent = this.state.audioReady ? copy.status.audioReady : copy.status.audioLocked;
    }
    if (this.bpmReadout) {
      this.bpmReadout.textContent = `${Math.round(this.state.lastBpm)} BPM`;
    }
    if (this.recordButton) {
      this.recordButton.textContent = this.recorder.isRecording ? copy.actions.stopRecording : copy.actions.record;
      this.recordButton.classList.toggle("is-recording", this.recorder.isRecording);
    }
    if (this.stopButton) {
      this.stopButton.textContent = this.recorder.isRecording ? copy.actions.stopRecording : copy.actions.stop;
    }
  }

  private syncDownload(): void {
    if (!this.downloadLink) {
      return;
    }

    if (!this.state.lastRecording) {
      this.downloadLink.removeAttribute("href");
      this.downloadLink.classList.add("disabled");
      return;
    }

    const blob = new Blob([this.recorder.serialize(this.state.lastRecording)], { type: "application/json" });
    this.downloadLink.href = URL.createObjectURL(blob);
    this.downloadLink.classList.remove("disabled");
  }

  private updateRecordingReadout(text: string): void {
    if (this.recordingReadout) {
      this.recordingReadout.textContent = text;
    }
  }

  private setRecordingMessage(message: typeof this.recordingMessage): void {
    this.recordingMessage = message;
    this.updateRecordingReadout(this.formatRecordingMessage());
    this.syncMeters();
  }

  private renderMappingPreview(): void {
    const panel = this.root.querySelector<HTMLElement>("[data-role='mapping-preview']");
    if (!panel) {
      return;
    }

    const copy = getCopy(this.state.language);
    const preview = getMappingPreview(this.currentPreset(), this.state.scale, this.state.language);
    panel.innerHTML = `
      <div class="mapping-heading">
        <strong>${copy.labels.mappingPreview}</strong>
      </div>
      <div class="scale-preview">
        <span>${copy.labels.currentScale}</span>
        <b>${preview.scaleLabel}</b>
        <div class="scale-notes">${preview.scaleNotes.map((note) => `<i>${note}</i>`).join("")}</div>
      </div>
      <div class="mapping-list" aria-label="${copy.labels.keySounds}">
        ${preview.items
          .map(
            (item) => `
              <div class="mapping-item">
                <span>${item.group}</span>
                <strong>${item.sound}</strong>
                <p>${item.detail}</p>
              </div>
            `
          )
          .join("")}
      </div>
    `;
  }

  private formatRecordingMessage(): string {
    const copy = getCopy(this.state.language);
    if (this.recordingMessage === "none") {
      return copy.status.noRecording;
    }
    if (this.recordingMessage === "recording") {
      return copy.status.recording;
    }
    if (this.recordingMessage === "invalid") {
      return copy.status.invalidJson;
    }
    return copy.status[this.recordingMessage.type](this.recordingMessage.count);
  }

  private renderCopy(): void {
    const copy = getCopy(this.state.language);
    for (const element of this.root.querySelectorAll<HTMLElement>("[data-copy]")) {
      const path = element.dataset.copy;
      if (!path) {
        continue;
      }
      element.textContent = copyValue(copy, path);
    }

    if (this.textInput) {
      this.textInput.placeholder = copy.inputPlaceholder;
    }
    this.renderScaleOptions();
    this.updateRecordingReadout(this.formatRecordingMessage());
  }

  private renderScaleOptions(): void {
    const copy = getCopy(this.state.language);
    const scaleSelect = this.root.querySelector<HTMLSelectElement>("[data-control='scale']");
    if (!scaleSelect) {
      return;
    }

    for (const option of scaleSelect.options) {
      const value = option.value as ScaleName;
      option.textContent = copy.scales[value] ?? option.textContent;
    }
  }

  private updateSequencerOptions(): void {
    this.sequencer.setOptions({
      quantize: this.state.quantize,
      bpm: this.state.quantize ? this.state.fixedBpm : this.state.lastBpm,
      subdivision: 8
    });
  }

  private currentPreset() {
    return getPresetById(this.state.presetId);
  }
}

function toRawKeyEvent(event: KeyboardEvent): RawKeyEvent {
  return {
    key: event.key,
    code: event.code,
    type: event.type === "keyup" ? "keyup" : "keydown",
    time: performance.now(),
    repeat: event.repeat,
    altKey: event.altKey,
    ctrlKey: event.ctrlKey,
    metaKey: event.metaKey
  };
}

function incrementHeat(current: Map<string, number>, code: string): Map<string, number> {
  const next = new Map<string, number>();
  for (const [key, value] of current) {
    const faded = value * 0.982;
    if (faded > 0.02) {
      next.set(key, faded);
    }
  }
  next.set(code, Math.min(1, (next.get(code) ?? 0) + 0.18));
  return next;
}

function copyValue(source: object, path: string): string {
  const value = path.split(".").reduce<unknown>((current, key) => {
    if (current && typeof current === "object" && key in current) {
      return (current as Record<string, unknown>)[key];
    }
    return "";
  }, source);

  return typeof value === "string" ? value : "";
}

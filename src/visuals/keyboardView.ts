import type { Language } from "../core/i18n";
import { getCopy } from "../core/i18n";
import { pitchForLetter } from "../core/keyMapper";
import type { PresetDefinition, ScaleName } from "../core/types";

const ROWS = [
  ["Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6", "Digit7", "Digit8", "Digit9", "Digit0"],
  ["KeyQ", "KeyW", "KeyE", "KeyR", "KeyT", "KeyY", "KeyU", "KeyI", "KeyO", "KeyP"],
  ["KeyA", "KeyS", "KeyD", "KeyF", "KeyG", "KeyH", "KeyJ", "KeyK", "KeyL"],
  ["KeyZ", "KeyX", "KeyC", "KeyV", "KeyB", "KeyN", "KeyM"],
  ["Backspace", "Space", "Enter"]
];

const LABELS: Record<string, string> = {
  Digit1: "1",
  Digit2: "2",
  Digit3: "3",
  Digit4: "4",
  Digit5: "5",
  Digit6: "6",
  Digit7: "7",
  Digit8: "8",
  Digit9: "9",
  Digit0: "0",
  Backspace: "⌫",
  Space: "Space",
  Enter: "↵"
};

export class KeyboardView {
  private rendered = false;

  constructor(private readonly root: HTMLElement) {}

  render(activeKeys: Set<string>, heat: Map<string, number>, preset: PresetDefinition, scale: ScaleName = "pentatonic", language: Language = "zh"): void {
    if (!this.rendered) {
      this.root.innerHTML = ROWS.map(
        (row) => `
          <div class="keyboard-row">
            ${row
              .map(
                (code) => `
                  <span class="keycap" data-code="${code}">
                    <span class="keycap-main">${LABELS[code] ?? code.replace("Key", "")}</span>
                    <span class="keycap-hint"></span>
                  </span>
                `
              )
              .join("")}
          </div>
        `
      ).join("");
      this.rendered = true;
    }

    this.root.style.setProperty("--preset-accent", preset.palette.accent);
    this.root.style.setProperty("--preset-glow", preset.palette.glow);
    const copy = getCopy(language);

    for (const keycap of this.root.querySelectorAll<HTMLElement>(".keycap")) {
      const code = keycap.dataset.code ?? "";
      const heatValue = heat.get(code) ?? 0;
      keycap.classList.toggle("is-active", activeKeys.has(code));
      keycap.style.setProperty("--heat", heatValue.toFixed(3));
      const hint = keycap.querySelector<HTMLElement>(".keycap-hint");
      if (hint) {
        hint.textContent = keyHintForCode(code, scale, copy.keyHints);
      }
    }
  }
}

function keyHintForCode(code: string, scale: ScaleName, hints: Record<string, string>): string {
  if (code.startsWith("Key")) {
    return pitchForLetter(code.replace("Key", "").toLowerCase(), scale) ?? "";
  }
  return hints[code] ?? "";
}

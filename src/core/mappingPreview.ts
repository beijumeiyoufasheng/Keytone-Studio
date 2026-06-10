import { getCopy, type Language } from "./i18n";
import type { PresetDefinition, ScaleName } from "./types";

const SCALE_NOTES: Record<ScaleName, string[]> = {
  pentatonic: ["C", "D", "E", "G", "A"],
  minor: ["A", "C", "D", "E", "G"]
};

interface MappingPreviewItem {
  group: string;
  sound: string;
  detail: string;
}

interface MappingPreview {
  scaleLabel: string;
  scaleNotes: string[];
  items: MappingPreviewItem[];
}

export function getMappingPreview(preset: PresetDefinition, scale: ScaleName, language: Language): MappingPreview {
  const copy = getCopy(language);
  const groups = copy.mappingPreview.groups;
  const sounds = copy.mappingPreview.sounds;
  const details = copy.mappingPreview.details;

  return {
    scaleLabel: copy.scales[scale],
    scaleNotes: SCALE_NOTES[scale],
    items: [
      {
        group: groups.letters,
        sound: sounds.melody,
        detail: `${preset.letterInstrument} · ${details.letters}`
      },
      {
        group: groups.digits,
        sound: sounds.drums,
        detail: preset.drumKit.slice(0, 5).map((drum, index) => `${index + 1} ${drum}`).join(" · ")
      },
      {
        group: groups.space,
        sound: sounds.bassPulse,
        detail: details.space
      },
      {
        group: groups.enter,
        sound: sounds.chordEnd,
        detail: details.enter
      },
      {
        group: groups.backspace,
        sound: sounds.glitch,
        detail: details.backspace
      }
    ]
  };
}

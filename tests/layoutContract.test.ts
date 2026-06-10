import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const appSource = readFileSync("src/app.ts", "utf8");
const styles = readFileSync("src/styles.css", "utf8");

describe("single-screen performance layout", () => {
  it("keeps typing, visualization, mapping, transport, and keyboard in fixed workstation regions", () => {
    expect(appSource).toContain("performance-deck");
    expect(appSource).toContain("typing-card");
    expect(appSource).toContain("visualizer-card");
    expect(appSource).toContain("control-dock");
    expect(appSource).toContain("recording-status");

    expect(styles).toMatch(/\.performance-deck\s*\{[\s\S]*grid-template-columns:\s*minmax\(260px,\s*0\.82fr\)\s+minmax\(360px,\s*1\.18fr\)\s+minmax\(280px,\s*340px\)/);
    expect(styles).toMatch(/\.visualizer-card\s*\{[\s\S]*grid-template-rows:\s*auto\s+minmax\(0,\s*1fr\)/);
    expect(styles).toMatch(/\.visualizer-card\s+canvas\s*\{[\s\S]*min-height:\s*0/);
  });

  it("reserves a real layout row for the keyboard instead of overlaying the visualizer", () => {
    expect(styles).toMatch(/\.studio-shell\s*\{[\s\S]*height:\s*100vh/);
    expect(styles).toMatch(/\.studio-shell\s*\{[\s\S]*overflow:\s*hidden/);
    expect(styles).toMatch(/\.keyboard-section\s*\{[^}]*position:\s*relative/);
    expect(styles).not.toMatch(/\.keyboard-section\s*\{[^}]*position:\s*sticky/);
    expect(styles).toMatch(/\.performance-deck\s*\{[\s\S]*min-height:\s*0/);
  });

  it("keeps mapping preview scroll contained above recording controls", () => {
    expect(styles).toMatch(/\.control-dock\s*\{[\s\S]*grid-template-rows:\s*auto\s+minmax\(82px,\s*auto\)\s+auto\s+auto\s+auto/);
    expect(styles).toMatch(/\.control-dock\s*\{[\s\S]*align-content:\s*start/);
    expect(appSource).not.toMatch(/<aside class="control-dock">[\s\S]*<div class="mapping-panel"[\s\S]*<\/aside>/);
  });

  it("places the sound preview beside the virtual keyboard in the bottom dock", () => {
    expect(appSource).toMatch(/<section class="keyboard-section"[\s\S]*<div class="mapping-panel" data-role="mapping-preview"><\/div>[\s\S]*<div data-role="keyboard" class="keyboard-grid"><\/div>[\s\S]*<\/section>/);
    expect(styles).toMatch(/\.keyboard-section\s*\{[^}]*display:\s*grid/);
    expect(styles).toMatch(/\.keyboard-section\s*\{[^}]*grid-template-columns:\s*minmax\(360px,\s*0\.42fr\)\s+minmax\(0,\s*0\.58fr\)/);
    expect(styles).toMatch(/\.keyboard-section\s+\.mapping-panel\s*\{[^}]*overflow:\s*visible/);
    expect(styles).not.toMatch(/\.keyboard-section\s+\.mapping-panel\s*\{[^}]*max-height/);
    expect(styles).toMatch(/\.mapping-panel\s*\{[\s\S]*min-height:\s*0/);
    expect(styles).toMatch(/@media\s*\(max-width:\s*1180px\)\s*\{[\s\S]*\.keyboard-section\s*\{[^}]*grid-template-columns:\s*1fr/);
  });
});

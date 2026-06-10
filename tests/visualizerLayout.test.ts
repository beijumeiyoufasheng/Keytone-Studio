import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const source = readFileSync("src/visuals/visualizer.ts", "utf8");

describe("visualizer layout", () => {
  it("keeps note particles and timeline inside a visible bottom gutter", () => {
    expect(source).toContain("VISUALIZER_BOTTOM_GUTTER");
    expect(source).toMatch(/const\s+y\s*=\s*height\s*-\s*VISUALIZER_BOTTOM_GUTTER\s*-\s*lane\s*\*\s*28/);
    expect(source).toMatch(/const\s+baseY\s*=\s*height\s*-\s*VISUALIZER_BOTTOM_GUTTER\s*\+\s*18/);
  });
});

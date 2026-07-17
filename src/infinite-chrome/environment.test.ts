import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

describe("desert environment atmosphere", () => {
  it("does not reintroduce fog or an unconditional horizon glow band", () => {
    const environmentSource = readFileSync(new URL("./environment.ts", import.meta.url), "utf8");
    const sceneSource = readFileSync(new URL("./scene.tsx", import.meta.url), "utf8");

    expect(environmentSource).not.toContain("fogDensity");
    expect(environmentSource).not.toContain("horizonGlow");
    expect(sceneSource).not.toContain("FogExp2");
  });
});

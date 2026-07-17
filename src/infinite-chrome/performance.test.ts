import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

function source(name: string): string {
  return readFileSync(new URL(name, import.meta.url), "utf8");
}

describe("Infinite Chrome renderer resource lifetime", () => {
  it("uses one explicitly disposed highlight pyramid for all optical controls", () => {
    const postSource = source("./postprocessing.ts");

    expect(postSource.match(/\bbloom\(/g)).toHaveLength(1);
    expect(postSource).toContain("opticalPipeline.bloomNode.dispose()");
    expect(postSource).toContain("updateInfiniteChromeOpticalPipeline");
  });

  it("does not rebuild the post pipeline or materials for continuous slider values", () => {
    const sceneSource = source("./scene.tsx");
    const materialSource = source("./react-material.tsx");

    expect(sceneSource).not.toContain("JSON.stringify(preset.optics)");
    expect(sceneSource).not.toContain("JSON.stringify(preset.material)");
    expect(materialSource).toContain("bundle.update(preset)");
    expect(sceneSource).toContain('frameloop="demand"');
  });

  it("redraws one retained desert texture and uses the selected preview scale", () => {
    const environmentSource = source("./environment.ts");
    const contextSource = source("./context.tsx");
    const sceneSource = source("./scene.tsx");

    expect(environmentSource).toContain("updateDesertEnvironmentTexture");
    expect(contextSource).toContain("updateDesertEnvironmentTexture(generatedReflectionTexture");
    expect(sceneSource).toContain("renderScale = 1.5");
    expect(sceneSource).toContain("dpr={THREE.MathUtils.clamp(renderScale, 0.75, 2)}");
  });
});

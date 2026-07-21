import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import type { ToolcraftState } from "@/toolcraft/runtime";

import {
  createInfiniteChromePreset,
  resolveInfiniteChromeEnvironmentId,
} from "./infinite-chrome-playground";

function stateWithValues(values: Record<string, unknown>): ToolcraftState {
  return { values } as unknown as ToolcraftState;
}

describe("createInfiniteChromePreset", () => {
  it("keeps marketing masthead and footer copy out of the playground canvas", () => {
    const source = readFileSync(new URL("./infinite-chrome-playground.tsx", import.meta.url), "utf8");

    expect(source).not.toContain("REALTIME MATERIALS FOR THREE.JS");
    expect(source).not.toContain("ONE WORLD. ONE HORIZON. INFINITE REFLECTION.");
    expect(source).not.toContain("WEBGPU / LIVE");
  });

  it("shares one environment texture between the chrome renderer and full-bleed preview", () => {
    const source = readFileSync(new URL("./infinite-chrome-playground.tsx", import.meta.url), "utf8");

    expect(source).toContain("<InfiniteChromePreviewBleed");
    expect(source).toContain("texture={backdropTexture}");
    expect(source).toContain('previewBackdrop="external"');
    expect(source).toContain('previewVignette="external"');
    expect(source).toContain("reflectionTexture={reflectionTexture}");
  });

  it("maps typography spacing into the reusable renderer preset", () => {
    const preset = createInfiniteChromePreset(stateWithValues({
      "type.tracking": 0.125,
      "type.lineHeight": 1.32,
    }));

    expect(preset.type.tracking).toBe(0.125);
    expect(preset.type.lineHeight).toBe(1.32);
  });

  it("ignores legacy material-tone state now that palettes belong to environments", () => {
    const preset = createInfiniteChromePreset(stateWithValues({
      "material.tonePreset": "gold",
      "material.toneStrength": 0.73,
    }));

    expect("tonePreset" in preset.material).toBe(false);
    expect("toneStrength" in preset.material).toBe(false);
  });

  it("drops legacy inset bevel values from the reusable renderer preset", () => {
    const preset = createInfiniteChromePreset(stateWithValues({
      "geometry.bevelProfile": "inset",
    }));

    expect("bevelProfile" in preset.geometry).toBe(false);
  });

  it("maps Toolcraft vector objects into the renderer vanishing point", () => {
    const preset = createInfiniteChromePreset(stateWithValues({
      "geometry.vanishingPoint": { x: "0.64", y: "-0.37" },
    }));

    expect(preset.geometry.vanishingPoint).toEqual([0.64, -0.37]);
  });

  it("keeps tuple compatibility for imported legacy settings", () => {
    const preset = createInfiniteChromePreset(stateWithValues({
      "geometry.vanishingPoint": [-0.25, 0.8],
    }));

    expect(preset.geometry.vanishingPoint).toEqual([-0.25, 0.8]);
  });

  it("drops legacy fog values instead of exporting or rendering them", () => {
    const preset = createInfiniteChromePreset(stateWithValues({
      "scene.fogDensity": 0.7,
    }));

    expect("fogDensity" in preset.scene).toBe(false);
  });

  it("recovers removed environment ids to the current default world", () => {
    expect(resolveInfiniteChromeEnvironmentId("high-noon")).toBe("desert-chrome-01");
    expect(resolveInfiniteChromeEnvironmentId("pink-cloud")).toBe("pink-cloud");
    const recovered = createInfiniteChromePreset(stateWithValues({
      "scene.preset": "storm-front",
      "scene.skyGradient": {
        angle: 180,
        gradientType: "linear",
        stops: [{ color: "#123456", opacity: 100, position: "0%" }],
      },
    }));
    expect(recovered.scene.preset).toBe("desert-chrome-01");
    expect(recovered.scene.skyGradient).toEqual(
      createInfiniteChromePreset(stateWithValues({})).scene.skyGradient,
    );
  });
});

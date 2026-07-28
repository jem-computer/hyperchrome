import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import type { ToolcraftState } from "@/toolcraft/runtime";

import {
  createInfiniteChromePreset,
  resolveInfiniteChromeEnvironmentId,
  resolveInfiniteChromeSurfaceMode,
} from "./infinite-chrome-playground";
import { appSchema } from "./app-schema";

function stateWithValues(values: Record<string, unknown>): ToolcraftState {
  return { values } as unknown as ToolcraftState;
}

describe("createInfiniteChromePreset", () => {
  it("schema-backed controls map into Infinite Chrome behavior", () => {
    const source = readFileSync(
      new URL("./infinite-chrome-playground.tsx", import.meta.url),
      "utf8",
    );
    const runtimeOwnedTargets = new Set([
      "export.image.format",
      "export.image.resolution",
      "export.includeBackground",
    ]);

    for (const section of appSchema.panels.controls?.sections ?? []) {
      if (section.title === "Setup") {
        const renderScale = Object.values(section.controls).find(
          (control) => control.target === "canvas.renderScale",
        );
        expect(renderScale).toMatchObject({
          defaultValue: 1.5,
          max: 2,
          min: 1,
          step: 0.25,
          type: "slider",
          variant: "discrete",
        });
        continue;
      }

      for (const control of Object.values(section.controls)) {
        if (
          control.type === "panelActions" ||
          control.type === "settingsTransfer"
        ) {
          continue;
        }

        if (runtimeOwnedTargets.has(control.target)) {
          if (control.target === "export.includeBackground") {
            expect(source).toContain("shouldIncludeToolcraftPreviewBackground");
          } else {
            expect(
              source,
              `${control.target} must be consumed by preview or export behavior.`,
            ).toContain(control.target);
          }
          continue;
        }

        let alternateValue: unknown;
        if (
          (control.type === "select" || control.type === "segmented") &&
          control.options
        ) {
          alternateValue =
            control.options.find(
              (option) => option.value !== control.defaultValue,
            )?.value;
        } else if (control.type === "imagePicker" && control.items) {
          alternateValue =
            control.items.find((item) => item.value !== control.defaultValue)
              ?.value;
        } else if (control.type === "slider") {
          alternateValue =
            control.defaultValue === control.max ? control.min : control.max;
        } else if (control.type === "switch") {
          alternateValue = !control.defaultValue;
        } else if (control.type === "text") {
          alternateValue = `${String(control.defaultValue)} TEST`;
        } else if (control.type === "color") {
          alternateValue =
            control.defaultValue === "#ABCDEF" ? "#123456" : "#ABCDEF";
        } else if (control.type === "vector") {
          alternateValue = { x: "0.67", y: "-0.42" };
        } else if (
          control.type === "gradient" &&
          control.defaultValue &&
          typeof control.defaultValue === "object" &&
          "stops" in control.defaultValue &&
          Array.isArray(control.defaultValue.stops)
        ) {
          alternateValue = {
            ...control.defaultValue,
            stops: control.defaultValue.stops.map((stop, index) =>
              index === 0 ? { ...stop, color: "#ABCDEF" } : stop,
            ),
          };
        }

        expect(
          alternateValue,
          `${control.target} needs an alternate test value.`,
        ).not.toBeUndefined();

        const baseline = createInfiniteChromePreset(stateWithValues({}));
        const changed = createInfiniteChromePreset(
          stateWithValues({ [control.target]: alternateValue }),
        );

        expect(
          changed,
          `${control.target} must change the reusable renderer preset.`,
        ).not.toEqual(baseline);
      }
    }
  });

  it("copy preset and image export use current runtime state", () => {
    const source = readFileSync(
      new URL("./infinite-chrome-playground.tsx", import.meta.url),
      "utf8",
    );

    expect(source).toContain('action.value === "copy-preset"');
    expect(source).toContain("navigator.clipboard.writeText");
    expect(source).toContain('action.value !== "export-png"');
    expect(source).toContain("export.image.format");
    expect(source).toContain("export.image.resolution");
    expect(source).toContain("createToolcraftPngExportCanvas");
    expect(source).toContain("downloadCanvas");
  });

  it("local settings restore after reload", () => {
    expect(appSchema.persistence).toMatchObject({
      include: ["values", "canvas", "panels"],
      key: "toolcraft:infinite-chrome:state:v8",
      storage: "localStorage",
      version: 8,
    });
  });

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

  it("offers every bundled display face and falls back from stale font ids", () => {
    const typography = appSchema.panels.controls?.sections.find(
      (section) => section.title === "Typography",
    );
    expect(typography?.controls.family.options).toHaveLength(9);
    expect(typography?.controls.family.options?.map((option) => option.label)).toContain("Bungee");
    expect(createInfiniteChromePreset(stateWithValues({ "type.family": "bungee" })).type.family).toBe("bungee");
    expect(createInfiniteChromePreset(stateWithValues({ "type.family": "removed-font" })).type.family).toBe("monumental");
  });

  it("maps procedural surface controls without changing the reflected environment", () => {
    const preset = createInfiniteChromePreset(stateWithValues({
      "material.surfaceMode": "weathered",
      "material.surfaceAmount": 0.64,
      "material.surfaceScale": 2.2,
    }));
    expect(preset.material.surfaceMode).toBe("weathered");
    expect(preset.material.surfaceAmount).toBe(0.64);
    expect(preset.material.surfaceScale).toBe(2.2);
    expect(resolveInfiniteChromeSurfaceMode("legacy-scratches")).toBe("hand-polished");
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

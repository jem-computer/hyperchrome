import { describe, expect, it } from "vitest";

import {
  getInfiniteChromeEnvironmentPreset,
  infiniteChromeDefaultPreset,
  infiniteChromeEnvironmentPresets,
} from "./presets";

describe("Infinite Chrome environment presets", () => {
  it("does not expose the removed inset bevel profile", () => {
    expect("bevelProfile" in infiniteChromeDefaultPreset.geometry).toBe(false);
  });

  it("keeps the classic title metrics neutral until they are art directed", () => {
    expect(infiniteChromeDefaultPreset.type.tracking).toBe(0);
    expect(infiniteChromeDefaultPreset.type.lineHeight).toBe(1);
  });

  it("keeps palette authorship in environments rather than the physical material", () => {
    expect("tonePreset" in infiniteChromeDefaultPreset.material).toBe(false);
    expect("toneStrength" in infiniteChromeDefaultPreset.material).toBe(false);
    expect("toneMap" in infiniteChromeDefaultPreset.material).toBe(false);
  });

  it("ships subtle hand-polished normal distortion without painting the material", () => {
    expect(infiniteChromeDefaultPreset.material.surfaceMode).toBe("hand-polished");
    expect(infiniteChromeDefaultPreset.material.surfaceAmount).toBeCloseTo(0.14);
    expect(infiniteChromeDefaultPreset.material.surfaceScale).toBe(1);
  });

  it("authors every environment as a complete reflected world", () => {
    for (const { settings } of Object.values(infiniteChromeEnvironmentPresets)) {
      expect(settings.skyGradient.stops.length).toBeGreaterThanOrEqual(4);
      expect(settings.groundGradient.stops.length).toBeGreaterThanOrEqual(4);
      expect(settings.horizon).toBeGreaterThan(0.2);
      expect("fogDensity" in settings).toBe(false);
      expect(settings.ambientIntensity).toBeGreaterThan(0);
    }
    expect("fogDensity" in infiniteChromeDefaultPreset.scene).toBe(false);
    expect(Object.keys(infiniteChromeEnvironmentPresets)).toEqual([
      "desert-chrome-01",
      "desert-chrome-02",
      "blue-sea",
      "pink-cloud",
      "blue-red",
      "eighties-silver",
      "gold",
      "hot-sunset",
    ]);
    expect(infiniteChromeEnvironmentPresets["desert-chrome-01"].settings.mountainShape).toBe("serrated");
    expect(infiniteChromeEnvironmentPresets["hot-sunset"].settings.skyGradient.stops).toHaveLength(7);
    expect(infiniteChromeDefaultPreset.scene.preset).toBe("desert-chrome-01");
    expect(infiniteChromeDefaultPreset.scene.skyGradient).toEqual(
      infiniteChromeEnvironmentPresets["desert-chrome-01"].settings.skyGradient,
    );
    expect(getInfiniteChromeEnvironmentPreset("high-noon")).toBeUndefined();
  });

  it("returns editable gradient copies instead of mutating authored presets", () => {
    const first = getInfiniteChromeEnvironmentPreset("pink-cloud");
    const second = getInfiniteChromeEnvironmentPreset("pink-cloud");

    expect(first).toBeDefined();
    expect(second).toBeDefined();
    expect(first?.skyGradient).not.toBe(second?.skyGradient);
    expect(first?.skyGradient.stops[0]).not.toBe(second?.skyGradient.stops[0]);
  });
});

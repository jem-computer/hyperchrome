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

  it("defaults to the authored Desert Chrome tone while keeping it adjustable", () => {
    expect(infiniteChromeDefaultPreset.material.tonePreset).toBe("desert-chrome-01");
    expect(infiniteChromeDefaultPreset.material.toneStrength).toBe(0.86);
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
  });

  it("returns editable gradient copies instead of mutating authored presets", () => {
    const first = getInfiniteChromeEnvironmentPreset("dusk-fade");
    const second = getInfiniteChromeEnvironmentPreset("dusk-fade");

    expect(first).toBeDefined();
    expect(second).toBeDefined();
    expect(first?.skyGradient).not.toBe(second?.skyGradient);
    expect(first?.skyGradient.stops[0]).not.toBe(second?.skyGradient.stops[0]);
  });
});

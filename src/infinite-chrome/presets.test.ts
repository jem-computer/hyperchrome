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

  it("authors every environment as a complete reflected world", () => {
    for (const { settings } of Object.values(infiniteChromeEnvironmentPresets)) {
      expect(settings.skyGradient.stops.length).toBeGreaterThanOrEqual(4);
      expect(settings.groundGradient.stops.length).toBeGreaterThanOrEqual(4);
      expect(settings.horizon).toBeGreaterThan(0.2);
      expect("fogDensity" in settings).toBe(false);
      expect(settings.ambientIntensity).toBeGreaterThan(0);
    }
    expect("fogDensity" in infiniteChromeDefaultPreset.scene).toBe(false);
    expect(Object.keys(infiniteChromeEnvironmentPresets)).toHaveLength(13);
    expect(infiniteChromeEnvironmentPresets["desert-chrome-01"].settings.mountainShape).toBe("serrated");
    expect(infiniteChromeEnvironmentPresets["hot-sunset"].settings.skyGradient.stops).toHaveLength(7);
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

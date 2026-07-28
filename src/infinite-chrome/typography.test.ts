import { describe, expect, it } from "vitest";
import { FontLoader } from "three/addons/loaders/FontLoader.js";

import gentilisBold from "../../public/fonts/gentilis_bold.typeface.json" with { type: "json" };

import {
  chromeLockupCenterX,
  createTrackedFont,
  resolveChromeCompositionFit,
  resolveChromeLineHeight,
  resolveChromeLineOffset,
  resolveChromeLockupPosition,
  resolveChromeTracking,
} from "./typography";

describe("Infinite Chrome typography metrics", () => {
  const font = new FontLoader().parse(
    gentilisBold as unknown as Parameters<FontLoader["parse"]>[0],
  );

  it("adds true glyph advance tracking without changing the source font", () => {
    const tracked = createTrackedFont(font, 0.1);
    const expectedAdvance = 0.1 * font.data.resolution;

    expect(tracked).not.toBe(font);
    expect(tracked.data.glyphs.A.ha - font.data.glyphs.A.ha).toBeCloseTo(expectedAdvance);
    expect(tracked.data.glyphs.A.o).toBe(font.data.glyphs.A.o);
  });

  it("keeps zero tracking allocation-free and clamps imported extremes", () => {
    expect(createTrackedFont(font, 0)).toBe(font);
    expect(resolveChromeTracking(-2)).toBe(-0.08);
    expect(resolveChromeTracking(2)).toBe(0.2);
  });

  it("moves stacked baselines symmetrically and keeps a single line centered", () => {
    expect(resolveChromeLineOffset(0, 1, 1.5)).toBe(0);
    expect(resolveChromeLineOffset(0, 2, 1.5)).toBeCloseTo(1.17);
    expect(resolveChromeLineOffset(1, 2, 1.5)).toBeCloseTo(-1.17);
    expect(resolveChromeLineHeight(9)).toBe(1.5);
  });

  it("keeps single and stacked lockups on the camera's horizontal center", () => {
    expect(chromeLockupCenterX).toBe(0);
    expect(resolveChromeLockupPosition(1)).toEqual([chromeLockupCenterX, 0, 0]);
    expect(resolveChromeLockupPosition(2)).toEqual([chromeLockupCenterX, 0.12, 0]);
  });

  it("fits wide lockups inside square and portrait compositions", () => {
    const bounds = { minX: -3.275, maxX: 3.275, minY: -0.9, maxY: 0.9, minZ: -0.6, maxZ: 0.6 };
    const square = resolveChromeCompositionFit({
      aspect: 1,
      bounds,
      cameraDistance: 9.4,
      fovDegrees: 31,
    });
    const portrait = resolveChromeCompositionFit({
      aspect: 9 / 16,
      bounds,
      cameraDistance: 9.4,
      fovDegrees: 31,
    });
    const wide = resolveChromeCompositionFit({
      aspect: 16 / 10,
      bounds,
      cameraDistance: 9.4,
      fovDegrees: 31,
    });

    expect(square).toBeLessThan(0.75);
    expect(portrait).toBeLessThan(square);
    expect(wide).toBeGreaterThan(square);
    expect(wide).toBeLessThanOrEqual(1);
  });
});

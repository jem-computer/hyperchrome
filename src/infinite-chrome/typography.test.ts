import { describe, expect, it } from "vitest";
import { FontLoader } from "three/addons/loaders/FontLoader.js";

import gentilisBold from "../../public/fonts/gentilis_bold.typeface.json";

import {
  chromeLockupCenterX,
  createTrackedFont,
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
    expect(resolveChromeLockupPosition(1)).toEqual([chromeLockupCenterX, 0, 0]);
    expect(resolveChromeLockupPosition(2)).toEqual([chromeLockupCenterX, 0.12, 0]);
  });
});

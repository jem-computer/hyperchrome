import { Font, type FontData } from "three/addons/loaders/FontLoader.js";

export const defaultChromeLineHeight = 1;
export const defaultChromeTracking = 0;
export const chromeLockupCenterX = 0;

export type ChromeCompositionBounds = {
  maxX: number;
  maxY: number;
  maxZ: number;
  minX: number;
  minY: number;
  minZ: number;
};

export function resolveChromeCompositionFit({
  aspect,
  bounds,
  cameraDistance,
  fovDegrees,
  orbitDegrees = 22,
  safeFrame = 0.84,
}: {
  aspect: number;
  bounds: ChromeCompositionBounds;
  cameraDistance: number;
  fovDegrees: number;
  orbitDegrees?: number;
  safeFrame?: number;
}): number {
  const viewHeight = 2 * Math.tan((fovDegrees * Math.PI) / 360) * cameraDistance;
  const viewWidth = viewHeight * Math.max(aspect, 0.01);
  const orbit = (orbitDegrees * Math.PI) / 180;
  const depthHalf = Math.max(Math.abs(bounds.minZ), Math.abs(bounds.maxZ));
  const widthHalf = Math.max(Math.abs(bounds.minX), Math.abs(bounds.maxX)) * Math.cos(orbit)
    + depthHalf * Math.sin(orbit);
  const heightHalf = Math.max(Math.abs(bounds.minY), Math.abs(bounds.maxY)) * Math.cos(orbit)
    + depthHalf * Math.sin(orbit);
  const widthFit = (viewWidth * safeFrame) / Math.max(widthHalf * 2, 0.001);
  const heightFit = (viewHeight * safeFrame) / Math.max(heightHalf * 2, 0.001);
  return Math.min(1, widthFit, heightFit);
}

export function resolveChromeLineHeight(value: number | undefined): number {
  if (!Number.isFinite(value)) return defaultChromeLineHeight;
  return Math.min(1.5, Math.max(0.65, Number(value)));
}

export function resolveChromeTracking(value: number | undefined): number {
  if (!Number.isFinite(value)) return defaultChromeTracking;
  return Math.min(0.2, Math.max(-0.08, Number(value)));
}

export function createTrackedFont(font: Font, tracking: number | undefined): Font {
  const resolvedTracking = resolveChromeTracking(tracking);
  if (Math.abs(resolvedTracking) < 0.00001) return font;

  const advanceAdjustment = resolvedTracking * font.data.resolution;
  const glyphs = Object.fromEntries(
    Object.entries(font.data.glyphs).map(([character, glyph]) => [
      character,
      { ...glyph, ha: glyph.ha + advanceAdjustment },
    ]),
  );

  return new Font({ ...font.data, glyphs } as FontData);
}

export function resolveChromeLineOffset(
  index: number,
  lineCount: number,
  lineHeight: number | undefined,
): number {
  if (lineCount <= 1) return 0;
  const halfBaselineDistance = 0.78 * resolveChromeLineHeight(lineHeight);
  return index === 0 ? halfBaselineDistance : -halfBaselineDistance;
}

export function resolveChromeLockupPosition(lineCount: number): [number, number, number] {
  return [chromeLockupCenterX, lineCount > 1 ? 0.12 : 0, 0];
}

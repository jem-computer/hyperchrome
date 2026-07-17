import { Font, type FontData } from "three/addons/loaders/FontLoader.js";

export const defaultChromeLineHeight = 1;
export const defaultChromeTracking = 0;
export const chromeLockupCenterX = -1.08;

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

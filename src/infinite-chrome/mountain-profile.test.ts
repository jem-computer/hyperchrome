import { describe, expect, it } from "vitest";

import { resolveMountainBlur, sampleMountainProfile } from "./mountain-profile";
import type { InfiniteChromePreset } from "./types";

const shapes: InfiniteChromePreset["scene"]["mountainShape"][] = ["serrated", "soft", "swirl", "mesa"];

function samples(shape: InfiniteChromePreset["scene"]["mountainShape"], character = 0.72, sharpness = 0.72): number[] {
  return Array.from({ length: 257 }, (_, index) => sampleMountainProfile({
    character,
    layerSeed: 2,
    scale: 1.8,
    shape,
    sharpness,
    x: index / 256,
  }));
}

function meanDifference(a: number[], b: number[]): number {
  return a.reduce((sum, value, index) => sum + Math.abs(value - b[index]), 0) / a.length;
}

describe("mountain ridge profiles", () => {
  it("is deterministic, bounded, and seamless for every shape", () => {
    for (const shape of shapes) {
      const first = samples(shape);
      expect(first).toEqual(samples(shape));
      expect(first.every((value) => value >= 0 && value <= 1)).toBe(true);
      expect(first[0]).toBeCloseTo(first[first.length - 1], 10);
    }
  });

  it("gives every named shape a materially different silhouette", () => {
    for (let left = 0; left < shapes.length; left += 1) {
      for (let right = left + 1; right < shapes.length; right += 1) {
        expect(meanDifference(samples(shapes[left]), samples(shapes[right]))).toBeGreaterThan(0.08);
      }
    }
  });

  it("makes sharpness and character visible in every mode", () => {
    for (const shape of shapes) {
      expect(meanDifference(samples(shape, 0.72, 0), samples(shape, 0.72, 1))).toBeGreaterThan(0.035);
      expect(meanDifference(samples(shape, 0, 0.72), samples(shape, 1, 0.72))).toBeGreaterThan(0.012);
    }
    expect(resolveMountainBlur(0)).toBeGreaterThan(6);
    expect(resolveMountainBlur(1)).toBeCloseTo(0.15);
  });

  it("uses independent silhouettes for each range layer", () => {
    const layer = (layerSeed: number) => Array.from({ length: 128 }, (_, index) => sampleMountainProfile({
      character: 0.8,
      layerSeed,
      scale: 1.4,
      shape: "serrated",
      sharpness: 0.8,
      x: index / 127,
    }));
    expect(meanDifference(layer(0), layer(1))).toBeGreaterThan(0.08);
    expect(meanDifference(layer(1), layer(2))).toBeGreaterThan(0.08);
  });
});

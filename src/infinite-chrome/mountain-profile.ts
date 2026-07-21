import type { InfiniteChromePreset } from "./types";

type MountainShape = InfiniteChromePreset["scene"]["mountainShape"];

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function fract(value: number): number {
  return value - Math.floor(value);
}

function wrap01(value: number): number {
  return ((value % 1) + 1) % 1;
}

function hash(index: number, seed: number): number {
  return fract(Math.sin(index * 127.1 + seed * 311.7) * 43758.5453123);
}

function smootherStep(value: number): number {
  const t = clamp01(value);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function periodicValueNoise(x: number, cycles: number, seed: number): number {
  const count = Math.max(1, Math.round(cycles));
  const position = wrap01(x) * count;
  const index = Math.floor(position);
  const amount = smootherStep(fract(position));
  const a = hash(index % count, seed);
  const b = hash((index + 1) % count, seed);
  return a + (b - a) * amount;
}

function periodicFbm(x: number, baseCycles: number, seed: number): number {
  let value = 0;
  let weight = 0;
  let amplitude = 0.58;
  for (let octave = 0; octave < 4; octave += 1) {
    const cycles = Math.max(1, Math.round(baseCycles * 2 ** octave));
    value += (periodicValueNoise(x, cycles, seed + octave * 19) * 2 - 1) * amplitude;
    weight += amplitude;
    amplitude *= 0.48;
  }
  return value / Math.max(weight, 0.001);
}

function peakFieldAtCycles(
  x: number,
  cycles: number,
  seed: number,
  skew: number,
): number {
  const count = Math.max(2, Math.round(cycles));
  const offset = hash(0, seed) / count;
  const position = wrap01(x + offset) * count;
  const index = Math.floor(position);
  const phase = fract(position);
  const peak = phase < skew
    ? phase / Math.max(skew, 0.001)
    : (1 - phase) / Math.max(1 - skew, 0.001);
  const amplitude = 0.62 + hash(index % count, seed + 7) * 0.38;
  return clamp01(peak * amplitude);
}

function peakField(
  x: number,
  cycles: number,
  seed: number,
  skew = 0.5,
): number {
  const lower = Math.max(2, Math.floor(cycles));
  const upper = lower + 1;
  const amount = smootherStep(cycles - lower);
  const a = peakFieldAtCycles(x, lower, seed, skew);
  const b = peakFieldAtCycles(x, upper, seed + 41, skew);
  return a + (b - a) * amount;
}

export type MountainProfileOptions = {
  character: number;
  layerSeed?: number;
  scale: number;
  shape: MountainShape;
  sharpness: number;
  x: number;
};

/** A deterministic, seamless 0–1 ridge profile for the equirectangular desert world. */
export function sampleMountainProfile({
  character,
  layerSeed = 0,
  scale,
  shape,
  sharpness,
  x,
}: MountainProfileOptions): number {
  const detail = clamp01(character);
  const edge = clamp01(sharpness);
  const scaleT = clamp01((scale - 0.45) / (2.4 - 0.45));
  const density = 3.2 + scaleT * 9.8;
  const seed = layerSeed * 53 + 17;
  const wrappedX = wrap01(x);
  let profile = 0;

  if (shape === "soft") {
    const broad = peakField(wrappedX, density * 0.48, seed, 0.5);
    const folds = periodicFbm(wrappedX, Math.max(2, density * 0.36), seed + 13) * 0.5 + 0.5;
    profile = broad * (0.74 + detail * 0.12) + folds * (0.18 + detail * 0.08);
    profile = Math.pow(clamp01(profile), 0.72 + edge * 0.82);
  } else if (shape === "swirl") {
    const warp = periodicFbm(wrappedX, Math.max(2, density * 0.34), seed + 5);
    const warpedX = wrap01(wrappedX + warp * (0.025 + detail * 0.055));
    const shoulder = peakField(warpedX, density * 0.64, seed, 0.3);
    const leewardCuts = peakField(warpedX, density * 1.28, seed + 29, 0.2);
    const erosion = periodicFbm(warpedX, Math.max(3, density * 0.8), seed + 71) * 0.5 + 0.5;
    profile = shoulder * (0.92 - leewardCuts * detail * 0.28) + erosion * (0.08 + detail * 0.1);
    profile = Math.pow(clamp01(profile), 0.9 + edge * 1.45);
  } else if (shape === "mesa") {
    const broad = peakField(wrappedX, density * 0.42, seed, 0.46);
    const shoulder = smootherStep((broad - (0.08 + edge * 0.08)) / (0.48 - edge * 0.16));
    const capVariation = periodicValueNoise(wrappedX, Math.max(2, density * 0.42), seed + 97);
    const cap = 0.72 + capVariation * (0.06 + detail * 0.05);
    profile = shoulder > cap ? cap : shoulder;
    profile += periodicFbm(wrappedX, Math.max(3, density), seed + 31) * detail * 0.055;
  } else {
    const primary = peakField(wrappedX, density, seed, 0.5);
    const secondary = peakField(wrappedX, density * 1.88, seed + 23, 0.47);
    const ridge = primary * (0.82 - detail * 0.12) + secondary * (0.12 + detail * 0.34);
    profile = Math.pow(clamp01(ridge), 0.78 + edge * 2.2 + detail * 0.28);
  }

  return Math.pow(clamp01(profile), 0.72 + edge * 0.95);
}

export function resolveMountainBlur(sharpness: number): number {
  return 0.15 + (1 - clamp01(sharpness)) ** 1.55 * 6.2;
}

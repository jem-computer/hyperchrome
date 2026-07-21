import type { ChromeGradient, ChromeTonePaletteId, ChromeToneStop } from "./types";

export type InfiniteChromeTonePalette = {
  id: ChromeTonePaletteId;
  label: string;
  source: { base: string };
  horizon: { groundStart: number; skyEnd: number };
  stops: readonly ChromeToneStop[];
};

const toneStop = (
  position: number,
  color: string,
  midpoint = 0.5,
): ChromeToneStop => ({ color, midpoint, position });

export const infiniteChromeTonePalettes: Readonly<
  Record<ChromeTonePaletteId, InfiniteChromeTonePalette>
> = {
  "desert-chrome-01": {
    id: "desert-chrome-01",
    label: "Desert Chrome 01",
    source: { base: "DSCT BASE [DEFAULT]" },
    horizon: { skyEnd: 0.601, groundStart: 0.614 },
    stops: [
      toneStop(0, "#7FBCF5"),
      toneStop(0.124, "#FFFFFF"),
      toneStop(0.3, "#EFBA52"),
      toneStop(0.422, "#C7733B"),
      toneStop(0.601, "#000000", 0.42),
      toneStop(0.614, "#FFFFFF"),
      toneStop(1, "#1359A7", 0.65),
    ],
  },
  "desert-chrome-02": {
    id: "desert-chrome-02",
    label: "Desert Chrome 02",
    source: { base: "DESCHROME01" },
    horizon: { skyEnd: 0.601, groundStart: 0.614 },
    stops: [
      toneStop(0, "#FFFFFF"),
      toneStop(0.208, "#EEC391"),
      toneStop(0.386, "#C56949"),
      toneStop(0.601, "#000000", 0.42),
      toneStop(0.614, "#FFFFFF"),
      toneStop(1, "#557DEF", 0.65),
    ],
  },
  "blue-sea": {
    id: "blue-sea",
    label: "Blue Sea Chrome",
    source: { base: "DSCT BASE 07" },
    horizon: { skyEnd: 0.601, groundStart: 0.614 },
    stops: [
      toneStop(0.045, "#85B7E6"),
      toneStop(0.124, "#FFFFFF"),
      toneStop(0.366, "#3B76C7"),
      toneStop(0.601, "#000000", 0.42),
      toneStop(0.614, "#FFFFFF"),
      toneStop(1, "#1347A7", 0.65),
    ],
  },
  "pink-cloud": {
    id: "pink-cloud",
    label: "Pink Cloud Chrome",
    source: { base: "PINK CLOUD BASE" },
    horizon: { skyEnd: 0.624, groundStart: 0.636 },
    stops: [
      toneStop(0, "#CDE5E4"),
      toneStop(0.295, "#D97A7A", 0.69),
      toneStop(0.624, "#070C21"),
      toneStop(0.636, "#FFFFFF"),
      toneStop(0.782, "#D19E85"),
      toneStop(1, "#FFFFFF"),
    ],
  },
  "blue-red": {
    id: "blue-red",
    label: "Blue / Red Chrome",
    source: { base: "DSCT BASE 04" },
    horizon: { skyEnd: 0.601, groundStart: 0.614 },
    stops: [
      toneStop(0, "#85B7E6"),
      toneStop(0.098, "#FFFFFF"),
      toneStop(0.366, "#C73B3B"),
      toneStop(0.601, "#000000", 0.42),
      toneStop(0.614, "#FFFFFF"),
      toneStop(1, "#1677E5", 0.65),
    ],
  },
  "eighties-silver": {
    id: "eighties-silver",
    label: "80s Chrome",
    source: { base: "WHYISEVERYTHINGCHROME - BASE" },
    horizon: { skyEnd: 0.601, groundStart: 0.614 },
    stops: [
      toneStop(0, "#FFFFFF"),
      toneStop(0.198, "#C3C7D7"),
      toneStop(0.402, "#BEC9F5"),
      toneStop(0.601, "#000000", 0.39),
      toneStop(0.614, "#FFFFFF"),
      toneStop(0.861, "#D0D8ED"),
      toneStop(0.96, "#8396E5"),
    ],
  },
  gold: {
    id: "gold",
    label: "Gold Chrome",
    source: { base: "DSCT BASE [GOLD]" },
    horizon: { skyEnd: 0.601, groundStart: 0.614 },
    stops: [
      toneStop(0.045, "#E6C585"),
      toneStop(0.124, "#FFFFFF"),
      toneStop(0.249, "#EFBA52"),
      toneStop(0.366, "#C7733B"),
      toneStop(0.601, "#000000", 0.42),
      toneStop(0.614, "#FFFFFF"),
      toneStop(0.874, "#EFBA52", 0.74),
      toneStop(1, "#D47209", 0.65),
    ],
  },
  "hot-sunset": {
    id: "hot-sunset",
    label: "Hot Sunset Chrome",
    source: { base: "SUNSET" },
    horizon: { skyEnd: 0.585, groundStart: 0.598 },
    stops: [
      toneStop(0.142, "#FF8400"),
      toneStop(0.432, "#E85C5C", 0.59),
      toneStop(0.585, "#000B0E"),
      toneStop(0.598, "#FFFFFF"),
      toneStop(0.7, "#E5C35B"),
      toneStop(1, "#FF5850"),
    ],
  },
};

export function getInfiniteChromeTonePalette(
  id: ChromeTonePaletteId,
): InfiniteChromeTonePalette {
  return infiniteChromeTonePalettes[id] ?? infiniteChromeTonePalettes["desert-chrome-01"];
}

function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

function hexToRgb(color: string): [number, number, number] {
  const hex = color.replace(/^#/, "");
  const value = Number.parseInt(hex.length === 3
    ? hex.split("").map((digit) => digit + digit).join("")
    : hex, 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function rgbToHex([red, green, blue]: [number, number, number]): string {
  return `#${[red, green, blue].map((channel) => (
    Math.round(clamp(channel, 0, 255)).toString(16).padStart(2, "0")
  )).join("")}`.toUpperCase();
}

function midpointProgress(progress: number, midpoint: number): number {
  const safeMidpoint = clamp(midpoint, 0.01, 0.99);
  const exponent = Math.log(0.5) / Math.log(safeMidpoint);
  return Math.pow(clamp(progress), exponent);
}

export function sampleChromeToneGradient(
  stops: readonly ChromeToneStop[],
  position: number,
): [number, number, number] {
  if (stops.length === 0) return [0, 0, 0];
  const sorted = [...stops].sort((a, b) => a.position - b.position);
  const value = clamp(position);
  if (value <= sorted[0].position) return hexToRgb(sorted[0].color);
  if (value >= sorted[sorted.length - 1].position) return hexToRgb(sorted[sorted.length - 1].color);

  for (let index = 0; index < sorted.length - 1; index += 1) {
    const left = sorted[index];
    const right = sorted[index + 1];
    if (value > right.position) continue;
    const span = Math.max(0.000001, right.position - left.position);
    const progress = midpointProgress((value - left.position) / span, left.midpoint);
    const from = hexToRgb(left.color);
    const to = hexToRgb(right.color);
    return from.map((channel, channelIndex) => Math.round(
      channel + (to[channelIndex] - channel) * progress,
    )) as [number, number, number];
  }

  return hexToRgb(sorted[sorted.length - 1].color);
}

function gradientSegment(
  palette: InfiniteChromeTonePalette,
  start: number,
  end: number,
): ChromeGradient {
  const sampleCount = 7;
  return {
    angle: 180,
    gradientType: "linear",
    stops: Array.from({ length: sampleCount }, (_, index) => {
      const progress = index / (sampleCount - 1);
      return {
        color: rgbToHex(sampleChromeToneGradient(
          palette.stops,
          start + (end - start) * progress,
        )),
        opacity: 100,
        position: `${Math.round(progress * 100)}%`,
      };
    }),
  };
}

export function createChromeToneEnvironmentGradients(
  id: ChromeTonePaletteId,
): { groundGradient: ChromeGradient; skyGradient: ChromeGradient } {
  const palette = getInfiniteChromeTonePalette(id);
  return {
    // The Photoshop ramp describes the reflected field rather than a literal
    // top-to-bottom landscape. Its tail runs from the authored sky tint into a
    // white horizon, while the leading segment runs from the black horizon
    // through the ground colors. Reversing each side makes that field into one
    // coherent world instead of putting the white highlight under the terrain.
    skyGradient: gradientSegment(palette, 1, palette.horizon.groundStart),
    groundGradient: gradientSegment(palette, palette.horizon.skyEnd, 0),
  };
}

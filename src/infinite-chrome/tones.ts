import * as THREE from "three/webgpu";

import type {
  ChromeToneMap,
  ChromeTonePresetId,
  ChromeToneStop,
} from "./types";

export type InfiniteChromeTonePreset = ChromeToneMap & {
  id: ChromeTonePresetId;
  label: string;
  source: {
    bevel: string;
    face: string;
  };
};

const toneStop = (
  position: number,
  color: string,
  midpoint = 0.5,
): ChromeToneStop => ({ color, midpoint, position });

const physicalStops = [
  toneStop(0, "#000000"),
  toneStop(1, "#FFFFFF"),
] as const;

export const infiniteChromeTonePresets: Readonly<
  Record<ChromeTonePresetId, InfiniteChromeTonePreset>
> = {
  physical: {
    id: "physical",
    label: "Physical Reflection",
    source: { face: "Unmapped reflection", bevel: "Unmapped reflection" },
    face: physicalStops,
    bevel: physicalStops,
  },
  "desert-chrome-01": {
    id: "desert-chrome-01",
    label: "Desert Chrome 01",
    source: { face: "DSCT BASE [DEFAULT]", bevel: "DSCT BEVEL DEFAULT" },
    face: [
      toneStop(0, "#7FBCF5"),
      toneStop(0.124, "#FFFFFF"),
      toneStop(0.3, "#EFBA52"),
      toneStop(0.422, "#C7733B"),
      toneStop(0.601, "#000000", 0.42),
      toneStop(0.614, "#FFFFFF"),
      toneStop(1, "#1359A7", 0.65),
    ],
    bevel: [
      toneStop(0.15, "#90C9F4"),
      toneStop(0.343, "#C18245", 0.46),
      toneStop(0.454, "#00181F"),
      toneStop(0.456, "#FFFFFF"),
      toneStop(0.557, "#96B6CF"),
      toneStop(0.667, "#00283F", 0.61),
      toneStop(0.805, "#ABCFFF"),
      toneStop(0.807, "#ABCFFF"),
      toneStop(0.996, "#FFFFFF"),
    ],
  },
  "desert-chrome-02": {
    id: "desert-chrome-02",
    label: "Desert Chrome 02",
    source: { face: "DESCHROME01", bevel: "DESCHROMEBV01" },
    face: [
      toneStop(0, "#FFFFFF"),
      toneStop(0.208, "#EEC391"),
      toneStop(0.386, "#C56949"),
      toneStop(0.601, "#000000", 0.42),
      toneStop(0.614, "#FFFFFF"),
      toneStop(1, "#557DEF", 0.65),
    ],
    bevel: [
      toneStop(0, "#90BBF4"),
      toneStop(0.338, "#D98648", 0.46),
      toneStop(0.443, "#000000"),
      toneStop(0.45, "#FFFFFF"),
      toneStop(0.542, "#81A4E3"),
      toneStop(0.695, "#322112", 0.61),
      toneStop(0.864, "#ABCFFF"),
      toneStop(0.996, "#FFFFFF"),
    ],
  },
  "blue-sea": {
    id: "blue-sea",
    label: "Blue Sea Chrome",
    source: { face: "DSCT BASE 07", bevel: "DSCT BEVEL 08" },
    face: [
      toneStop(0.045, "#85B7E6"),
      toneStop(0.124, "#FFFFFF"),
      toneStop(0.366, "#3B76C7"),
      toneStop(0.601, "#000000", 0.42),
      toneStop(0.614, "#FFFFFF"),
      toneStop(1, "#1347A7", 0.65),
    ],
    bevel: [
      toneStop(0, "#94D8EF"),
      toneStop(0.106, "#00363E"),
      toneStop(0.295, "#FFFFFF", 0.69),
      toneStop(0.381, "#129BCA", 0.46),
      toneStop(0.454, "#052028"),
      toneStop(0.456, "#FFFFFF"),
      toneStop(0.593, "#8ADDFF"),
      toneStop(1, "#FFFFFF"),
    ],
  },
  "pink-cloud": {
    id: "pink-cloud",
    label: "Pink Cloud Chrome",
    source: { face: "PINK CLOUD BASE", bevel: "DSCT BEVEL 014" },
    face: [
      toneStop(0, "#CDE5E4"),
      toneStop(0.295, "#D97A7A", 0.69),
      toneStop(0.624, "#070C21"),
      toneStop(0.636, "#FFFFFF"),
      toneStop(0.782, "#D19E85"),
      toneStop(1, "#FFFFFF"),
    ],
    bevel: [
      toneStop(0, "#94D8EF"),
      toneStop(0.198, "#000000"),
      toneStop(0.295, "#FFFFFF", 0.69),
      toneStop(0.371, "#857ABF", 0.46),
      toneStop(0.454, "#052028"),
      toneStop(0.456, "#FFFFFF"),
      toneStop(0.606, "#BC7171"),
      toneStop(0.761, "#B3A0FA"),
      toneStop(1, "#FFFFFF"),
    ],
  },
  "blue-red": {
    id: "blue-red",
    label: "Blue / Red Chrome",
    source: { face: "DSCT BASE 04", bevel: "DSCT BEVEL 011" },
    face: [
      toneStop(0, "#85B7E6"),
      toneStop(0.098, "#FFFFFF"),
      toneStop(0.366, "#C73B3B"),
      toneStop(0.601, "#000000", 0.42),
      toneStop(0.614, "#FFFFFF"),
      toneStop(1, "#1677E5", 0.65),
    ],
    bevel: [
      toneStop(0.335, "#EA1B1B", 0.46),
      toneStop(0.454, "#00181F"),
      toneStop(0.456, "#FFFFFF"),
      toneStop(0.557, "#499AD3"),
      toneStop(0.654, "#00283F", 0.61),
      toneStop(0.812, "#ABCFFF"),
      toneStop(1, "#FFFFFF"),
    ],
  },
  "eighties-silver": {
    id: "eighties-silver",
    label: "80s Chrome",
    source: { face: "WHYISEVERYTHINGCHROME - BASE", bevel: "Chrome_Bevel_22" },
    face: [
      toneStop(0, "#FFFFFF"),
      toneStop(0.198, "#C3C7D7"),
      toneStop(0.402, "#BEC9F5"),
      toneStop(0.601, "#000000", 0.39),
      toneStop(0.614, "#FFFFFF"),
      toneStop(0.861, "#D0D8ED"),
      toneStop(0.96, "#8396E5"),
    ],
    bevel: [
      toneStop(0.106, "#668ECB", 0.46),
      toneStop(0.287, "#FFFFFF"),
      toneStop(0.435, "#00181F"),
      toneStop(0.557, "#5E85B0"),
      toneStop(0.667, "#00283F", 0.61),
      toneStop(0.838, "#ABCFFF"),
      toneStop(1, "#FFFFFF"),
    ],
  },
  gold: {
    id: "gold",
    label: "Gold Chrome",
    source: { face: "DSCT BASE [GOLD]", bevel: "DSCT BEVEL 015 [GOLD]" },
    face: [
      toneStop(0.045, "#E6C585"),
      toneStop(0.124, "#FFFFFF"),
      toneStop(0.249, "#EFBA52"),
      toneStop(0.366, "#C7733B"),
      toneStop(0.601, "#000000", 0.42),
      toneStop(0.614, "#FFFFFF"),
      toneStop(0.874, "#EFBA52", 0.74),
      toneStop(1, "#D47209", 0.65),
    ],
    bevel: [
      toneStop(0.369, "#EA951B", 0.46),
      toneStop(0.454, "#00181F"),
      toneStop(0.456, "#FFFFFF"),
      toneStop(0.555, "#E89338"),
      toneStop(0.682, "#2E1300", 0.61),
      toneStop(0.812, "#FFD164"),
      toneStop(1, "#FFFFFF"),
    ],
  },
  "hot-sunset": {
    id: "hot-sunset",
    label: "Hot Sunset Chrome",
    source: { face: "SUNSET", bevel: "DSCT BEVEL 013" },
    face: [
      toneStop(0.142, "#FF8400"),
      toneStop(0.432, "#E85C5C", 0.59),
      toneStop(0.585, "#000B0E"),
      toneStop(0.598, "#FFFFFF"),
      toneStop(0.7, "#E5C35B"),
      toneStop(1, "#FF5850"),
    ],
    bevel: [
      toneStop(0, "#94D8EF"),
      toneStop(0.198, "#000000"),
      toneStop(0.295, "#FFFFFF", 0.69),
      toneStop(0.381, "#E06D6D", 0.46),
      toneStop(0.454, "#052028"),
      toneStop(0.456, "#FFFFFF"),
      toneStop(0.565, "#E25959"),
      toneStop(0.761, "#EAA73E"),
      toneStop(1, "#FFFFFF"),
    ],
  },
};

export function getInfiniteChromeTonePreset(
  id: ChromeTonePresetId,
): InfiniteChromeTonePreset {
  return infiniteChromeTonePresets[id] ?? infiniteChromeTonePresets.physical;
}

function hexToRgb(color: string): [number, number, number] {
  const hex = color.replace(/^#/, "");
  const value = Number.parseInt(hex.length === 3
    ? hex.split("").map((digit) => digit + digit).join("")
    : hex, 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function midpointProgress(progress: number, midpoint: number): number {
  const safeMidpoint = THREE.MathUtils.clamp(midpoint, 0.01, 0.99);
  const exponent = Math.log(0.5) / Math.log(safeMidpoint);
  return Math.pow(THREE.MathUtils.clamp(progress, 0, 1), exponent);
}

export function sampleChromeToneGradient(
  stops: readonly ChromeToneStop[],
  position: number,
): [number, number, number] {
  if (stops.length === 0) return [0, 0, 0];
  const sorted = [...stops].sort((a, b) => a.position - b.position);
  const value = THREE.MathUtils.clamp(position, 0, 1);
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
      THREE.MathUtils.lerp(channel, to[channelIndex], progress),
    )) as [number, number, number];
  }

  return hexToRgb(sorted[sorted.length - 1].color);
}

const toneTextureWidth = 512;

export function updateChromeToneTexture(
  texture: THREE.DataTexture,
  stops: readonly ChromeToneStop[],
): void {
  const data = texture.image.data as Uint8Array;
  for (let index = 0; index < toneTextureWidth; index += 1) {
    const [red, green, blue] = sampleChromeToneGradient(stops, index / (toneTextureWidth - 1));
    const offset = index * 4;
    data[offset] = red;
    data[offset + 1] = green;
    data[offset + 2] = blue;
    data[offset + 3] = 255;
  }
  texture.needsUpdate = true;
}

export function createChromeToneTexture(stops: readonly ChromeToneStop[]): THREE.DataTexture {
  const texture = new THREE.DataTexture(
    new Uint8Array(toneTextureWidth * 4),
    toneTextureWidth,
    1,
    THREE.RGBAFormat,
  );
  texture.name = "InfiniteChromeToneMap";
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  updateChromeToneTexture(texture, stops);
  return texture;
}

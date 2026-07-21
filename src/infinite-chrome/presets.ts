import { createChromeToneEnvironmentGradients, infiniteChromeTonePalettes } from "./tones";
import type { ChromeGradient, ChromeTonePaletteId, InfiniteChromePreset } from "./types";

export type InfiniteChromeEnvironmentSettings = Pick<
  InfiniteChromePreset["scene"],
  | "ambientIntensity"
  | "groundGradient"
  | "horizon"
  | "horizonSharpness"
  | "mountainCharacter"
  | "mountainScale"
  | "mountainShape"
  | "paletteMode"
  | "skyGradient"
>;

type InfiniteChromeEnvironmentPreset = {
  label: string;
  settings: InfiniteChromeEnvironmentSettings;
};

const chromeToneEnvironmentPresets = Object.fromEntries(
  (Object.keys(infiniteChromeTonePalettes) as ChromeTonePaletteId[]).map((id) => {
    const palette = infiniteChromeTonePalettes[id];
    const gradients = createChromeToneEnvironmentGradients(id);
    return [id, {
      label: palette.label,
      settings: {
        ambientIntensity: 0.3,
        ...gradients,
        horizon: 0.34,
        horizonSharpness: 0.72,
        mountainCharacter: 0.86,
        mountainScale: 1.8,
        mountainShape: "serrated" as const,
        paletteMode: "split" as const,
      },
    }];
  }),
) as Record<ChromeTonePaletteId, InfiniteChromeEnvironmentPreset>;

export const infiniteChromeEnvironmentPresets: Readonly<
  Record<ChromeTonePaletteId, InfiniteChromeEnvironmentPreset>
> = chromeToneEnvironmentPresets;

function cloneGradient(value: ChromeGradient): ChromeGradient {
  return { ...value, stops: value.stops.map((stop) => ({ ...stop })) };
}

export function getInfiniteChromeEnvironmentPreset(
  id: string,
): InfiniteChromeEnvironmentSettings | undefined {
  if (!Object.hasOwn(infiniteChromeEnvironmentPresets, id)) return undefined;
  const preset = infiniteChromeEnvironmentPresets[id as ChromeTonePaletteId];
  return {
    ...preset.settings,
    groundGradient: cloneGradient(preset.settings.groundGradient),
    skyGradient: cloneGradient(preset.settings.skyGradient),
  };
}

export const infiniteChromeDefaultPreset: InfiniteChromePreset = {
  type: {
    content: "DESERT CHROME",
    family: "monumental",
    lineHeight: 1,
    lineMode: "stacked",
    tracking: 0,
  },
  scene: {
    ...infiniteChromeEnvironmentPresets["desert-chrome-01"].settings,
    background: "#08050F",
    backdropMode: "environment",
    groundGradient: cloneGradient(infiniteChromeEnvironmentPresets["desert-chrome-01"].settings.groundGradient),
    preset: "desert-chrome-01",
    skyGradient: cloneGradient(infiniteChromeEnvironmentPresets["desert-chrome-01"].settings.skyGradient),
  },
  geometry: {
    bevel: 0.105,
    bevelSegments: 1,
    depth: 0.42,
    mode: "extruded",
    perspective: 0.2,
    vanishingPoint: [0, 0],
  },
  material: {
    clearcoat: 0.9,
    extrusionColor: "#151436",
    extrusionMode: "chrome",
    faceMode: "mixed",
    roughness: 0.12,
    spectralTint: 0.42,
    surfaceAmount: 0.14,
    surfaceMode: "hand-polished",
    surfaceScale: 1,
  },
  optics: {
    blackMist: 0.25,
    bloom: 0.1,
    flare: true,
    flareIntensity: 0.16,
    grain: 0.2,
    halation: 0.1,
    vignette: 0.26,
  },
};

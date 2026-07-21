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

export const defaultSkyGradient: ChromeGradient = {
  angle: 180,
  gradientType: "linear",
  stops: [
    { color: "#20384E", opacity: 100, position: "0%" },
    { color: "#4D7896", opacity: 100, position: "42%" },
    { color: "#B9D0D9", opacity: 100, position: "74%" },
    { color: "#F1E3C1", opacity: 100, position: "100%" },
  ],
};

export const defaultGroundGradient: ChromeGradient = {
  angle: 180,
  gradientType: "linear",
  stops: [
    { color: "#2D1B0E", opacity: 100, position: "0%" },
    { color: "#895528", opacity: 100, position: "46%" },
    { color: "#CF8C35", opacity: 100, position: "74%" },
    { color: "#F0C36B", opacity: 100, position: "100%" },
  ],
};

const gradient = (...colors: string[]): ChromeGradient => ({
  angle: 180,
  gradientType: "linear",
  stops: colors.map((color, index) => ({
    color,
    opacity: 100,
    position: `${Math.round((index / Math.max(1, colors.length - 1)) * 100)}%`,
  })),
});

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
  Record<string, InfiniteChromeEnvironmentPreset>
> = {
  "high-noon": {
    label: "High Noon",
    settings: {
      ambientIntensity: 0.34,
      groundGradient: defaultGroundGradient,
      horizon: 0.34,
      horizonSharpness: 0.72,
      mountainCharacter: 0.86,
      mountainScale: 1.8,
      mountainShape: "serrated",
      paletteMode: "split",
      skyGradient: defaultSkyGradient,
    },
  },
  "golden-hour": {
    label: "Golden Hour",
    settings: {
      ambientIntensity: 0.28,
      groundGradient: gradient("#210706", "#762017", "#C94C21", "#F5A451"),
      horizon: 0.31,
      horizonSharpness: 0.58,
      mountainCharacter: 0.68,
      mountainScale: 0.82,
      mountainShape: "mesa",
      paletteMode: "split",
      skyGradient: gradient("#241018", "#823028", "#DF7540", "#FFD09A"),
    },
  },
  "blue-shift": {
    label: "Blue Shift",
    settings: {
      ambientIntensity: 0.24,
      groundGradient: gradient("#070812", "#18213A", "#3A5575", "#A6BACC"),
      horizon: 0.42,
      horizonSharpness: 0.82,
      mountainCharacter: 0.42,
      mountainScale: 1.34,
      mountainShape: "serrated",
      paletteMode: "continuous",
      skyGradient: gradient("#050918", "#111D42", "#45689A", "#C0D3E8"),
    },
  },
  "storm-front": {
    label: "Storm Front",
    settings: {
      ambientIntensity: 0.2,
      groundGradient: gradient("#0A0A0B", "#34363A", "#676A6D", "#B1A58A"),
      horizon: 0.39,
      horizonSharpness: 0.36,
      mountainCharacter: 0.88,
      mountainScale: 1.18,
      mountainShape: "swirl",
      paletteMode: "split",
      skyGradient: gradient("#080A0D", "#242B32", "#59616A", "#C3C1B3"),
    },
  },
  "dusk-fade": {
    label: "Dusk Fade",
    settings: {
      ambientIntensity: 0.28,
      groundGradient: gradient("#180A25", "#501746", "#A63D5A", "#F19A67"),
      horizon: 0.38,
      horizonSharpness: 0.48,
      mountainCharacter: 0.55,
      mountainScale: 0.94,
      mountainShape: "soft",
      paletteMode: "split",
      skyGradient: gradient("#100D31", "#3A245F", "#A64B8A", "#F2AA82"),
    },
  },
  ...chromeToneEnvironmentPresets,
};

function cloneGradient(value: ChromeGradient): ChromeGradient {
  return { ...value, stops: value.stops.map((stop) => ({ ...stop })) };
}

export function getInfiniteChromeEnvironmentPreset(
  id: string,
): InfiniteChromeEnvironmentSettings | undefined {
  const preset = infiniteChromeEnvironmentPresets[id];
  if (!preset) return undefined;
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
    ambientIntensity: 0.34,
    background: "#08050F",
    backdropMode: "environment",
    groundGradient: defaultGroundGradient,
    horizon: 0.34,
    horizonSharpness: 0.72,
    mountainCharacter: 0.86,
    mountainScale: 1.8,
    mountainShape: "serrated",
    paletteMode: "split",
    preset: "high-noon",
    skyGradient: defaultSkyGradient,
  },
  geometry: {
    bevel: 0.105,
    bevelSegments: 5,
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
  },
  optics: {
    blackMist: 0.18,
    bloom: 0.34,
    flare: true,
    flareIntensity: 0.16,
    grain: 0.12,
    halation: 0.14,
    vignette: 0.26,
  },
};

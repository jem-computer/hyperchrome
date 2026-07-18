export type ChromeGradientStop = {
  color: string;
  opacity: number;
  position: string;
};

export type ChromeGradient = {
  angle: number;
  gradientType: string;
  stops: ChromeGradientStop[];
};

export type ChromeTonePresetId =
  | "physical"
  | "desert-chrome-01"
  | "desert-chrome-02"
  | "blue-sea"
  | "pink-cloud"
  | "blue-red"
  | "eighties-silver"
  | "gold"
  | "hot-sunset";

export type ChromeToneStop = {
  color: string;
  midpoint: number;
  position: number;
};

export type ChromeToneMap = {
  bevel: readonly ChromeToneStop[];
  face: readonly ChromeToneStop[];
};

export type InfiniteChromePreset = {
  type: {
    content: string;
    family: "wide" | "condensed" | "monumental";
    lineHeight?: number;
    lineMode: "single" | "stacked";
    tracking?: number;
  };
  scene: {
    ambientIntensity: number;
    background: string;
    backdropMode: "environment" | "solid" | "starscape";
    groundGradient: ChromeGradient;
    horizon: number;
    horizonSharpness: number;
    mountainCharacter: number;
    mountainScale: number;
    mountainShape: "mesa" | "serrated" | "soft" | "swirl";
    paletteMode: "continuous" | "split";
    preset: string;
    skyGradient: ChromeGradient;
  };
  geometry: {
    bevel: number;
    bevelSegments: number;
    depth: number;
    mode: "extruded" | "face";
    perspective: number;
    vanishingPoint: [number, number];
  };
  material: {
    clearcoat: number;
    extrusionColor: string;
    extrusionMode: "anodized" | "brushed" | "chrome";
    faceMode: "clearcoat" | "mirror" | "mixed";
    roughness: number;
    spectralTint: number;
    toneMap?: ChromeToneMap;
    tonePreset: ChromeTonePresetId;
    toneStrength: number;
  };
  optics: {
    blackMist: number;
    bloom: number;
    flare: boolean;
    flareIntensity: number;
    grain: number;
    halation: number;
    vignette: number;
  };
};

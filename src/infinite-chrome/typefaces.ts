import { FontLoader, type Font } from "three/addons/loaders/FontLoader.js";

import gentilisBold from "../../public/fonts/gentilis_bold.typeface.json" with { type: "json" };
import helvetikerBold from "../../public/fonts/helvetiker_bold.typeface.json" with { type: "json" };
import optimerBold from "../../public/fonts/optimer_bold.typeface.json" with { type: "json" };
import alfaSlabOne from "./fonts/alfa_slab_one_regular.typeface.json" with { type: "json" };
import archivoBlack from "./fonts/archivo_black_regular.typeface.json" with { type: "json" };
import audiowide from "./fonts/audiowide_regular.typeface.json" with { type: "json" };
import bungee from "./fonts/bungee_regular.typeface.json" with { type: "json" };
import titanOne from "./fonts/titan_one_regular.typeface.json" with { type: "json" };
import ultra from "./fonts/ultra_regular.typeface.json" with { type: "json" };

export type InfiniteChromeTypefaceId =
  | "alfa-slab"
  | "archivo-black"
  | "audiowide"
  | "bungee"
  | "condensed"
  | "monumental"
  | "titan-one"
  | "ultra"
  | "wide";

export type InfiniteChromeTypeface = {
  id: InfiniteChromeTypefaceId;
  label: string;
};

export const infiniteChromeTypefaces: readonly InfiniteChromeTypeface[] = [
  { id: "monumental", label: "Monumental Serif" },
  { id: "alfa-slab", label: "Alfa Slab One" },
  { id: "ultra", label: "Ultra" },
  { id: "archivo-black", label: "Archivo Black" },
  { id: "titan-one", label: "Titan One" },
  { id: "bungee", label: "Bungee" },
  { id: "audiowide", label: "Audiowide" },
  { id: "wide", label: "Wide Display" },
  { id: "condensed", label: "Condensed Sans" },
] as const;

const typefaceData: Record<InfiniteChromeTypefaceId, unknown> = {
  "alfa-slab": alfaSlabOne,
  "archivo-black": archivoBlack,
  audiowide,
  bungee,
  condensed: helvetikerBold,
  monumental: gentilisBold,
  "titan-one": titanOne,
  ultra,
  wide: optimerBold,
};

let cachedTypefaceMap: Record<InfiniteChromeTypefaceId, Font> | undefined;

export function createInfiniteChromeTypefaceMap(): Record<InfiniteChromeTypefaceId, Font> {
  if (cachedTypefaceMap) return cachedTypefaceMap;

  const loader = new FontLoader();
  cachedTypefaceMap = Object.fromEntries(
    infiniteChromeTypefaces.map(({ id }) => [
      id,
      loader.parse(typefaceData[id] as Parameters<FontLoader["parse"]>[0]),
    ]),
  ) as Record<InfiniteChromeTypefaceId, Font>;
  return cachedTypefaceMap;
}

export function isInfiniteChromeTypefaceId(value: string): value is InfiniteChromeTypefaceId {
  return infiniteChromeTypefaces.some(({ id }) => id === value);
}

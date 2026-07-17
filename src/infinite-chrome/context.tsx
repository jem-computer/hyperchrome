import * as React from "react";
import * as THREE from "three/webgpu";

import {
  createDesertEnvironmentTexture,
  createStarscapeTexture,
  updateDesertEnvironmentTexture,
} from "./environment";
import type { InfiniteChromePreset } from "./types";

export type InfiniteChromeEnvironmentResources = {
  backdropTexture: THREE.Texture | null;
  reflectionTexture: THREE.Texture;
};

export type UseInfiniteChromeEnvironmentOptions = {
  /** Optional visible camera plate. This never changes material reflections. */
  backdropTexture?: THREE.Texture | null;
  preset: InfiniteChromePreset;
  /** Optional equirectangular reflection world. A procedural desert world is generated when omitted. */
  reflectionTexture?: THREE.Texture;
};

function environmentKey(preset: InfiniteChromePreset): string {
  return JSON.stringify({
    background: preset.scene.background,
    groundGradient: preset.scene.groundGradient,
    horizon: preset.scene.horizon,
    horizonSharpness: preset.scene.horizonSharpness,
    mountainCharacter: preset.scene.mountainCharacter,
    mountainScale: preset.scene.mountainScale,
    mountainShape: preset.scene.mountainShape,
    paletteMode: preset.scene.paletteMode,
    preset: preset.scene.preset,
    skyGradient: preset.scene.skyGradient,
  });
}

/**
 * Builds the reflection world independently from the visible camera plate.
 * Call this from a client component; generated environments use an HTML canvas.
 */
export function useInfiniteChromeEnvironment({
  backdropTexture: injectedBackdropTexture,
  preset,
  reflectionTexture: injectedReflectionTexture,
}: UseInfiniteChromeEnvironmentOptions): InfiniteChromeEnvironmentResources {
  const key = environmentKey(preset);
  const generatedReflectionTexture = React.useMemo(
    () => injectedReflectionTexture ? null : createDesertEnvironmentTexture(preset, true),
    [injectedReflectionTexture],
  );
  const reflectionTexture = injectedReflectionTexture ?? generatedReflectionTexture;
  const generatedStarscapeTexture = React.useMemo(
    () => !injectedBackdropTexture && preset.scene.backdropMode === "starscape"
      ? createStarscapeTexture()
      : null,
    [injectedBackdropTexture, preset.scene.backdropMode],
  );
  const backdropTexture = injectedBackdropTexture
    ?? (preset.scene.backdropMode === "environment" ? reflectionTexture : generatedStarscapeTexture);

  React.useLayoutEffect(() => {
    if (generatedReflectionTexture) {
      updateDesertEnvironmentTexture(generatedReflectionTexture, preset, true);
    }
  }, [generatedReflectionTexture, key]);

  React.useEffect(
    () => () => {
      generatedReflectionTexture?.dispose();
      generatedStarscapeTexture?.dispose();
    },
    [generatedReflectionTexture, generatedStarscapeTexture],
  );

  if (!reflectionTexture) {
    throw new Error("Infinite Chrome could not resolve a reflection environment.");
  }

  return React.useMemo(
    () => ({ backdropTexture, reflectionTexture }),
    [backdropTexture, reflectionTexture],
  );
}

export type InfiniteChromeContextValue = InfiniteChromeEnvironmentResources & {
  backdropRef: React.RefObject<THREE.Mesh | null>;
  preset: InfiniteChromePreset;
};

const InfiniteChromeContext = React.createContext<InfiniteChromeContextValue | null>(null);

export type InfiniteChromeProviderProps = UseInfiniteChromeEnvironmentOptions & {
  children: React.ReactNode;
};

/** Shares one reflection world and camera plate across any number of Infinite Chrome scene primitives. */
export function InfiniteChromeProvider({
  backdropTexture,
  children,
  preset,
  reflectionTexture,
}: InfiniteChromeProviderProps): React.JSX.Element {
  const resources = useInfiniteChromeEnvironment({ backdropTexture, preset, reflectionTexture });
  const backdropRef = React.useRef<THREE.Mesh>(null);
  const value = React.useMemo<InfiniteChromeContextValue>(
    () => ({ ...resources, backdropRef, preset }),
    [preset, resources],
  );

  return <InfiniteChromeContext.Provider value={value}>{children}</InfiniteChromeContext.Provider>;
}

export function useInfiniteChrome(): InfiniteChromeContextValue {
  const value = React.useContext(InfiniteChromeContext);
  if (!value) {
    throw new Error("Infinite Chrome scene primitives must be wrapped in <InfiniteChromeProvider>.");
  }
  return value;
}

export function useOptionalInfiniteChrome(): InfiniteChromeContextValue | null {
  return React.useContext(InfiniteChromeContext);
}

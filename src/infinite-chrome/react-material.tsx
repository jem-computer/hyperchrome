import * as React from "react";
import * as THREE from "three/webgpu";

import { useOptionalInfiniteChrome } from "./context";
import { createChromeMaterials, type ChromeMaterialBundle } from "./material";
import type { InfiniteChromePreset } from "./types";

export type UseInfiniteChromeMaterialsOptions = {
  preset?: InfiniteChromePreset;
  reflectionTexture?: THREE.Texture;
};

/** Returns stable face/extrusion materials that update in place as continuous preset values change. */
export function useInfiniteChromeMaterials({
  preset: injectedPreset,
  reflectionTexture: injectedReflectionTexture,
}: UseInfiniteChromeMaterialsOptions = {}): ChromeMaterialBundle {
  const context = useOptionalInfiniteChrome();
  const preset = injectedPreset ?? context?.preset;
  const reflectionTexture = injectedReflectionTexture ?? context?.reflectionTexture;

  if (!preset || !reflectionTexture) {
    throw new Error(
      "useInfiniteChromeMaterials needs an <InfiniteChromeProvider> or explicit preset and reflectionTexture.",
    );
  }

  const bundle = React.useMemo(
    () => createChromeMaterials(preset, reflectionTexture),
    [preset.material.extrusionMode, preset.material.faceMode, reflectionTexture],
  );

  React.useEffect(() => {
    bundle.update(preset);
  }, [bundle, preset.material]);

  React.useEffect(() => () => bundle.dispose(), [bundle]);
  return bundle;
}

export type InfiniteChromeMaterialProps = UseInfiniteChromeMaterialsOptions & {
  /** R3F attachment path. Defaults to the host mesh's material. */
  attach?: string;
  /** Choose the reflective front treatment or the authored extrusion treatment. */
  role?: "extrusion" | "face";
};

/** Attach Desert Chrome directly to any mesh inside an R3F Canvas. */
export function InfiniteChromeMaterial({
  attach = "material",
  role = "face",
  ...options
}: InfiniteChromeMaterialProps): React.JSX.Element {
  const bundle = useInfiniteChromeMaterials(options);
  const material = role === "face" ? bundle.materials[0] : bundle.materials[1];
  return <primitive attach={attach} object={material} />;
}

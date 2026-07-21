import * as React from "react";

import {
  createToolcraftPngExportCanvas,
  getToolcraftImageExportSize,
  shouldIncludeToolcraftPreviewBackground,
  type ToolcraftState,
} from "@/toolcraft/runtime";
import type { ToolcraftPanelActionHandler } from "@/toolcraft/runtime/react";
import { useToolcraft } from "@/toolcraft/runtime/react";
import {
  createDesertEnvironmentTexture,
  createStarscapeTexture,
  getInfiniteChromeCaptureController,
  InfiniteChromeCanvas,
  getInfiniteChromeEnvironmentPreset,
  infiniteChromeDefaultPreset,
  infiniteChromeEnvironmentPresets,
  isInfiniteChromeTypefaceId,
  updateDesertEnvironmentTexture,
  type ChromeGradient,
  type InfiniteChromePreset,
} from "@/infinite-chrome";

import { InfiniteChromePreviewBleed } from "./infinite-chrome-preview-bleed";

function stringValue(state: ToolcraftState, target: string, fallback: string): string {
  return typeof state.values[target] === "string" ? String(state.values[target]) : fallback;
}

function numberValue(state: ToolcraftState, target: string, fallback: number): number {
  const value = state.values[target];
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function booleanValue(state: ToolcraftState, target: string, fallback: boolean): boolean {
  return typeof state.values[target] === "boolean" ? Boolean(state.values[target]) : fallback;
}

function gradientValue(state: ToolcraftState, target: string, fallback: ChromeGradient): ChromeGradient {
  const value = state.values[target];
  if (!value || typeof value !== "object" || !("stops" in value) || !Array.isArray(value.stops)) return fallback;
  return value as ChromeGradient;
}

function vectorValue(state: ToolcraftState, target: string, fallback: [number, number]): [number, number] {
  const value = state.values[target];
  const components = Array.isArray(value)
    ? value
    : value && typeof value === "object" && "x" in value && "y" in value
      ? [value.x, value.y]
      : null;
  if (!components || components.length < 2) return fallback;
  const x = Number(components[0]);
  const y = Number(components[1]);
  return Number.isFinite(x) && Number.isFinite(y) ? [x, y] : fallback;
}

export function resolveInfiniteChromeEnvironmentId(value: string): string {
  return Object.hasOwn(infiniteChromeEnvironmentPresets, value)
    ? value
    : infiniteChromeDefaultPreset.scene.preset;
}

export function resolveInfiniteChromeSurfaceMode(
  value: string,
): NonNullable<InfiniteChromePreset["material"]["surfaceMode"]> {
  return value === "polished" || value === "hand-polished" || value === "brushed" || value === "weathered"
    ? value
    : infiniteChromeDefaultPreset.material.surfaceMode ?? "hand-polished";
}

export function createInfiniteChromePreset(state: ToolcraftState): InfiniteChromePreset {
  const fallback = infiniteChromeDefaultPreset;
  const requestedEnvironmentId = stringValue(state, "scene.preset", fallback.scene.preset);
  const environmentId = resolveInfiniteChromeEnvironmentId(
    requestedEnvironmentId,
  );
  const recoveredEnvironment = requestedEnvironmentId === environmentId
    ? null
    : getInfiniteChromeEnvironmentPreset(environmentId);
  const requestedTypeface = stringValue(state, "type.family", fallback.type.family);
  return {
    type: {
      content: stringValue(state, "type.content", fallback.type.content),
      family: isInfiniteChromeTypefaceId(requestedTypeface)
        ? requestedTypeface
        : fallback.type.family,
      lineHeight: numberValue(state, "type.lineHeight", fallback.type.lineHeight ?? 1),
      lineMode: stringValue(state, "type.lineMode", fallback.type.lineMode) as InfiniteChromePreset["type"]["lineMode"],
      tracking: numberValue(state, "type.tracking", fallback.type.tracking ?? 0),
    },
    scene: {
      ambientIntensity: recoveredEnvironment?.ambientIntensity
        ?? numberValue(state, "scene.ambientIntensity", fallback.scene.ambientIntensity),
      background: stringValue(state, "scene.background", fallback.scene.background),
      backdropMode: stringValue(state, "appearance.plateMode", fallback.scene.backdropMode) as InfiniteChromePreset["scene"]["backdropMode"],
      groundGradient: recoveredEnvironment?.groundGradient
        ?? gradientValue(state, "scene.groundGradient", fallback.scene.groundGradient),
      horizon: recoveredEnvironment?.horizon
        ?? numberValue(state, "scene.horizon", fallback.scene.horizon),
      horizonSharpness: recoveredEnvironment?.horizonSharpness
        ?? numberValue(state, "scene.horizonSharpness", fallback.scene.horizonSharpness),
      mountainCharacter: recoveredEnvironment?.mountainCharacter
        ?? numberValue(state, "scene.mountainCharacter", fallback.scene.mountainCharacter),
      mountainScale: recoveredEnvironment?.mountainScale
        ?? numberValue(state, "scene.mountainScale", fallback.scene.mountainScale),
      mountainShape: recoveredEnvironment?.mountainShape
        ?? stringValue(state, "scene.mountainShape", fallback.scene.mountainShape) as InfiniteChromePreset["scene"]["mountainShape"],
      paletteMode: recoveredEnvironment?.paletteMode
        ?? stringValue(state, "scene.paletteMode", fallback.scene.paletteMode) as InfiniteChromePreset["scene"]["paletteMode"],
      preset: environmentId,
      skyGradient: recoveredEnvironment?.skyGradient
        ?? gradientValue(state, "scene.skyGradient", fallback.scene.skyGradient),
    },
    geometry: {
      bevel: numberValue(state, "geometry.bevel", fallback.geometry.bevel),
      bevelSegments: numberValue(state, "geometry.bevelSegments", fallback.geometry.bevelSegments),
      depth: numberValue(state, "geometry.depth", fallback.geometry.depth),
      mode: stringValue(state, "geometry.mode", fallback.geometry.mode) as InfiniteChromePreset["geometry"]["mode"],
      perspective: numberValue(state, "geometry.perspective", fallback.geometry.perspective),
      vanishingPoint: vectorValue(state, "geometry.vanishingPoint", fallback.geometry.vanishingPoint),
    },
    material: {
      clearcoat: numberValue(state, "material.clearcoat", fallback.material.clearcoat),
      extrusionColor: stringValue(state, "material.extrusionColor", fallback.material.extrusionColor),
      extrusionMode: stringValue(state, "material.extrusionMode", fallback.material.extrusionMode) as InfiniteChromePreset["material"]["extrusionMode"],
      faceMode: stringValue(state, "material.faceMode", fallback.material.faceMode) as InfiniteChromePreset["material"]["faceMode"],
      roughness: numberValue(state, "material.roughness", fallback.material.roughness),
      spectralTint: numberValue(state, "material.spectralTint", fallback.material.spectralTint),
      surfaceAmount: numberValue(state, "material.surfaceAmount", fallback.material.surfaceAmount ?? 0.14),
      surfaceMode: resolveInfiniteChromeSurfaceMode(
        stringValue(state, "material.surfaceMode", fallback.material.surfaceMode ?? "hand-polished"),
      ),
      surfaceScale: numberValue(state, "material.surfaceScale", fallback.material.surfaceScale ?? 1),
    },
    optics: {
      blackMist: numberValue(state, "optics.blackMist", fallback.optics.blackMist),
      bloom: numberValue(state, "optics.bloom", fallback.optics.bloom),
      flare: booleanValue(state, "optics.flare", fallback.optics.flare),
      flareIntensity: numberValue(state, "optics.flareIntensity", fallback.optics.flareIntensity),
      grain: numberValue(state, "optics.grain", fallback.optics.grain),
      halation: numberValue(state, "optics.halation", fallback.optics.halation),
      vignette: numberValue(state, "optics.vignette", fallback.optics.vignette),
    },
  };
}

function downloadCanvas(canvas: HTMLCanvasElement, format: string): Promise<void> {
  const mimeType = format === "jpg" ? "image/jpeg" : "image/png";
  const extension = format === "jpg" ? "jpg" : "png";
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("The browser could not encode the Infinite Chrome image."));
          return;
        }
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `infinite-chrome.${extension}`;
        link.click();
        URL.revokeObjectURL(url);
        resolve();
      },
      mimeType,
      format === "jpg" ? 0.96 : undefined,
    );
  });
}

export const handleInfiniteChromePanelAction: ToolcraftPanelActionHandler = async ({
  action,
  reportProgress,
  state,
}) => {
  if (action.value === "copy-preset") {
    reportProgress(0.35);
    await navigator.clipboard.writeText(JSON.stringify(createInfiniteChromePreset(state), null, 2));
    reportProgress(1);
    return;
  }

  if (action.value !== "export-png") return;
  const controller = getInfiniteChromeCaptureController();
  if (!controller) throw new Error("The Infinite Chrome renderer is still warming up.");
  const format = stringValue(state, "export.image.format", "png");
  const imageResolution = stringValue(state, "export.image.resolution", "4k");
  const includeBackground = shouldIncludeToolcraftPreviewBackground({ state });
  const size = getToolcraftImageExportSize({ resolution: imageResolution, state });
  reportProgress(0.18);

  const capture = await controller.renderAtSize(
    size.width,
    size.height,
    format === "jpg" ? true : includeBackground,
  );
  const captureBitmap = await createImageBitmap(
    new ImageData(capture.data, capture.width, capture.height),
  );
  const canvas = createToolcraftPngExportCanvas({
    background: stringValue(state, "scene.background", "#08050F"),
    includeBackground: format === "jpg" ? true : includeBackground,
    resolution: imageResolution,
    state,
    render: ({ context, cssHeight, cssWidth }) => {
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "high";
      context.drawImage(captureBitmap, 0, 0, cssWidth, cssHeight);
    },
  });
  captureBitmap.close();

  reportProgress(0.82);
  await downloadCanvas(canvas, format);
  reportProgress(1);
};

export function InfiniteChromePlayground(): React.JSX.Element {
  const { dispatch, state } = useToolcraft();
  const labRef = React.useRef<HTMLDivElement>(null);
  const [environmentRevision, setEnvironmentRevision] = React.useState(0);
  const requestedEnvironmentId = stringValue(state, "scene.preset", infiniteChromeDefaultPreset.scene.preset);
  const environmentId = resolveInfiniteChromeEnvironmentId(requestedEnvironmentId);
  const previousEnvironmentId = React.useRef(requestedEnvironmentId);

  React.useLayoutEffect(() => {
    if (requestedEnvironmentId !== environmentId) {
      dispatch({
        history: "skip",
        target: "scene.preset",
        type: "controls.setValue",
        value: environmentId,
      });
    }
    if (previousEnvironmentId.current === environmentId) return;
    previousEnvironmentId.current = environmentId;
    const environment = getInfiniteChromeEnvironmentPreset(environmentId);
    if (!environment) return;

    for (const [name, value] of Object.entries(environment)) {
      dispatch({
        history: "skip",
        target: `scene.${name}`,
        type: "controls.setValue",
        value,
      });
    }
  }, [dispatch, environmentId, requestedEnvironmentId]);

  const preset = React.useMemo(() => createInfiniteChromePreset(state), [state]);
  const includeBackground = shouldIncludeToolcraftPreviewBackground({ state });
  const reflectionTexture = React.useMemo(
    () => createDesertEnvironmentTexture(preset, true),
    [],
  );
  const environmentKey = JSON.stringify({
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
  const environmentPreset = React.useMemo(() => preset, [environmentKey]);
  const starscapeTexture = React.useMemo(
    () => preset.scene.backdropMode === "starscape" ? createStarscapeTexture() : null,
    [preset.scene.backdropMode],
  );
  const backdropTexture = starscapeTexture ?? reflectionTexture;

  React.useLayoutEffect(() => {
    updateDesertEnvironmentTexture(reflectionTexture, environmentPreset, true);
    setEnvironmentRevision((revision) => revision + 1);
  }, [environmentPreset, reflectionTexture]);

  React.useEffect(() => () => reflectionTexture.dispose(), [reflectionTexture]);
  React.useEffect(() => () => starscapeTexture?.dispose(), [starscapeTexture]);

  return (
    <div className="infinite-chrome-lab" data-full-bleed-preview ref={labRef}>
      <InfiniteChromePreviewBleed
        anchorRef={labRef}
        enabled={includeBackground}
        redrawKey={`${environmentRevision}:${preset.scene.backdropMode}`}
        texture={backdropTexture}
        vignette={preset.optics.vignette}
      />
      <InfiniteChromeCanvas
        backdropTexture={backdropTexture}
        className="infinite-chrome-stage"
        includeBackground={includeBackground}
        preset={preset}
        previewBackdrop="external"
        previewVignette="external"
        reflectionTexture={reflectionTexture}
        registerGlobalCapture
        renderScale={numberValue(state, "canvas.renderScale", 1.5)}
      />
    </div>
  );
}

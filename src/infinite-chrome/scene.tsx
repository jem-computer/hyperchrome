import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as React from "react";
import * as THREE from "three/webgpu";
import { vec3 } from "three/tsl";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import type { Font } from "three/addons/loaders/FontLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

import {
  normalizeInfiniteChromeCapturePixels,
  registerInfiniteChromeCaptureController,
  type InfiniteChromeCaptureController,
} from "./capture";
import {
  InfiniteChromeProvider,
  useInfiniteChrome,
  useOptionalInfiniteChrome,
} from "./context";
import { applyOnePointPerspective } from "./geometry";
import { useInfiniteChromeMaterials } from "./react-material";
import {
  createInfiniteChromeOpticalPipeline,
  disposeInfiniteChromeOpticalPipeline,
  updateInfiniteChromeOpticalPipeline,
} from "./postprocessing";
import {
  chromeLockupCenterX,
  createTrackedFont,
  resolveChromeCompositionFit,
  resolveChromeLineOffset,
  resolveChromeLockupPosition,
} from "./typography";
import { createInfiniteChromeTypefaceMap } from "./typefaces";
import type { InfiniteChromePreset } from "./types";

export type InfiniteChromeTextProps = {
  font?: Font;
  preset?: InfiniteChromePreset;
  reflectionTexture?: THREE.Texture;
};
type ChromeLineLayout = {
  geometry: THREE.BufferGeometry;
  index: number;
  scale: [number, number, number];
  y: number;
};
type EdgeGlintPoint = [number, number, number];

function fitBackdropToCamera(
  mesh: THREE.Mesh,
  camera: THREE.PerspectiveCamera,
  aspect = camera.aspect,
): void {
  const distance = 28;
  const direction = camera.getWorldDirection(new THREE.Vector3());
  const height = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * distance;
  mesh.position.copy(camera.position).add(direction.multiplyScalar(distance));
  mesh.quaternion.copy(camera.quaternion);
  mesh.scale.set(height * aspect * 1.006, height * 1.006, 1);
}

function splitTitle(preset: InfiniteChromePreset): string[] {
  const content = preset.type.content.trim().replace(/\s+/g, " ") || "DESERT CHROME";
  if (preset.type.lineMode === "single") return [content];
  const words = content.split(" ");
  if (words.length === 1) return [content];
  const midpoint = Math.ceil(words.length / 2);
  return [words.slice(0, midpoint).join(" "), words.slice(midpoint).join(" ")];
}

function applyDisplaySlant(geometry: THREE.BufferGeometry, family: InfiniteChromePreset["type"]["family"]): void {
  const displaySlant = family === "wide"
    ? -0.16
    : family === "condensed"
      ? -0.1
      : family === "monumental"
        ? -0.035
        : 0;
  geometry.applyMatrix4(new THREE.Matrix4().set(
    1, displaySlant, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    0, 0, 0, 1,
  ));
}

function buildGeometry(text: string, font: Font, preset: InfiniteChromePreset, offsetY: number): THREE.BufferGeometry {
  const depth = preset.geometry.mode === "face" ? 0.035 : preset.geometry.depth;
  const bevel = preset.geometry.bevel;

  const geometry = new TextGeometry(text, {
    font,
    size: 1.6,
    depth,
    curveSegments: 14,
    bevelEnabled: bevel > 0.001,
    bevelSegments: Math.round(preset.geometry.bevelSegments),
    bevelSize: bevel,
    bevelThickness: bevel * 0.82,
  });
  geometry.computeBoundingBox();
  const box = geometry.boundingBox;
  if (box) geometry.translate(-(box.min.x + box.max.x) / 2, -(box.min.y + box.max.y) / 2, -depth / 2);

  applyDisplaySlant(geometry, preset.type.family);

  if (preset.geometry.mode === "extruded" && preset.geometry.perspective > 0.001) {
    applyOnePointPerspective(geometry, {
      depth,
      lineOffsetY: offsetY,
      perspective: preset.geometry.perspective,
      vanishingPoint: preset.geometry.vanishingPoint,
    });
    geometry.computeVertexNormals();
  }

  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return geometry;
}

function createEdgeGlintPoints(layouts: ChromeLineLayout[]): EdgeGlintPoint[] {
  const unique = new Map<string, EdgeGlintPoint>();

  for (const layout of layouts) {
    const position = layout.geometry.getAttribute("position");
    const box = layout.geometry.boundingBox;
    if (!position || !box) continue;
    const frontZ = box.max.z;
    const frontTolerance = Math.max(0.002, (box.max.z - box.min.z) * 0.035);

    for (let index = 0; index < position.count; index += 1) {
      const z = position.getZ(index);
      if (z < frontZ - frontTolerance) continue;
      const point: EdgeGlintPoint = [
        position.getX(index) * layout.scale[0],
        position.getY(index) * layout.scale[1] + layout.y,
        z * layout.scale[2] + 0.045,
      ];
      const key = `${Math.round(point[0] * 32)}:${Math.round(point[1] * 32)}`;
      if (!unique.has(key)) unique.set(key, point);
    }
  }

  const points = [...unique.values()];
  if (points.length === 0) return [];
  const xs = points.map((point) => point[0]);
  const ys = points.map((point) => point[1]);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const width = Math.max(maxX - minX, 0.001);
  const height = Math.max(maxY - minY, 0.001);
  const candidates = points
    .map((point) => ({
      edge: Math.max(
        Math.abs(((point[0] - minX) / width) * 2 - 1),
        Math.abs(((point[1] - minY) / height) * 2 - 1),
      ),
      nx: ((point[0] - minX) / width) * 2 - 1,
      ny: ((point[1] - minY) / height) * 2 - 1,
      point,
    }))
    .filter((candidate) => candidate.edge > 0.74);
  const pool = candidates.length >= 5 ? candidates : points.map((point) => ({
    edge: 1,
    nx: ((point[0] - minX) / width) * 2 - 1,
    ny: ((point[1] - minY) / height) * 2 - 1,
    point,
  }));
  const targets = [
    [-0.72, 0.9],
    [0.78, 0.72],
    [0.58, -0.9],
    [-0.82, -0.34],
    [0.02, 0.96],
  ] as const;
  const selected: typeof pool = [];

  for (const [targetX, targetY] of targets) {
    const next = [...pool]
      .filter((candidate) => selected.every((chosen) => Math.hypot(candidate.nx - chosen.nx, candidate.ny - chosen.ny) > 0.34))
      .sort((a, b) => {
        const distanceA = Math.hypot(a.nx - targetX, a.ny - targetY) - a.edge * 0.12;
        const distanceB = Math.hypot(b.nx - targetX, b.ny - targetY) - b.edge * 0.12;
        return distanceA - distanceB;
      })[0];
    if (next) selected.push(next);
  }

  return selected.map(({ point }) => point);
}

function EdgeGlint({ material, point, scale }: {
  material: THREE.Material;
  point: EdgeGlintPoint;
  scale: number;
}): React.JSX.Element {
  const group = React.useRef<THREE.Group>(null);
  const camera = useThree((state) => state.camera);
  useFrame(() => group.current?.quaternion.copy(camera.quaternion));

  return (
    <group ref={group} position={point} scale={scale}>
      <mesh material={material}><planeGeometry args={[1.55, 0.035]} /></mesh>
      <mesh material={material}><planeGeometry args={[0.035, 1]} /></mesh>
      <mesh material={material} rotation={[0, 0, Math.PI / 4]}><planeGeometry args={[0.52, 0.022]} /></mesh>
      <mesh material={material} rotation={[0, 0, -Math.PI / 4]}><planeGeometry args={[0.52, 0.022]} /></mesh>
      <mesh material={material}><circleGeometry args={[0.075, 12]} /></mesh>
    </group>
  );
}

function EdgeGlints({ intensity, points }: { intensity: number; points: EdgeGlintPoint[] }): React.JSX.Element | null {
  const material = React.useMemo(() => {
    const value = new THREE.MeshBasicNodeMaterial({ transparent: true, opacity: 0.92 });
    value.colorNode = vec3(6.8, 4.5, 2.8);
    return value;
  }, []);
  React.useEffect(() => () => material.dispose(), [material]);
  if (intensity <= 0.001 || points.length === 0) return null;

  const count = THREE.MathUtils.clamp(Math.round(1 + intensity * 3), 1, 5);
  return (
    <group name="infinite-chrome-edge-glints">
      {points.slice(0, count).map((point, index) => (
        <EdgeGlint
          key={`${point[0]}:${point[1]}`}
          material={material}
          point={point}
          scale={(0.082 + intensity * 0.052) * (1 - index * 0.065)}
        />
      ))}
    </group>
  );
}

export function InfiniteChromeText({
  font: injectedFont,
  preset: injectedPreset,
  reflectionTexture: injectedReflectionTexture,
}: InfiniteChromeTextProps): React.JSX.Element {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  const viewportSize = useThree((state) => state.size);
  const context = useOptionalInfiniteChrome();
  const preset = injectedPreset ?? context?.preset;
  const reflectionTexture = injectedReflectionTexture ?? context?.reflectionTexture;
  if (!preset || !reflectionTexture) {
    throw new Error(
      "InfiniteChromeText needs an <InfiniteChromeProvider> or explicit preset and reflectionTexture.",
    );
  }
  const fonts = React.useMemo(createInfiniteChromeTypefaceMap, []);
  const font = injectedFont ?? fonts[preset.type.family] ?? fonts.monumental;
  const typeKey = JSON.stringify(preset.type);
  const geometryKey = JSON.stringify({ geometry: preset.geometry, type: preset.type });
  const lines = React.useMemo(() => splitTitle(preset), [typeKey]);
  const trackedFont = React.useMemo(
    () => createTrackedFont(font, preset.type.tracking),
    [font, preset.type.tracking],
  );
  const materialBundle = useInfiniteChromeMaterials({ preset, reflectionTexture });
  const geometries = React.useMemo(
    () => lines.map((line, index) => buildGeometry(
      line,
      trackedFont,
      preset,
      resolveChromeLineOffset(index, lines.length, preset.type.lineHeight),
    )),
    [geometryKey, lines, trackedFont],
  );

  React.useEffect(
    () => () => {
      geometries.forEach((geometry) => geometry.dispose());
    },
    [geometries],
  );

  const familyScale = preset.type.family === "condensed"
    ? 0.75
    : preset.type.family === "monumental"
      ? 1.04
      : preset.type.family === "wide"
        ? 1.08
        : 1;
  const layouts = React.useMemo<ChromeLineLayout[]>(() => geometries.map((geometry, index) => {
    const width = geometry.boundingBox ? geometry.boundingBox.max.x - geometry.boundingBox.min.x : 1;
    const targetWidth = lines.length > 1 ? 6.04 : 6.55;
    const uniformScale = Math.min(1.18, targetWidth / Math.max(width * familyScale, 0.1));
    return {
      geometry,
      index,
      scale: [uniformScale * familyScale, uniformScale, uniformScale],
      y: resolveChromeLineOffset(index, lines.length, preset.type.lineHeight),
    };
  }), [familyScale, geometries, lines.length, preset.type.lineHeight]);
  const compositionBounds = React.useMemo(() => layouts.reduce((bounds, layout) => {
    const box = layout.geometry.boundingBox;
    if (!box) return bounds;
    bounds.minX = Math.min(bounds.minX, box.min.x * layout.scale[0]);
    bounds.maxX = Math.max(bounds.maxX, box.max.x * layout.scale[0]);
    bounds.minY = Math.min(bounds.minY, box.min.y * layout.scale[1] + layout.y);
    bounds.maxY = Math.max(bounds.maxY, box.max.y * layout.scale[1] + layout.y);
    bounds.minZ = Math.min(bounds.minZ, box.min.z * layout.scale[2]);
    bounds.maxZ = Math.max(bounds.maxZ, box.max.z * layout.scale[2]);
    return bounds;
  }, {
    maxX: Number.NEGATIVE_INFINITY,
    maxY: Number.NEGATIVE_INFINITY,
    maxZ: Number.NEGATIVE_INFINITY,
    minX: Number.POSITIVE_INFINITY,
    minY: Number.POSITIVE_INFINITY,
    minZ: Number.POSITIVE_INFINITY,
  }), [layouts]);
  const compositionScale = React.useMemo(() => resolveChromeCompositionFit({
    aspect: viewportSize.width / Math.max(viewportSize.height, 1),
    bounds: compositionBounds,
    cameraDistance: camera.position.distanceTo(new THREE.Vector3(chromeLockupCenterX, 0.04, 0)),
    fovDegrees: camera.fov,
  }), [camera, compositionBounds, viewportSize.height, viewportSize.width]);
  const glintPoints = React.useMemo(() => createEdgeGlintPoints(layouts), [layouts]);

  return (
    <group position={resolveChromeLockupPosition(lines.length)} scale={compositionScale}>
      {layouts.map(({ geometry, index, scale, y }) => (
        <mesh
          key={`${lines[index]}-${index}`}
          geometry={geometry}
          material={materialBundle.materials}
          position={[0, y, 0]}
          scale={scale}
          castShadow
          receiveShadow
        />
      ))}
      <EdgeGlints
        intensity={preset.optics.flare ? preset.optics.flareIntensity : 0}
        points={glintPoints}
      />
    </group>
  );
}

/** Optional camera interaction for lockup editors; omit it when the host owns camera controls. */
export function InfiniteChromeBoundedOrbit(): null {
  const camera = useThree((state) => state.camera);
  const gl = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);
  const controls = React.useMemo(() => {
    const next = new OrbitControls(camera, gl.domElement);
    next.target.set(chromeLockupCenterX, 0.04, 0);
    next.enableDamping = true;
    next.dampingFactor = 0.075;
    next.enablePan = false;
    next.enableZoom = false;
    next.rotateSpeed = 0.42;
    next.minAzimuthAngle = THREE.MathUtils.degToRad(-22);
    next.maxAzimuthAngle = THREE.MathUtils.degToRad(22);
    next.minPolarAngle = THREE.MathUtils.degToRad(77);
    next.maxPolarAngle = THREE.MathUtils.degToRad(103);
    return next;
  }, [camera, gl]);

  React.useEffect(() => {
    const element = gl.domElement;
    const handleStart = () => { element.style.cursor = "grabbing"; };
    const handleEnd = () => { element.style.cursor = "grab"; };
    const handleChange = () => invalidate();
    element.style.cursor = "grab";
    element.style.touchAction = "none";
    controls.addEventListener("start", handleStart);
    controls.addEventListener("end", handleEnd);
    controls.addEventListener("change", handleChange);
    return () => {
      controls.removeEventListener("start", handleStart);
      controls.removeEventListener("end", handleEnd);
      controls.removeEventListener("change", handleChange);
      controls.dispose();
      element.style.cursor = "";
      element.style.touchAction = "";
    };
  }, [controls, gl, invalidate]);

  useFrame(() => controls.update(), -1);
  return null;
}

export type InfiniteChromeEnvironmentProps = {
  includeBackground?: boolean;
  /** `external` keeps reflections active while a host renders an arbitrary visible background. */
  previewBackdrop?: "canvas" | "external";
};

/** Applies the shared reflection world and, independently, its optional visible camera plate. */
export function InfiniteChromeEnvironment({
  includeBackground = true,
  previewBackdrop = "canvas",
}: InfiniteChromeEnvironmentProps): React.JSX.Element | null {
  const {
    backdropRef,
    backdropTexture,
    preset,
    reflectionTexture: environmentTexture,
  } = useInfiniteChrome();
  const scene = useThree((state) => state.scene) as THREE.Scene;
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  const invalidate = useThree((state) => state.invalidate);

  React.useLayoutEffect(() => invalidate(), [invalidate, preset.scene]);

  React.useEffect(() => {
    const previousEnvironment = scene.environment;
    const previousEnvironmentIntensity = scene.environmentIntensity;
    const previousBackground = scene.background;
    const previousBackgroundBlurriness = scene.backgroundBlurriness;
    scene.environment = environmentTexture;
    scene.environmentIntensity = 2.35;
    const ownsBackground = includeBackground && previewBackdrop === "canvas";
    if (ownsBackground) {
      scene.background = new THREE.Color(preset.scene.background);
      scene.backgroundBlurriness = 0.018;
    }
    invalidate();
    return () => {
      scene.environment = previousEnvironment;
      scene.environmentIntensity = previousEnvironmentIntensity;
      if (ownsBackground) {
        scene.background = previousBackground;
        scene.backgroundBlurriness = previousBackgroundBlurriness;
      }
    };
  }, [environmentTexture, includeBackground, invalidate, preset.scene.background, previewBackdrop, scene]);

  useFrame(() => {
    if (backdropRef.current) fitBackdropToCamera(backdropRef.current, camera);
  }, 0);

  if (!includeBackground || !backdropTexture) return null;
  return (
    <mesh
      ref={backdropRef}
      renderOrder={-10}
      visible={previewBackdrop === "canvas"}
    >
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={backdropTexture} color="#F3EEE4" toneMapped={false} fog={false} />
    </mesh>
  );
}

export type InfiniteChromePostprocessingProps = {
  includeBackground?: boolean;
  onCaptureController?: (controller: InfiniteChromeCaptureController | null) => void;
  previewVignette?: "canvas" | "external";
  /** Backwards-compatible bridge for the Toolcraft playground's module-level export action. */
  registerGlobalCapture?: boolean;
};

export const InfiniteChromePostprocessing = React.forwardRef<
  InfiniteChromeCaptureController,
  InfiniteChromePostprocessingProps
>(function InfiniteChromePostprocessing({
  includeBackground = true,
  onCaptureController,
  previewVignette = "canvas",
  registerGlobalCapture = false,
}, forwardedRef): null {
  const { backdropRef, preset } = useInfiniteChrome();
  const { gl, scene, camera, size } = useThree();
  const invalidate = useThree((state) => state.invalidate);
  const renderer = gl as unknown as THREE.WebGPURenderer;
  const opticalPipeline = React.useMemo(
    () => createInfiniteChromeOpticalPipeline(renderer, scene, camera, preset),
    [camera, renderer, scene],
  );
  const pipeline = opticalPipeline.pipeline;

  React.useEffect(() => {
    updateInfiniteChromeOpticalPipeline(opticalPipeline, preset);
    if (previewVignette === "external") opticalPipeline.uniforms.vignette.value = 0;
    invalidate();
  }, [invalidate, opticalPipeline, preset.optics, previewVignette]);

  const captureController = React.useMemo<InfiniteChromeCaptureController>(() => ({
    async renderAtSize(width, height, showBackground) {
        const oldPixelRatio = renderer.getPixelRatio();
        const oldSize = renderer.getSize(new THREE.Vector2());
        const oldOutputRenderTarget = renderer.getOutputRenderTarget();
        const perspective = camera as THREE.PerspectiveCamera;
        const oldAspect = perspective.aspect;
        const oldBackground = (scene as THREE.Scene).background;
        const oldBackdropVisible = backdropRef.current?.visible;
        const oldBackdropPosition = backdropRef.current?.position.clone();
        const oldBackdropQuaternion = backdropRef.current?.quaternion.clone();
        const oldBackdropScale = backdropRef.current?.scale.clone();
        const oldVignette = opticalPipeline.uniforms.vignette.value;
        const captureTarget = new THREE.RenderTarget(width, height, {
          depthBuffer: false,
          format: THREE.RGBAFormat,
          stencilBuffer: false,
          type: THREE.UnsignedByteType,
        });

        try {
          renderer.setPixelRatio(1);
          renderer.setSize(width, height, false);
          perspective.aspect = width / height;
          perspective.updateProjectionMatrix();
          if (backdropRef.current) {
            backdropRef.current.visible = showBackground;
            fitBackdropToCamera(backdropRef.current, perspective, width / height);
          }
          if (!showBackground) (scene as THREE.Scene).background = null;
          opticalPipeline.uniforms.vignette.value = preset.optics.vignette;
          renderer.setOutputRenderTarget(captureTarget);
          pipeline.render();
          const pixels = await renderer.readRenderTargetPixelsAsync(
            captureTarget,
            0,
            0,
            width,
            height,
          );
          const webGpuRows = Boolean(
            typeof navigator !== "undefined" &&
            navigator.gpu &&
            (renderer.backend as unknown as { isWebGPUBackend?: boolean }).isWebGPUBackend,
          );
          return normalizeInfiniteChromeCapturePixels(pixels, width, height, webGpuRows);
        } finally {
          renderer.setOutputRenderTarget(oldOutputRenderTarget);
          captureTarget.dispose();
          if (backdropRef.current && oldBackdropVisible !== undefined) {
            backdropRef.current.visible = oldBackdropVisible;
            if (oldBackdropPosition) backdropRef.current.position.copy(oldBackdropPosition);
            if (oldBackdropQuaternion) backdropRef.current.quaternion.copy(oldBackdropQuaternion);
            if (oldBackdropScale) backdropRef.current.scale.copy(oldBackdropScale);
          }
          opticalPipeline.uniforms.vignette.value = oldVignette;
          (scene as THREE.Scene).background = includeBackground ? oldBackground : null;
          renderer.setPixelRatio(oldPixelRatio);
          renderer.setSize(oldSize.x, oldSize.y, false);
          perspective.aspect = oldAspect;
          perspective.updateProjectionMatrix();
          pipeline.render();
        }
    },
  }), [backdropRef, camera, includeBackground, opticalPipeline, pipeline, preset.optics.vignette, renderer, scene, size]);

  React.useImperativeHandle(forwardedRef, () => captureController, [captureController]);

  React.useEffect(() => {
    onCaptureController?.(captureController);
    if (registerGlobalCapture) registerInfiniteChromeCaptureController(captureController);
    return () => {
      onCaptureController?.(null);
      if (registerGlobalCapture) registerInfiniteChromeCaptureController(null);
    };
  }, [captureController, onCaptureController, registerGlobalCapture]);

  React.useEffect(
    () => () => disposeInfiniteChromeOpticalPipeline(opticalPipeline, renderer),
    [opticalPipeline, renderer],
  );
  useFrame(() => {
    renderer.domElement.dataset.infiniteChromeRenderFrames = String(
      Number(renderer.domElement.dataset.infiniteChromeRenderFrames ?? 0) + 1,
    );
    pipeline.render();
  }, 1);
  return null;
});

export type InfiniteChromeLightsProps = {
  preset?: InfiniteChromePreset;
};

/** The authored cool key and warm desert bounce, isolated so host scenes can replace them. */
export function InfiniteChromeLights({ preset: injectedPreset }: InfiniteChromeLightsProps = {}): React.JSX.Element {
  const context = useOptionalInfiniteChrome();
  const preset = injectedPreset ?? context?.preset;
  if (!preset) {
    throw new Error("InfiniteChromeLights needs an <InfiniteChromeProvider> or an explicit preset.");
  }
  return (
    <>
      <ambientLight intensity={preset.scene.ambientIntensity} />
      <directionalLight position={[-4, 6, 7]} intensity={3.2} color="#C9E3F4" />
      <pointLight position={[4.8, 2.1, 5]} intensity={24} color="#FFD08A" distance={14} decay={2} />
      <pointLight position={[-4, -2.8, 3]} intensity={18} color="#B56B32" distance={12} decay={2} />
    </>
  );
}

export type InfiniteChromeSceneProps = {
  /** Optional visible camera backdrop. It never changes material reflections. */
  backdropTexture?: THREE.Texture | null;
  children?: React.ReactNode;
  includeBackground?: boolean;
  orbit?: boolean;
  postprocessing?: boolean;
  preset: InfiniteChromePreset;
  previewBackdrop?: "canvas" | "external";
  previewVignette?: "canvas" | "external";
  /** Optional equirectangular world used only for reflections, lighting, and material response. */
  reflectionTexture?: THREE.Texture;
  registerGlobalCapture?: boolean;
};

/** Batteries-included Infinite Chrome composition for an existing R3F Canvas. */
export const InfiniteChromeScene = React.forwardRef<
  InfiniteChromeCaptureController,
  InfiniteChromeSceneProps
>(function InfiniteChromeScene({
  backdropTexture,
  children,
  includeBackground = true,
  orbit = true,
  postprocessing = true,
  preset,
  previewBackdrop = "canvas",
  previewVignette = "canvas",
  reflectionTexture,
  registerGlobalCapture = false,
}, captureRef): React.JSX.Element {
  return (
    <InfiniteChromeProvider
      backdropTexture={backdropTexture}
      preset={preset}
      reflectionTexture={reflectionTexture}
    >
      <InfiniteChromeEnvironment
        includeBackground={includeBackground}
        previewBackdrop={previewBackdrop}
      />
      {orbit ? <InfiniteChromeBoundedOrbit /> : null}
      <InfiniteChromeLights />
      <InfiniteChromeText />
      {children}
      {postprocessing ? (
        <InfiniteChromePostprocessing
          includeBackground={includeBackground}
          previewVignette={previewVignette}
          ref={captureRef}
          registerGlobalCapture={registerGlobalCapture}
        />
      ) : null}
    </InfiniteChromeProvider>
  );
});

export type InfiniteChromeCanvasProps = InfiniteChromeSceneProps & {
  className?: string;
  /** Live preview pixel density. Export dimensions are controlled separately by the capture API. */
  renderScale?: number;
};

function createProductObservableSignature(value: unknown): string {
  const serialized = JSON.stringify(value);
  let hash = 2166136261;

  for (let index = 0; index < serialized.length; index += 1) {
    hash ^= serialized.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }

  return (hash >>> 0).toString(16);
}

/** Convenience host for consumers that do not already have an R3F Canvas. */
export const InfiniteChromeCanvas = React.forwardRef<
  InfiniteChromeCaptureController,
  InfiniteChromeCanvasProps
>(function InfiniteChromeCanvas({
  className,
  renderScale = 1.5,
  ...sceneProps
}, captureRef): React.JSX.Element {
  const productObservableSignature = createProductObservableSignature({
    includeBackground: sceneProps.includeBackground ?? true,
    postprocessing: sceneProps.postprocessing ?? true,
    preset: sceneProps.preset,
    previewBackdrop: sceneProps.previewBackdrop ?? "canvas",
    previewVignette: sceneProps.previewVignette ?? "canvas",
    renderScale,
  });

  return (
    <div
      className={className}
      data-infinite-chrome-output
      data-infinite-chrome-state={productObservableSignature}
      data-preview-backdrop={sceneProps.previewBackdrop ?? "canvas"}
      data-toolcraft-product-output
      style={{ cursor: "grab", height: "100%", minHeight: 240, overflow: "hidden", position: "relative", touchAction: "none", width: "100%" }}
    >
      <Canvas
        camera={{ fov: 31, near: 0.1, far: 100, position: [0, 0.15, 9.4] }}
        dpr={THREE.MathUtils.clamp(renderScale, 0.75, 2)}
        flat={false}
        frameloop="demand"
        gl={async (props) => {
          const renderer = new THREE.WebGPURenderer({
            ...(props as ConstructorParameters<typeof THREE.WebGPURenderer>[0]),
            alpha: true,
            antialias: true,
          });
          renderer.toneMapping = THREE.ACESFilmicToneMapping;
          renderer.toneMappingExposure = 1.04;
          await renderer.init();
          return renderer as never;
        }}
      >
        <React.Suspense fallback={null}>
          <InfiniteChromeScene {...sceneProps} ref={captureRef} />
        </React.Suspense>
      </Canvas>
    </div>
  );
});

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as React from "react";
import * as THREE from "three/webgpu";
import { vec3 } from "three/tsl";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import { FontLoader, type Font } from "three/addons/loaders/FontLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

import helvetikerBold from "../../public/fonts/helvetiker_bold.typeface.json";
import optimerBold from "../../public/fonts/optimer_bold.typeface.json";
import gentilisBold from "../../public/fonts/gentilis_bold.typeface.json";

import {
  normalizeInfiniteChromeCapturePixels,
  registerInfiniteChromeCaptureController,
} from "./capture";
import {
  createDesertEnvironmentTexture,
  createStarscapeTexture,
  updateDesertEnvironmentTexture,
} from "./environment";
import {
  applyOnePointPerspective,
  createInsetExtrusionBodyGeometry,
  createInsetFaceGeometry,
  mergeGeometryParts,
  resolveInsetBevelThickness,
} from "./geometry";
import { createChromeMaterials } from "./material";
import {
  createInfiniteChromeOpticalPipeline,
  disposeInfiniteChromeOpticalPipeline,
  updateInfiniteChromeOpticalPipeline,
} from "./postprocessing";
import {
  chromeLockupCenterX,
  createTrackedFont,
  resolveChromeLineOffset,
  resolveChromeLockupPosition,
} from "./typography";
import type { InfiniteChromePreset } from "./types";

type ChromeTextProps = { font: Font; preset: InfiniteChromePreset; reflectionTexture: THREE.Texture };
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
  const displaySlant = family === "wide" ? -0.16 : family === "condensed" ? -0.1 : -0.035;
  geometry.applyMatrix4(new THREE.Matrix4().set(
    1, displaySlant, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    0, 0, 0, 1,
  ));
}

function buildInsetGeometry(
  text: string,
  font: Font,
  preset: InfiniteChromePreset,
  depth: number,
  offsetY: number,
): THREE.BufferGeometry {
  const bevel = preset.geometry.bevel;
  const insetThickness = resolveInsetBevelThickness(bevel, depth);
  const body = createInsetExtrusionBodyGeometry({
    text,
    font,
    size: 1.6,
    depth,
    curveSegments: 14,
    bevel,
  });
  const bodyBox = body.boundingBox;
  const centerX = bodyBox ? -(bodyBox.min.x + bodyBox.max.x) / 2 : 0;
  const centerY = bodyBox ? -(bodyBox.min.y + bodyBox.max.y) / 2 : 0;
  body.translate(centerX, centerY, -depth / 2);
  applyDisplaySlant(body, preset.type.family);

  if (preset.geometry.mode === "extruded" && preset.geometry.perspective > 0.001) {
    applyOnePointPerspective(body, {
      depth,
      lineOffsetY: offsetY,
      perspective: preset.geometry.perspective,
      vanishingPoint: preset.geometry.vanishingPoint,
    });
    body.computeVertexNormals();
  }

  const face = createInsetFaceGeometry({
    text,
    font,
    size: 1.6,
    curveSegments: 14,
    bevel,
    bevelSegments: Math.round(preset.geometry.bevelSegments),
    insetThickness,
  });
  face.translate(centerX, centerY, depth / 2);
  applyDisplaySlant(face, preset.type.family);

  const geometry = mergeGeometryParts([body, face]);
  body.dispose();
  face.dispose();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return geometry;
}

function buildGeometry(text: string, font: Font, preset: InfiniteChromePreset, offsetY: number): THREE.BufferGeometry {
  const depth = preset.geometry.mode === "face" ? 0.035 : preset.geometry.depth;
  const bevel = preset.geometry.bevel;
  if (preset.geometry.bevelProfile === "inset" && bevel > 0.001) {
    return buildInsetGeometry(text, font, preset, depth, offsetY);
  }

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

function ChromeText({ font, preset, reflectionTexture }: ChromeTextProps): React.JSX.Element {
  const typeKey = JSON.stringify(preset.type);
  const geometryKey = JSON.stringify({ geometry: preset.geometry, type: preset.type });
  const lines = React.useMemo(() => splitTitle(preset), [typeKey]);
  const trackedFont = React.useMemo(
    () => createTrackedFont(font, preset.type.tracking),
    [font, preset.type.tracking],
  );
  const materialBundle = React.useMemo(
    () => createChromeMaterials(preset, reflectionTexture),
    [preset.material.extrusionMode, preset.material.faceMode, reflectionTexture],
  );
  React.useEffect(() => materialBundle.update(preset), [materialBundle, preset.material]);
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
      materialBundle.dispose();
    },
    [geometries, materialBundle],
  );

  const familyScale = preset.type.family === "condensed" ? 0.75 : preset.type.family === "monumental" ? 1.04 : 1.08;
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
  const glintPoints = React.useMemo(() => createEdgeGlintPoints(layouts), [layouts]);

  return (
    <group position={resolveChromeLockupPosition(lines.length)}>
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

function BoundedCameraOrbit(): null {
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

function ChromeEnvironment({
  backdropRef,
  backdropTexture,
  environmentTexture,
  includeBackground,
  previewBackdrop,
  preset,
}: {
  backdropRef: React.RefObject<THREE.Mesh | null>;
  backdropTexture?: THREE.Texture | null;
  environmentTexture: THREE.Texture;
  includeBackground: boolean;
  previewBackdrop: "canvas" | "external";
  preset: InfiniteChromePreset;
}): React.JSX.Element | null {
  const scene = useThree((state) => state.scene) as THREE.Scene;
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  const invalidate = useThree((state) => state.invalidate);

  React.useEffect(() => {
    scene.environment = environmentTexture;
    scene.background = includeBackground && previewBackdrop === "canvas"
      ? new THREE.Color(preset.scene.background)
      : null;
    scene.backgroundBlurriness = 0.018;
    scene.environmentIntensity = 2.35;
    scene.fog = null;
    invalidate();
    return () => {
      scene.environment = null;
      scene.background = null;
      scene.fog = null;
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

function PostProcessing({
  backdropRef,
  includeBackground,
  preset,
  previewVignette,
}: {
  backdropRef: React.RefObject<THREE.Mesh | null>;
  includeBackground: boolean;
  preset: InfiniteChromePreset;
  previewVignette: "canvas" | "external";
}): null {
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

  React.useEffect(() => {
    registerInfiniteChromeCaptureController({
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
    });
    return () => registerInfiniteChromeCaptureController(null);
  }, [backdropRef, camera, includeBackground, opticalPipeline, pipeline, preset.optics.vignette, renderer, scene, size]);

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
}

function ChromeScene({
  backdropTexture: injectedBackdropTexture,
  includeBackground,
  preset,
  previewBackdrop,
  previewVignette,
  reflectionTexture: injectedReflectionTexture,
}: {
  backdropTexture?: THREE.Texture;
  includeBackground: boolean;
  preset: InfiniteChromePreset;
  previewBackdrop: "canvas" | "external";
  previewVignette: "canvas" | "external";
  reflectionTexture?: THREE.Texture;
}): React.JSX.Element {
  const fonts = React.useMemo(() => {
    const loader = new FontLoader();
    return {
      condensed: loader.parse(helvetikerBold as unknown as Parameters<FontLoader["parse"]>[0]),
      monumental: loader.parse(gentilisBold as unknown as Parameters<FontLoader["parse"]>[0]),
      wide: loader.parse(optimerBold as unknown as Parameters<FontLoader["parse"]>[0]),
    };
  }, []);
  const font = fonts[preset.type.family];
  const backdropRef = React.useRef<THREE.Mesh>(null);
  const invalidate = useThree((state) => state.invalidate);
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
  const generatedReflectionTexture = React.useMemo(
    () => injectedReflectionTexture ? null : createDesertEnvironmentTexture(preset, true),
    [injectedReflectionTexture],
  );
  const environmentTexture = injectedReflectionTexture ?? generatedReflectionTexture;
  const generatedStarscapeTexture = React.useMemo(
    () => !injectedBackdropTexture && preset.scene.backdropMode === "starscape" ? createStarscapeTexture() : null,
    [injectedBackdropTexture, preset.scene.backdropMode],
  );
  const backdropTexture = injectedBackdropTexture
    ?? (preset.scene.backdropMode === "environment" ? environmentTexture : generatedStarscapeTexture);

  React.useEffect(() => {
    if (generatedReflectionTexture) {
      updateDesertEnvironmentTexture(generatedReflectionTexture, preset, true);
    }
    invalidate();
  }, [environmentKey, generatedReflectionTexture, invalidate]);

  React.useEffect(
    () => () => {
      generatedReflectionTexture?.dispose();
      generatedStarscapeTexture?.dispose();
    },
    [generatedReflectionTexture, generatedStarscapeTexture],
  );

  if (!environmentTexture) throw new Error("Infinite Chrome could not resolve a reflection environment.");

  return (
    <>
      <ChromeEnvironment
        backdropRef={backdropRef}
        backdropTexture={backdropTexture}
        environmentTexture={environmentTexture}
        includeBackground={includeBackground}
        preset={preset}
        previewBackdrop={previewBackdrop}
      />
      <BoundedCameraOrbit />
      <ambientLight intensity={preset.scene.ambientIntensity} />
      <directionalLight position={[-4, 6, 7]} intensity={3.2} color="#C9E3F4" />
      <pointLight position={[4.8, 2.1, 5]} intensity={24} color="#FFD08A" distance={14} decay={2} />
      <pointLight position={[-4, -2.8, 3]} intensity={18} color="#B56B32" distance={12} decay={2} />
      <ChromeText font={font} preset={preset} reflectionTexture={environmentTexture} />
      <PostProcessing
        backdropRef={backdropRef}
        includeBackground={includeBackground}
        preset={preset}
        previewVignette={previewVignette}
      />
    </>
  );
}

export function InfiniteChromeCanvas({
  backdropTexture,
  className,
  includeBackground = true,
  preset,
  previewBackdrop = "canvas",
  previewVignette = "canvas",
  reflectionTexture,
  renderScale = 1.5,
}: InfiniteChromeCanvasProps): React.JSX.Element {
  return (
    <div
      className={className}
      data-infinite-chrome-output
      data-preview-backdrop={previewBackdrop}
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
          <ChromeScene
            backdropTexture={backdropTexture}
            includeBackground={includeBackground}
            preset={preset}
            previewBackdrop={previewBackdrop}
            previewVignette={previewVignette}
            reflectionTexture={reflectionTexture}
          />
        </React.Suspense>
      </Canvas>
    </div>
  );
}

export type InfiniteChromeCanvasProps = {
  /** Optional visible camera backdrop. It never changes material reflections. */
  backdropTexture?: THREE.Texture;
  className?: string;
  includeBackground?: boolean;
  preset: InfiniteChromePreset;
  /** Use `external` when a host composites the visible camera plate behind this alpha canvas. Export capture still renders the plate. */
  previewBackdrop?: "canvas" | "external";
  /** Use `external` when the host applies the vignette across a larger full-bleed preview surface. */
  previewVignette?: "canvas" | "external";
  /** Optional equirectangular world used only for reflections, lighting, and material response. */
  reflectionTexture?: THREE.Texture;
  /** Live preview pixel density. Export dimensions are controlled separately by the capture API. */
  renderScale?: number;
};

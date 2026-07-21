# Infinite Chrome

Infinite Chrome is a composable React Three Fiber kit for authentic 1980s Desert Chrome: a generated reflection world, TSL physical materials, beveled and perspective-extruded typography, authored lights, edge glints, halation, bloom, Black Mist diffusion, grain, and vignette.

The Toolcraft playground in this repository is one consumer of the library. The library primitives can live inside an existing R3F canvas, style arbitrary meshes, use an invisible reflection world behind another background, or render the complete title scene.

## Install

```bash
npm install @impeccable/infinite-chrome three @react-three/fiber react
```

Three `0.185.x`, React `19.x`, and React Three Fiber `9.x` are peer dependencies. Infinite Chrome uses Three's WebGPU renderer and TSL, with Three's WebGL 2 backend fallback on browsers without WebGPU.

Infinite Chrome generates procedural environment textures with an HTML canvas, so components that create an environment belong behind the client boundary in SSR frameworks.

## Complete scene inside an existing Canvas

```tsx
import { Canvas } from "@react-three/fiber";
import {
  InfiniteChromeScene,
  infiniteChromeDefaultPreset,
} from "@impeccable/infinite-chrome";
import * as THREE from "three/webgpu";

export function ChromeLockup() {
  return (
    <Canvas
      camera={{ fov: 31, near: 0.1, far: 100, position: [0, 0.15, 9.4] }}
      frameloop="demand"
      gl={async (props) => {
        const renderer = new THREE.WebGPURenderer({ ...props, antialias: true });
        await renderer.init();
        return renderer as never;
      }}
    >
      <InfiniteChromeScene preset={infiniteChromeDefaultPreset} />
    </Canvas>
  );
}
```

Set `orbit={false}`, `postprocessing={false}`, or omit the corresponding primitive when the host owns those layers.

## Desert Chrome on an arbitrary mesh

```tsx
import {
  InfiniteChromeEnvironment,
  InfiniteChromeMaterial,
  InfiniteChromeProvider,
  infiniteChromeDefaultPreset,
} from "@impeccable/infinite-chrome";

function Product() {
  return (
    <InfiniteChromeProvider preset={infiniteChromeDefaultPreset}>
      <InfiniteChromeEnvironment previewBackdrop="external" />
      <mesh>
        <torusKnotGeometry args={[1, 0.32, 256, 48]} />
        <InfiniteChromeMaterial role="face" />
      </mesh>
    </InfiniteChromeProvider>
  );
}
```

`previewBackdrop="external"` keeps the generated desert world active for reflections and lighting while leaving the canvas transparent for a starscape, video, DOM backdrop, or another Three scene background.

For a custom material arrangement, `useInfiniteChromeMaterials()` returns the stable `[face, extrusion]` material bundle. Continuous roughness, clearcoat, tint, and side-color changes update those objects in place.

The face material also supports a procedural micro-surface that bends the reflected world without painting a texture over it:

```tsx
const preset = {
  ...infiniteChromeDefaultPreset,
  material: {
    ...infiniteChromeDefaultPreset.material,
    surfaceMode: "weathered", // polished | hand-polished | brushed | weathered
    surfaceAmount: 0.18,
    surfaceScale: 1.25,
  },
};
```

`polished` keeps the chrome optically smooth. The other modes perturb the physical surface normal with a small procedural field, so the same sun, mountains, terrain, and arbitrary host environment remain visible while their reflections pick up hand-polished waviness, directional brushing, or restrained dings. No image normal map is required, and the shader cost stays fixed as the controls change.

## Bundled typefaces

`InfiniteChromeText` includes nine synchronous Three.js outline fonts: Monumental Serif, Alfa Slab One, Ultra, Archivo Black, Titan One, Bungee, Audiowide, Wide Display, and Condensed Sans. Use the public catalog to build a host picker without duplicating ids:

```tsx
import { infiniteChromeTypefaces } from "@impeccable/infinite-chrome";

const options = infiniteChromeTypefaces.map(({ id, label }) => ({
  value: id,
  label,
}));
```

The converted font assets ship with the package and do not depend on network font loading. Their source licenses are recorded in [FONT-LICENSES.md](FONT-LICENSES.md).

## ChromeTone environment presets

The reusable library includes eight complete reflected worlds extracted from the original ChromeTone V2 Photoshop gradient library: Desert Chrome 01 and 02, Blue Sea, Pink Cloud, Blue / Red, 80s, Gold, and Hot Sunset. The decoded base ramp supplies the sky and ground palettes; Infinite Chrome adds the sun, stars, mountain ranges, terrain, and atmosphere before the physical chrome samples that complete environment.

```tsx
import {
  getInfiniteChromeEnvironmentPreset,
  infiniteChromeDefaultPreset,
} from "@impeccable/infinite-chrome";

const environment = getInfiniteChromeEnvironmentPreset("hot-sunset")!;
const preset = {
  ...infiniteChromeDefaultPreset,
  scene: {
    ...infiniteChromeDefaultPreset.scene,
    ...environment,
    preset: "hot-sunset",
  },
};
```

Material settings remain physical: roughness, clearcoat, spectral tint, and extrusion treatment shape how the mesh reflects the chosen world without replacing its mountains or other spatial detail. Use `infiniteChromeTonePalettes` and `createChromeToneEnvironmentGradients()` when a host app needs the decoded palette data directly.

## Compose individual layers

```tsx
<InfiniteChromeProvider
  preset={preset}
  reflectionTexture={myEquirectangularWorld}
  backdropTexture={myVisibleCameraPlate}
>
  <InfiniteChromeEnvironment />
  <InfiniteChromeLights />
  <InfiniteChromeText />
  <InfiniteChromePostprocessing ref={captureRef} />
</InfiniteChromeProvider>
```

The reflection texture and visible camera plate are deliberately separate. Passing `backdropTexture={null}` or using `previewBackdrop="external"` never disables the reflection world.

## Standalone convenience canvas

```tsx
<InfiniteChromeCanvas
  preset={preset}
  renderScale={1.5}
  ref={captureRef}
/>
```

`captureRef.current.renderAtSize(width, height, includeBackground)` returns postprocessed RGBA pixels for an instance-scoped export. The legacy `getInfiniteChromeCaptureController()` bridge is retained for the included Toolcraft playground, but reusable integrations should use a ref so multiple canvases remain independent.

## Public building blocks

- `InfiniteChromeProvider` and `useInfiniteChromeEnvironment`
- `InfiniteChromeEnvironment`
- `InfiniteChromeMaterial` and `useInfiniteChromeMaterials`
- `InfiniteChromeText`
- `InfiniteChromeLights`
- `InfiniteChromePostprocessing`
- `InfiniteChromeBoundedOrbit`
- `InfiniteChromeScene`
- `InfiniteChromeCanvas`
- serializable scene and ChromeTone environment presets
- bundled outline typeface catalog and parser
- procedural polished, hand-polished, brushed, and weathered surface profiles
- low-level environment, palette, and material factories

## Playground development

```bash
npm install
npm run dev
npm run test
npm run build:lib
```

## License

[MIT](LICENSE.md)

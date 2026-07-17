# Infinite Chrome Product Spec

## Product behavior

Infinite Chrome is an embeddable React Three Fiber desert-chrome material library with a Toolcraft playground. The playground renders one editable 3D type artifact, exposes the material system in art-direction language, exports a still image, copies a reusable JSON preset, persists the working state, and uses the chosen DiffUI Option D as the visual reference.

The initial output is `INFINITE CHROME`, split across two centered lines. The render is live and gently atmospheric, but its motion is autonomous decoration with no transport, scrub, duration, loop, or export-at-time requirement.

## Control Section Inventory

| Section | Product entity | Targets | Grouping reason |
| --- | --- | --- | --- |
| Typography | 3D title | `type.content`, `type.family`, `type.lineMode` | The visible wording and glyph silhouette define one authored object. |
| Environment | Reflected desert world | `environment.preset`, `environment.skyGradient`, `environment.groundGradient`, `environment.horizon`, `environment.mountainShape`, `environment.mountainCharacter` | These values jointly create the reflection discontinuity and reflected palette. |
| Geometry | Type volume | `geometry.mode`, `geometry.bevel`, `geometry.depth`, `geometry.perspective`, `geometry.vanishingPoint` | These values change silhouette, front-face rounding, volume, and extrusion convergence. |
| Material | Face and extrusion response | `material.roughness`, `material.clearcoat`, `material.spectralTint`, `material.extrusionMode`, `material.extrusionGradient` | These values control the PBR response and whether the side wall repeats or contrasts with the face treatment. |
| Optics | Camera and atmosphere | `optics.bloom`, `optics.halation`, `optics.flare`, `optics.flareIntensity`, `optics.mist`, `optics.grain` | These values form one optical finishing stack after the material render. |
| Background | Export backdrop | `export.includeBackground`, `scene.background` | Toolcraft requires live and exported background behavior to share one product entity. |
| Image Export | Still delivery | `export.image.format`, `export.image.resolution` | Toolcraft owns still-output format and resolution selection. |

Control selection uses Toolcraft built-ins: `text`, `select`, `gradient`, `slider`, `segmented`, `vector`, `switch`, and `color`. No custom control is required. Gradient remains atomic and owns type, angle, stops, positions, colors, and opacity. Vanishing point uses `vector` because it is a stable directly authored two-axis parameter.

## Runtime decisions

- Canvas sizing: `editable-output`, initially 1920 by 1080, with render scale enabled.
- Persistence: local storage for values, canvas, and panel state.
- Settings transfer: runtime-owned automatic export and import.
- Layers: omitted because there is one authored output object.
- Timeline: omitted. Autonomous material shimmer and pointer parallax have no user-facing transport and no video export.
- Media: omitted. The default procedural type artifact is explicitly requested and is not uploaded source material.
- Sticky actions: Copy Preset and Export PNG.

## Renderer Technique Decision Matrix

| Field | Decision |
| --- | --- |
| sourceRepresentation | `procedural-data` |
| productRepresentation | `pixel` |
| previewRenderer | `webgpu` |
| exportRenderer | `webgpu` |
| rendererWorkload | `pixel-output` |
| rendererStrategy | `webgpu` |
| whyNotAlternativeStrategies | WebGL-only would abandon TSL's portable node pipeline and current Three post stack. Canvas 2D cannot produce physically lit beveled geometry or stable procedural reflection mapping. DOM and SVG cannot represent the material workload. |
| fidelityRisks | A generated reflection field can read as a flat gradient if broad sky lobes, dark bevel separation, mountain discontinuity, and warm lower bounce do not reinforce one another. |
| performanceRisks | Geometry rebuilds from typography and bevel controls are heavier than uniform-only material updates. Bloom and high render scale increase GPU bandwidth. Export at 8K can exceed device texture or memory limits. |

Three `WebGPURenderer` is the universal renderer: current Three documentation states that it automatically falls back to a WebGL 2 backend when WebGPU is unavailable. TSL compiles the material and post nodes to WGSL or GLSL for the active backend.

## Renderer Layer Inventory

| ID | Kind | Renderer | Content | Primitive count | Export mode | UI selector |
| --- | --- | --- | --- | --- | --- | --- |
| `desert-atmosphere` | background | WebGPU | shader, noise | medium | included | `[data-desert-atmosphere]` |
| `chrome-type` | product-foreground | WebGPU | text, geometry, shader | medium | included | `[data-infinite-chrome-output]` |
| `optical-flares` | product-foreground | WebGPU | geometry, shader | low | included | `[data-infinite-chrome-flares]` |
| `export-composite` | export-composite | WebGPU | composite | low | composited | `[data-infinite-chrome-output]` |

The 3D text is intentionally rasterized because the product is a rendered material artifact, not semantic page text. The controls and product identity remain accessible DOM text outside `canvasContent`.

## Render Pipeline Inventory

| Pass | Kind | Runs on | Output | Quality | Cache key | Invalidated by |
| --- | --- | --- | --- | --- | --- | --- |
| `font-geometry` | text-layout | main | intermediate | full | content, family, line mode, bevel, depth | Typography and Geometry controls |
| `environment-resource` | preprocess | main | intermediate | full | environment preset plus reflection texture identity | Environment controls redraw one retained procedural texture; an injected world bypasses generation |
| `material-nodes` | pixel-transform | GPU | intermediate | full | shader graph shape plus material role | Environment and Material uniforms update without graph rebuild unless mode changes |
| `scene-render` | rasterize | GPU | preview | preview | geometry, renderer backend | Geometry rebuild, material uniforms, camera, render scale |
| `optical-stack` | composite | GPU | preview | preview | post graph shape | Optics uniforms, scene render |
| `png-export` | export | export-only | export | export | canvas size, selected resolution, all product values | Export action |

### Interaction invalidation

- `control-drag` on horizon, mountain character, material, and optics targets updates stable node uniforms and invalidates `scene-render` plus `optical-stack`, but not `font-geometry`.
- `control-change` on content, family, line mode, bevel, depth, or geometry mode invalidates `font-geometry`, `scene-render`, and `optical-stack`.
- `viewport-drag` and `viewport-zoom` update camera or canvas transforms and must not rebuild font geometry or node graphs.
- `animation-frame` updates only time, subtle parallax, `scene-render`, and `optical-stack`.
- `export` renders the existing scene graph at the requested output size, then composites through the Toolcraft PNG helper.
- `host-background` is never an input to the reflection resource unless the consumer explicitly passes the same texture for both roles; reflection-only mode preserves the host scene background.

## Preset API

The package exposes serializable `InfiniteChromePreset` data and named presets. The playground writes the same shape into Toolcraft runtime values, but the renderer has no Toolcraft dependency.

The public React Three Fiber surface is layered so consumers can adopt exactly the part they need:

- `useInfiniteChromeEnvironment` creates or accepts an equirectangular reflection world independently from the visible camera backdrop.
- `InfiniteChromeEnvironment` applies the reflection world to the host scene and can render the environment, an arbitrary texture, a starscape, a solid color, or nothing behind the camera.
- `useInfiniteChromeMaterials` returns stable face and extrusion materials for arbitrary meshes.
- `InfiniteChromeMaterial` attaches one reusable Desert Chrome material role to any host mesh.
- `InfiniteChromeText` provides the authored beveled/extruded typography without owning a canvas, camera, lights, controls, or postprocessing.
- `InfiniteChromeLights` and `InfiniteChromePostprocessing` are optional scene layers.
- `InfiniteChromeScene` composes the default environment, lights, title, optics, and optional bounded camera orbit inside an existing R3F `Canvas`.
- `InfiniteChromeCanvas` is only a batteries-included convenience wrapper around those public primitives.

Capture is instance-scoped through a ref or callback. The legacy global capture getter remains for the existing playground adapter, but multiple library canvases do not contend for one module singleton when consumers use the public ref API.

The installable package ships generated declarations, treats React, React Three Fiber, and Three as peers, and includes examples for an existing Canvas, an arbitrary mesh, a reflection-only world with a separate visible backdrop, and the standalone convenience canvas.

## Verification tier

Verification tier: Tier 4

Reason: This is the first working product version, adds dependencies, implements a custom WebGPU/WebGL renderer, changes schema, persistence, export, acceptance, browser behavior, and performance coverage.

Run: dependency installation, `npm run ai:check`, unit and contract checks, `npm run verify:final`, targeted agent-browser interaction checks, an agent-browser performance checkpoint using the real stress fixture, and `npm run dev` for the final local URL.

Skip: video export, timeline coverage, layers coverage, and media lifecycle because those product capabilities are intentionally absent.

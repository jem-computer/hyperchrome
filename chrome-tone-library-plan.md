# Chrome Tone Library Plan

Verification tier: Tier 3

Reason: This adds a public material-palette model, two TSL lookup textures in the chrome shader, a new playground image picker and strength control, and visible material-output behavior without changing geometry, environment ownership, export architecture, timeline, or layers.

Run: `npm run ai:check`, focused tone/material/preset/adapter/library tests, typecheck, app and library builds, `npm run verify:quick`, and agent-browser checks for every tone tile, live strength changes, preserved reflection motion, and browser errors.

Skip: The full performance checkpoint is not required for this post-first-working feature. The tone mapper adds two tiny one-dimensional texture samples to the existing material pass; verify its directly touched material interaction live, but do not rerun the full viewport/export performance suite.

## Product behavior

1. Decode the supplied Photoshop v5 `.grd` as the color-data source and record the curated base/bevel pairings rather than estimating colors from the diagonal swatch screenshot.
2. Add a reusable `ChromeTonePreset` library with Physical plus Desert Chrome 01, Desert Chrome 02, Blue Sea, Pink Cloud, Blue / Red, 80s Silver, Gold, and Hot Sunset. Preserve source stop positions and midpoint shaping.
3. Keep the environment reflection physically responsible for the image structure. Sample the face ramp across the planar environment field and the bevel ramp across the reflected skybox direction, blend them by surface orientation, and expose Tone Strength to mix that authored treatment with the original reflected color.
4. Add a standalone Chrome Tone section using Toolcraft's built-in `imagePicker` and `slider`. Keep Material focused on physical response controls; no custom control, timeline, layers, media flow, or export action changes are needed.
5. Export the tone definitions and sampling utilities from the R3F library so external scenes can reuse or extend the same material vocabulary independently of the playground.

## Files and coverage

- Add `src/infinite-chrome/tones.ts` plus focused tone sampling and source-data tests.
- Extend `types.ts`, `presets.ts`, `material.ts`, and the public library entry.
- Extend `app-schema.ts`, the playground preset adapter, acceptance inventory, and material pipeline invalidation.
- Generate compact SVG swatches from the public tone data for the built-in image picker.
- Record the source mapping and decisions in the Toolcraft worklog and Akasha daily note, then commit the verified feature.

## Renderer Technique Decision Matrix

| Technique | Preview quality | Export parity | Workload | Decision |
| --- | --- | --- | --- | --- |
| TSL lookup textures in the existing WebGPU/WebGL material | Preserves surface normals and reflected environment motion | Uses the same material and post pipeline | Two retained 512 by 1 texture reads | Chosen |
| CSS or DOM gradients over the canvas | Flattens the material and cannot follow bevel normals | Would require a separate export compositor | Cheap but visually incorrect | Rejected |
| Per-preset baked environment textures | Preserves reflection but couples tone to one environment | Large asset and cache surface | Rebuilds or swaps full environment maps | Rejected |
| Separate ShaderMaterial implementation | Can reproduce the ramps | Splits from the existing physical/export pipeline | Duplicates material maintenance | Rejected |

## Renderer Layer Inventory

| Layer | Technique | Semantic role | Invalidation |
| --- | --- | --- | --- |
| Reflection world | Retained canvas texture | Lighting and reflected scene structure | Environment controls |
| Chrome Tone face and bevel ramps | Two retained one-dimensional GPU textures | Authored material coloration | Tone selection or custom map |
| Chrome material | Existing TSL physical node material | Geometry shading and reflection | Material uniforms, tone textures, camera |
| Optical stack | Existing TSL render pipeline | Bloom, halation, Black Mist, grain, vignette | Optics or rendered scene |
| Toolcraft swatches | Inline SVG data URIs | Tone choice preview only | Schema construction |

## Render Pipeline Inventory

1. The retained reflection texture supplies the environment and the physical reflection color.
2. The face ramp samples the planar reflection field; the bevel ramp samples reflected equirectangular Y; surface-normal weight selects the appropriate treatment.
3. Tone Strength blends the authored response toward the original physical material through a uniform, without rebuilding geometry or node materials.
4. The existing postprocessing pipeline consumes the final material pixels unchanged, so live preview and PNG export remain identical.

Cache keys remain the existing discrete face/extrusion material modes. Tone changes update two retained lookup textures and one uniform in place. Preview and export use the same TSL material graph; interaction invalidates the demand-driven R3F frame once.

## Rejected Renderer Alternatives

The CSS, baked-environment, and separate-shader alternatives were rejected because each breaks a product property the current renderer already guarantees: reflected environment coherence, arbitrary host backgrounds, one reusable material graph, or postprocessed export parity. Two tiny lookup textures add the source-authored color vocabulary without disturbing those boundaries.

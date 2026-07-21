# ChromeTone Environment Correction Plan

Verification tier: Tier 3

Reason: This removes an incorrect TSL material-color layer, restores the physical reflection graph, expands the existing Environment preset library with eight decoded ChromeTone palettes, and changes visible reflected-world output without changing geometry, export architecture, timeline, layers, persistence, or runtime surfaces.

Run: `npm run ai:check`, focused environment/material/preset/adapter/library tests, typecheck, application and library builds, `npm run verify:quick`, and agent-browser checks that each new Environment preset changes the reflected world while mountains, sun, sky, ground, and orbiting reflections remain visible.

Skip: The full performance checkpoint is not required for this post-first-working correctness pass. It deletes two material texture reads and reuses the existing retained 2048 by 1024 environment canvas update path; verify repeated preset changes keep the existing material and optical pipeline stable.

## Root cause

The decoded ChromeTone base ramps were applied after environment sampling as replacement material color. That preserved broad horizontal color bands but discarded the spatial detail carried by the reflection texture, including the mountain silhouette. The visible backdrop still contained mountains, proving the environment generator was correct and the regression lived in `material.ts`.

## Product behavior

1. Remove the standalone Chrome Tone section and Strength control. There is one Environment entity, and its preset picker owns the decoded ChromeTone choices alongside the existing High Noon, Golden Hour, Blue Shift, Storm Front, and Dusk Fade worlds.
2. Restore `material.ts` to the physical reflection response: front faces use the planar environment probe, bevels use the equirectangular reflected direction, and both sample the complete generated environment texture without a replacement LUT.
3. Preserve the eight decoded Photoshop base gradients as environment palette source data. Split each ramp at its authored dark/light horizon transition into editable Sky and Ground gradients, then let the existing environment generator add stars, sun, mountains, terrain, and atmosphere.
4. Keep existing mountain controls, Camera Plate separation, arbitrary host backdrops, copied presets, and postprocessed export behavior unchanged.
5. Remove the incorrect public material tone fields and lookup-texture helpers. Export the ChromeTone palette data as environment-preset source material instead.

## Control Section Inventory

- Environment: `scene.preset`, `scene.skyGradient`, `scene.groundGradient`, `scene.paletteMode`, `scene.horizon`, and `scene.ambientIntensity`. The visual picker now includes thirteen complete reflected worlds.
- Mountain Range: unchanged; continues to edit the mountains generated inside every selected world.
- Material: unchanged physical controls only; no palette or tone ownership.
- No custom controls, timeline, layers, media flow, settings-transfer policy, or export actions change.

## Files and coverage

- Refactor `src/infinite-chrome/tones.ts` into pure ChromeTone environment-palette data and gradient conversion utilities.
- Extend `src/infinite-chrome/presets.ts` with eight complete environment presets and restore `src/infinite-chrome/material.ts` plus public preset types/defaults to physical chrome.
- Move the generated ChromeTone thumbnails into the existing Environment picker in `src/app/app-schema.ts`; remove material tone adapter, acceptance, and performance mappings.
- Update focused tone, preset, material, library, adapter, and environment tests; add a regression assertion that the material graph samples the reflection texture directly without tone LUTs.
- Update README, source study, Toolcraft worklog, and Akasha daily capture, then commit the verified correction.

## Renderer Technique Decision Matrix

| Technique | Reflection detail | Palette fidelity | Decision |
| --- | --- | --- | --- |
| Palette the generated environment canvas, then reflect it physically | Preserves mountains, sun, terrain, and camera motion | Uses decoded source stops | Chosen |
| Replace sampled material color with a one-dimensional LUT | Loses environment spatial detail | Preserves bands only | Rejected |
| Overlay a screen-space gradient | Unrelated to surface normals or reflection direction | Visually flat | Rejected |

## Render Pipeline Inventory

1. `scene.preset` dispatches the selected Sky, Ground, horizon, mountain, and ambient settings through Toolcraft state.
2. The retained environment canvas redraws one complete world and updates the existing equirectangular reflection texture.
3. The physical TSL material samples that full texture through planar front-face and reflected bevel coordinates.
4. The unchanged optical stack and PNG readback consume the resulting scene pixels.

The environment canvas is the only palette-dependent cache. Preset selection invalidates environment redraw and scene render; it does not rebuild text geometry, node materials, postprocessing, or export infrastructure.

# Fable typography and surface study

Fable is a reference input, not a runtime to clone. Its useful behavior is the locally bundled display-face set and the `normalNode` ripple in `src/chrome/chrome-material.ts`; its visible palette, composition, and heavier optical defaults are intentionally not carried over.

## Product decisions

- Keep Infinite Chrome's environment-driven reflection as the only color source. Surface texture perturbs the reflected direction through a procedural object-space normal field; it never paints a gradient or color layer onto the letters.
- Add six outline-safe display faces from the sibling Fable project alongside the three existing cuts: Alfa Slab One, Ultra, Archivo Black, Titan One, Bungee, and Audiowide. Convert the local TTF sources to bundled Three typeface JSON so the reusable library remains synchronous and self-contained.
- Add a separate `Surface` section because the existing `Material` section already owns the physical face/extrusion response. `Surface` contains a built-in select for `Polished`, `Hand-polished`, `Brushed`, and `Weathered`, plus live `Amount` and `Scale` sliders hidden for `Polished`.
- Default to `Hand-polished` at a restrained amount. One low-octave TSL noise-gradient normal pass changes anisotropy by mode, so the desert horizon and mountain silhouettes remain recognizable while reflections gain wobble, fine brushing, or shallow dings.
- Keep the public preset backwards-compatible by making the new material fields optional at the type boundary and resolving absent values to the shipped defaults.
- Preserve the existing no-timeline, no-layers, localStorage, PNG export, and camera-plate behavior. Preview and export share the same materials, so texture survives export automatically.

## Control inventory

- Product need: choose a locally bundled outline face. Value model: finite string enum. Built-ins checked: `fontPicker`, `select`. Best fit: `select`, because the current FontPicker catalog exposes arbitrary web fonts that the synchronous Three text geometry cannot outline; the select guarantees every visible choice is bundled and renderable. Target: `type.family`. Observable: glyph silhouette and fitted chrome geometry change.
- Product need: choose metal wear character. Value model: finite mode. Best fit: `select`. Target: `material.surfaceMode`. Observable: reflected environment bands bend differently while their palette remains unchanged.
- Product need: tune normal perturbation strength and frequency. Value model: bounded continuous numbers. Best fit: `slider`. Targets: `material.surfaceAmount` and `material.surfaceScale`. Observable: live reflection breakup changes without geometry regeneration.

## Implementation plan

1. Generate basic-Latin Three typeface JSON assets from the six local Fable fonts and add their OFL/Apache notices.
2. Extend `src/infinite-chrome/types.ts`, `presets.ts`, `scene.tsx`, and typography helpers so every bundled face is selectable, fitted, and exported through the reusable scene.
3. Extend `src/infinite-chrome/material.ts` with a stable procedural `normalNode`; update only retained uniforms when surface controls move.
4. Add the new Surface controls and runtime mappings in `src/app/app-schema.ts` and `src/app/infinite-chrome-playground.tsx`; update the section inventory, renderer pipeline, acceptance rows, and focused tests.
5. Record the Fable reference and renderer decision in `docs/toolcraft/agent-worklog.md`, then verify the controls and visible output in the live playground.

## Verification

Verification tier: Tier 3

Reason: this changes reusable font geometry, the physical material graph, schema controls, and the pixels produced by both preview and PNG export.

Run: `npm run ai:check`, focused Vitest coverage for typography/material/presets/playground/schema/performance, `npm run typecheck`, `npm run build`, `npm run verify:quick`, live browser checks for every new font and surface mode, live slider output changes, reset behavior, persistence fallback, and a targeted surface-control responsiveness check.

Skip: the full performance checkpoint is not required for this post-first-working feature pass; the new surface graph has fixed shader cost and no animation or export-size change. Record that skip in the worklog.

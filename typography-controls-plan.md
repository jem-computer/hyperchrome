# Typography Controls Implementation Plan

Verification tier: Tier 3
Reason: Tracking changes generated glyph geometry and line height changes stacked layout plus one-point-perspective deformation, so this touches the schema, reusable preset, renderer cache, and live WebGPU canvas.
Run: `npm run ai:check`, focused typography/preset/adapter tests, `npm run verify:quick`, app and library builds, then real-browser slider checks for visible live changes and stable canvas framing.
Skip: The full performance checkpoint is not required for this post-first-working feature pass; run only the targeted tracking and line-height workload checks because those sliders rebuild text geometry.

## Product Decision

- Add stepped-continuous `Tracking` and `Line Height` sliders to the existing `Typography` section. `Line Height` is visible only for stacked titles.
- Keep `Cut` as the bundled Three.js outline selector. The built-in Toolcraft `fontPicker` was checked, but it exposes CSS/Google font ids plus weight, size, case, color, and opacity; those values cannot produce the bundled `TextGeometry` outlines used by this physical chrome library. Replacing the cut selector with that control would imply font fidelity the renderer cannot provide, so this pass uses the built-in numeric sliders that directly represent the two requested mesh metrics.
- Store both values in `InfiniteChromePreset.type` so copied presets, imported settings, preview, and export share the same result.

## Implementation

1. Extend `src/infinite-chrome/types.ts` and `presets.ts` with numeric tracking and line-height defaults.
2. Add a small `src/infinite-chrome/typography.ts` helper that clones Three font advance widths for real tracking and resolves stacked baseline offsets from line height.
3. Wire the helpers into `scene.tsx` before `TextGeometry` construction and into the one-point-perspective line offset.
4. Add schema controls and adapter mappings in `src/app/app-schema.ts` and `src/app/infinite-chrome-playground.tsx`.
5. Update acceptance inventory and renderer pipeline invalidation/workload metadata.
6. Add focused unit tests and record the decision plus verification in `docs/toolcraft/agent-worklog.md`.

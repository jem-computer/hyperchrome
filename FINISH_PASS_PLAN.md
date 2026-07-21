# Infinite Chrome Finish Pass

Verification tier: Tier 3
Reason: This pass changes the generated environment texture, TSL material response, camera-visible background composition, responsive 3D lockup fitting, schema behavior, and control defaults.
Run: `npm run ai:check`, targeted Vitest coverage, `npm run verify:quick`, focused live-browser acceptance for every changed control and aspect-ratio behavior, then targeted renderer responsiveness checks for gradient/mountain sliders and canvas resizing.
Skip: The full performance checkpoint is not required because this is a post-first-working feature/bug pass and the user did not report a new performance regression.

## Behavior Decisions

- Environment mode comes before its gradients. `Unified` uses one environment gradient and hides Ground; `Split` exposes separate Sky and Ground gradients.
- The camera-visible environment is one shared full-bleed layer in the playground. The R3F preview stays transparent over it, while the same environment texture still drives reflections and the export capture still renders its own backdrop.
- Mountain modes use deterministic ridge profiles with visibly different silhouettes. Ridge Sharpness changes the profile itself and its finishing blur, rather than only applying a sub-two-pixel blur.
- Face Reflection modes have distinct meanings: Mirror prioritizes the planar environment reflection, Coat prioritizes the physical reflection with clearcoat, and Mixed balances both. Clearcoat is hidden in Mirror mode; Spectral Tint remains available and produces a restrained but visible chromatic shift.
- Text is centered on the actual composition and uniformly fitted to both width and height with safe margins for bevel and extrusion at every aspect ratio.
- Bevel Segments defaults to 1. Optics defaults become Bloom 0.1, Halation 0.1, Black Mist 0.25, and VHS Grain 0.2.

## Implementation

1. Replace the sine-only mountain profile in `src/infinite-chrome/environment.ts` with seeded value-noise/fBm ridge functions, shape-specific profile transforms, and a strong sharpness mapping. Add deterministic unit coverage for shape distinction and endpoint sensitivity.
2. Convert face-mode selection and spectral response in `src/infinite-chrome/material.ts` to live TSL uniforms, update them in place, and keep bundle recreation only for texture/extrusion topology changes. Add material tests that prove all exposed values reach distinct shader/material state.
3. Reorder/condition Environment controls, add explanatory descriptions, and update requested defaults in `src/app/app-schema.ts` and `src/infinite-chrome/presets.ts`. Align acceptance inventories and fixtures.
4. Switch the playground preview to the shared external backdrop, remove the duplicated in-canvas preview treatment, and verify exports continue to include the postprocessed environment when requested.
5. Center and fit the text lockup responsively in `src/infinite-chrome/scene.tsx`/`typography.ts`, including single-line and stacked geometry, square and wide canvases, and one-point extrusion bounds.
6. Update focused browser/acceptance tests, the renderer pipeline inventory where cache/invalidation semantics changed, and `docs/toolcraft/agent-worklog.md` with root causes and verification evidence.

## Browser Acceptance

- At 1:1, both single-line and stacked text remain fully inside the composition and centered.
- Split/Unified switching produces no contrast seam at the composition boundary; Ground controls disappear in Unified and return with their prior value in Split.
- Ridge Sharpness endpoints and every mountain shape produce visibly distinct mountain silhouettes.
- Mirror, Coat, and Mixed produce distinct face reflections; Clearcoat visibly changes Coat/Mixed output; Spectral Tint visibly changes output; inactive Clearcoat is hidden in Mirror.
- Reset produces the requested bevel and optics defaults.
- Console errors remain empty, canvas zoom/offset remain stable, and PNG export still contains the postprocessed output.

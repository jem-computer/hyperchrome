# Infinite Chrome Performance Pass

Verification tier: Tier 3
Reason: This pass changes WebGPU renderer lifetime, post-processing invalidation, preview render scale, and GPU resource ownership. The user explicitly reported slowness and high Chrome memory use, so it also triggers the full performance checkpoint.
Run: `npm run ai:check`, focused unit tests, `npm run verify:quick`, targeted browser acceptance, targeted browser performance measurements, and `npm run verify:perf`.
Skip: `npm install` because dependencies and the lockfile are unchanged. `npm run verify:final` is reserved for final product delivery rather than this focused post-delivery optimization pass.

## Product and quality decisions

- Keep the current default look, 2048 by 1024 environment detail, full export resolution, material modes, optics controls, and bounded 3D orbit.
- Make the static lockup render only when state, camera, or export dimensions change. Orbit damping will keep invalidating frames until it settles.
- Treat Bloom, Black Mist, and Halation as separate artistic controls backed by one shared highlight pyramid, so the look remains independently tunable without paying for three full blur chains.
- Make environment textures and continuous material controls update stable GPU resources instead of replacing textures and shader graphs during slider drags.
- Use Toolcraft's selected Resolution Scale for the live preview instead of silently forcing browser device pixel ratio. Export continues to render at the explicitly selected export dimensions.

## Implementation

1. Add focused performance regression coverage that records canvas backing pixels, repeated optics interaction cost, and renderer resource stability.
2. Refactor the post stack into one long-lived pipeline with uniform-driven strengths, one owned bloom pyramid, and explicit child disposal.
3. Switch the Canvas to demand rendering, connect orbit changes to invalidation, and wire `canvas.renderScale` through to R3F.
4. Reuse one generated desert texture for reflection and visible environment display, redraw it in place for scene controls, and retain a separate texture only for Starscape or an injected plate.
5. Keep material objects stable for continuous roughness, clearcoat, spectral tint, and extrusion-color edits; rebuild only when a discrete face or extrusion mode changes.
6. Update the renderer pipeline inventory, animation intent, and worklog so they describe the implemented invalidation and resource model.
7. Run focused tests, quick verification, live browser comparison, and the full performance checkpoint; document any unrelated pre-existing gate failures precisely.

# Atmosphere Cleanup Plan

Verification tier: Tier 3
Reason: This removes one persisted schema control and preset field, and changes the generated environment texture plus Three scene atmosphere.
Run: Focused preset/adapter/texture tests, `npm run typecheck`, `npm run build`, `npm run verify:quick`, and live in-app browser checks across every environment preset.
Skip: Full performance checkpoint; this post-first-working edit removes renderer work and does not add a new workload, viewport, or export path.

## Product decision

- Remove Fog from the Environment section, preset settings, reusable library preset type, app adapter, renderer cache keys, and acceptance/performance inventories.
- Remove both fog implementations: the generated environment haze and Three scene depth fog.
- Remove the unconditional bright horizon-glow band that remains visible even when Fog is zero.
- Move the surviving edge-softness parameter into Mountain Range as Ridge Sharpness because it now affects only mountain silhouettes.
- Preserve Horizon, Horizon Sharpness, sky/ground palettes, mountain ranges, ambient light, persistence, settings transfer, exports, timeline policy, and layer policy.
- Existing imported settings that contain `scene.fogDensity` may carry an ignored extra field; the product no longer reads, renders, or exports it.

## Implementation

1. Delete `scene.fogDensity` from `InfiniteChromePreset`, all environment presets, and the default preset.
2. Remove the Fog schema control and app-state adapter mapping; update the Environment section inventory.
3. Delete the texture haze pass, Three `FogExp2` assignment, and unconditional horizon-glow pass; relabel and regroup the remaining ridge-edge control.
4. Remove fog from renderer pipeline inputs/cache invalidation and environment memo keys.
5. Replace preset fog tests with assertions that presets expose no fog setting and add source-level coverage that the environment generator has no fog or horizon-glow pass.
6. Record the visual decision and verification in `docs/toolcraft/agent-worklog.md`.

## Browser acceptance

- Switch through High Noon, Golden Hour, Blue Shift, Storm Front, and Dusk Fade using the real preset controls.
- Confirm Fog is absent from the Environment section.
- Confirm the backdrop and chrome reflection no longer show a uniform luminous horizon seam.
- Confirm the actual horizon position, mountains, sky/ground palette break, and reflections remain intact.

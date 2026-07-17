# Inset Bevel Implementation Plan

Verification tier: Tier 3

## Product decision

- Add `geometry.bevelProfile` to the existing title-volume entity in the Geometry section.
- Use the built-in full-width segmented control with `Outset` and `Inset`; no custom control is needed.
- Default the playground and authored preset to `inset`, while direct library presets that omit the new optional field retain the legacy `outset` behavior.
- Keep the existing Bevel width and Bevel Segments controls. The profile chooses the legacy full-volume bevel or the front-face-only recessed construction.
- Keep the current Toolcraft persistence, settings transfer, copy preset, PNG export, renderer, timeline policy, and layer policy unchanged.
- Define `Inset` as a front-face-only recessed chamfer: the original glyph outline and the full extrusion body stay fixed while the reflective face cap moves behind the front rim.

## Implementation

1. Extend `InfiniteChromePreset` and the default preset with the bevel profile.
2. Map `geometry.bevelProfile` from Toolcraft state into the reusable library preset.
3. Add the segmented control to `src/app/app-schema.ts` and add its target to the Geometry control-section inventory.
4. Build inset geometry from an unchanged open-front extrusion body plus a shallow positive-bevel face shell. Remove the body's front cap, retain only the shell's front cap and front bevel layers, and assign the entire shell to the face chrome material.
5. Apply one-point perspective to the body only, then merge the body and face shell while preserving face/extrusion material groups. The front rim and recessed cap must remain anchored when the vanishing point moves.
6. Add the target to the renderer pipeline geometry cache and invalidation inventory.
7. Add unit coverage for front-cap removal, face-material grouping, depth clamping, preset mapping, default behavior, and tail-only perspective compatibility.
8. Record the implementation and verification in `docs/toolcraft/agent-worklog.md`.

## Verification

- Run focused geometry, preset, and playground tests.
- Run `npm run build` for the app and embeddable library.
- Run `npm run verify:quick`; record any known unrelated product-conversion failures precisely.
- In the live browser, switch Outset/Inset through the real segmented control, orbit the camera, and verify the inset face changes while the body silhouette, extrusion convergence, and camera framing remain stable.

The full performance checkpoint is not required for this post-first-working non-performance feature. The profile changes only the existing text-geometry regeneration path, so focused geometry tests and live browser responsiveness are the relevant targeted checks.

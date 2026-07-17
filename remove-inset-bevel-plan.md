# Remove Inset Bevel Plan

Verification tier: Tier 3

Reason: This removes a visible geometry mode, its serialized preset field, and a custom text-topology branch while keeping the normal Three text bevel and the rest of the renderer unchanged.

Run: `npm run ai:check`, focused preset/adapter/geometry/library tests, `npm run verify:quick`, app and library builds, and a focused browser check that Geometry no longer exposes Bevel Profile and the default title renders through the standard bevel path.

Skip: The full performance checkpoint is not required for this post-first-working removal; deleting a geometry branch and one control reduces code and cannot increase the declared workload. Export, environment, material, and optics browser checks are unchanged.

## Changes

1. Remove `geometry.bevelProfile` from the public preset type and defaults. Older imported settings may retain the unused key in storage, but the adapter will ignore it and the renderer will always use the standard bevel.
2. Remove the Bevel Profile segmented control from Geometry and update the Control Section Inventory, acceptance targets, and render-pipeline invalidation/cache keys.
3. Delete the inset-only geometry construction, filtering, merge helpers, imports, and regression tests. Keep one-point perspective and the standard `TextGeometry` bevel path.
4. Replace inset-specific tests with assertions that the adapter drops legacy `geometry.bevelProfile` and the public preset no longer exports it.
5. Record the product decision and verification evidence in the Toolcraft worklog and Akasha daily note, then commit the removal.

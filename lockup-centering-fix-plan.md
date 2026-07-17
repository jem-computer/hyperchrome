# Lockup Centering Fix Plan

Verification tier: Tier 3
Reason: The change aligns the WebGL title transform with the camera orbit target, affecting renderer composition and every live/exported view without changing schema state or workload.
Run: `npm run ai:check`, focused typography tests, app and library builds, `npm run verify:quick`, then inspect the default and bounded-orbit views in the in-app browser.
Skip: The full performance checkpoint is not required because this post-first-working correction changes one stable transform and does not add rendering work, resources, animation, or high-frequency invalidation.

1. Define one reusable horizontal lockup center in the typography layout module and expose a pure lockup-position resolver.
2. Use that shared center for both the title group and the orbit target so the geometry center and camera optical axis cannot drift apart again.
3. Add focused regression coverage for single-line and stacked lockup positions.
4. Record the renderer decision and verification evidence in the Toolcraft worklog.
5. Verify the title is centered in the live authored frame at rest and remains anchored while the camera orbits within its existing bounds.

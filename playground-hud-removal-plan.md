# Playground HUD Removal

Verification tier: Tier 1
Reason: This removes two app-authored presentation bands from the playground canvas without changing schema state, renderer pixels, controls, exports, or runtime layout mechanics.
Run: Focused source test, production build, and one real-browser visual check at the current playground URL.
Skip: `npm run verify:quick` and performance checks because the renderer workload and runtime state shape are unchanged; the existing broader gates were already run during the immediately preceding performance pass.

## Decision

- Remove the `INFINITE CHROME / REALTIME MATERIALS FOR THREE.JS` masthead and the `ONE WORLD. ONE HORIZON. INFINITE REFLECTION. / WEBGPU / LIVE` footer from `InfiniteChromePlayground`.
- Keep the actual Toolcraft canvas, renderer, controls, toolbar, and export behavior unchanged.
- Reserve this brand framing for a future marketing or documentation surface, where it can function as site chrome instead of appearing inside the authored lockup.
- Add a focused regression assertion that these marketing strings are absent from the playground renderer.
- Update the Toolcraft worklog, verify the clean canvas in the in-app browser, then stage and commit the complete repository as the user explicitly requested.

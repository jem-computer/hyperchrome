# PNG Postprocessing Export Fix Plan

Verification tier: Tier 3
Reason: The PNG capture path reads WebGPU/WebGL product pixels before the submitted postprocessing pass is guaranteed complete, so this changes renderer/export synchronization without changing the schema or visual pipeline.
Run: `npm run ai:check`, focused capture tests, app and library builds, `npm run verify:quick`, then a real 4K PNG export from the live playground with deliberately strong Halation, Black Mist, VHS Grain, and Vignette values.
Skip: The full performance checkpoint is not required for this post-first-working correctness repair. Record a targeted real-export duration because the export path itself changes.

## Implementation

1. Render the existing TSL optical pipeline into an explicit export-only GPU target instead of reading the browser's transient presentation canvas.
2. Read that target through Three's asynchronous backend API, normalize WebGPU row padding and WebGL row orientation, and composite those completed pixels into Toolcraft's PNG export canvas.
3. Cover WebGPU padded/tight rows and WebGL fallback orientation with focused unit tests.
4. Update the Toolcraft decision trail with the reproduced failure, root cause, implementation boundary, and verification evidence.
5. Export the same extreme-optics scene through the real sticky action, inspect the downloaded pixels, measure completion time, and commit the verified repair.

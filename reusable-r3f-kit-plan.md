# Reusable R3F Kit Plan

Verification tier: Tier 4

Reason: This pass changes the public library architecture, package output, renderer composition boundary, capture ownership, and consumer verification while preserving the existing Toolcraft playground.

Run: `npm run ai:check`, focused library tests, `npm run verify:quick`, package build and consumer fixture checks, targeted browser acceptance for the existing playground and an inside-Canvas consumer, a browser performance checkpoint for the first reusable library version, `npm run verify:final`, and `npm run dev`.

Skip: Timeline, layers, media upload, and video export remain outside this static material-kit scope. No Toolcraft runtime files change.

## Product boundary

The reusable product is a composable React Three Fiber kit. The playground remains one consumer and must not be the only supported integration shape.

## Public API work

1. Split the current internal scene into public inside-Canvas primitives: environment resources, environment application/backdrop, material hook/component, typography, lights, postprocessing, bounded orbit, and a convenience scene composition.
2. Keep `InfiniteChromeCanvas` as an optional wrapper that creates a WebGPU-first R3F Canvas and composes the public scene primitives.
3. Make capture instance-scoped through an imperative ref/callback while retaining the existing global getter only as a backwards-compatible playground bridge.
4. Preserve reflection-world versus visible-backdrop independence for arbitrary host backgrounds and reflection-only use.

## Package work

1. Add publishable package metadata and move React, React Three Fiber, and Three to peer dependencies while retaining local development dependencies.
2. Emit declaration files into `dist/lib`, point package exports at built artifacts, and keep peer libraries external.
3. Add consumer documentation for standalone Canvas, existing Canvas, arbitrary mesh material, reflection-only environment, separate camera plate, and SSR/client boundaries.

## Playground and verification work

1. Rebuild the current playground renderer as a consumer of the public components without changing its controls, authored output, or postprocessed PNG path.
2. Add focused unit/source tests for the public export surface, stable material lifecycle, environment ownership/disposal, capture isolation, and package metadata.
3. Add a consumer build fixture that imports the built package and typechecks an ordinary R3F Canvas integration.
4. Add a browser-only library showcase route or test harness that proves an arbitrary mesh can receive the material, the reflection world can remain active with its visual backdrop hidden, and the existing playground still renders and exports correctly.
5. Update the Toolcraft worklog with the architectural correction, exact verification evidence, skipped checks, and remaining risks; append the durable project decision to Akasha after verification.

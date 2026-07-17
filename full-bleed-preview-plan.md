# Full-Bleed Environment Preview Plan

Verification tier: Tier 3
Reason: This changes the custom renderer's visible canvas composition while preserving Toolcraft sizing, render scale, and export semantics.
Run: `npm run ai:check`, focused Vitest coverage, `npm run verify:quick`, app and library builds, then focused in-app browser checks at fit and 100% zoom with Background Include both on and off.
Skip: The full performance checkpoint is not required for this post-first-working visual pass; the new backdrop is a single 2D draw on environment or viewport changes and does not add another WebGL renderer or animation loop.

1. Keep `editable-output`, the 1280 by 800 authored frame, Toolcraft zoom/pan, Resolution Scale, and PNG dimensions unchanged.
2. Move ownership of the generated reflection/backdrop texture to `InfiniteChromePlayground` so the R3F renderer and preview bleed share one environment source rather than allocating a second environment texture.
3. Add a lightweight app-specific viewport backdrop that extends the shared camera plate behind the zoomable output frame and disappears when Background Include is off.
4. Keep `InfiniteChromeCanvas` embeddable behavior unchanged: direct library consumers still receive the normal in-canvas camera plate unless they explicitly opt into an externally composited preview backdrop.
5. Make the in-canvas plate screen-facing so it aligns with the viewport extension at any bounded camera orbit, and apply the vignette once across the full editor viewport. PNG capture restores the authored in-canvas vignette so exported pixels remain self-contained and match the selected canvas aspect ratio.
6. Add focused tests for texture sharing, external-preview wiring, background-toggle behavior, and capture-time backdrop restoration; record the decision and browser evidence in `docs/toolcraft/agent-worklog.md`.

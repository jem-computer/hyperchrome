# Infinite Chrome Implementation Plan

1. Add Three, React Three Fiber, and their required types to the pinned Toolcraft starter, keeping the Toolcraft runtime untouched.
2. Define the serializable public preset model and named desert-chrome palettes under `src/app/infinite-chrome`, then map Toolcraft runtime values into that model.
3. Implement the reusable R3F material and scene components with `three/webgpu`, TSL node materials, generated TextGeometry, one-point extrusion deformation, physical lights, and Three's node-based RenderPipeline.
4. Replace the starter schema with the Typography, Environment, Geometry, Material, Optics, Background, Image Export, and sticky action sections. Enable editable output sizing, render scale, persistence, settings transfer, and no layers or timeline.
5. Compose the renderer only through `ToolcraftApp canvasContent`, implement Copy Preset and Toolcraft PNG export, and theme the shell toward DiffUI Option D without editing `src/toolcraft` internals.
6. Replace starter readiness, acceptance rows, renderer technique, render pipeline, performance scenarios, and browser checks with product-specific coverage for live controls, persistence, export bytes, viewport stability, and heavy rendering.
7. Run the Tier 4 gate, inspect and tune the running app in the in-app browser, record visual and performance evidence in the worklog, and leave the verified development URL running.

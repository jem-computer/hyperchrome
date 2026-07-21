# Implementation Worklog

This file records product decisions and the evidence behind them. Keep it short, factual, and current. Update it after schema, renderer, timeline, layer, export, performance, or acceptance decisions.

## Status

Mode: product

Infinite Chrome is a single-artifact WebGPU-first material playground and an embeddable R3F library surface.

## Decision Trail

### Iteration 18: Bundled display typefaces and procedural surface wear

- Request: Inspect Fable's sibling implementation, retain its broader display-font range, and add subtle metal distortion, brushing, scratches, or dings without weakening Infinite Chrome's environment-driven reflections.
- Task type: Tier 3 public R3F library, TSL material graph, text geometry, Toolcraft schema, acceptance, and renderer-performance inventory change.
- User-visible result: Typeface now offers Monumental Serif, Alfa Slab One, Ultra, Archivo Black, Titan One, Bungee, Audiowide, Wide Display, and Condensed Sans. A separate Surface section offers Polished, Hand-polished, Brushed, and Weathered finishes with Amount and Scale controls; the finishes bend the reflected environment instead of overlaying a color or fake gradient.
- Source/reference checked: The sibling `infinite-chrome-fable` implementation and live built preview, its six bundled TTFs, Fable's `MeshStandardNodeMaterial.normalNode` noise field, the current Infinite Chrome physical reflection graph, reusable package boundary, and font-license metadata.
- Reference inputs: User request, Fable's Font and Ripple controls, and its live preview at a temporary local URL.
- Docs/contracts read: `workflow.md`; brainstorming, writing-plans, Toolcraft browser, and in-app browser skills; reference study; runtime boundary; assembly workflow; schema reference; acceptance; decision contract; control selection; layout; component rules; renderer technique; and both performance contracts.
- Contract rules applied: `controls-product-coverage`, `controls-layout-heuristics`, `renderer-technique-inventory`, `acceptance-product-observable`, `performance-coverage-levels`, `persistence-policy-explicit`, and `workflow-required`.
- Decision: Convert the six permissively licensed Fable TTFs into compact local Three typeface JSON alongside the existing three outlines, publish one typed catalog, and perturb the face's view normal with a bounded two-octave procedural gradient. Keep surface settings optional at the serialized library boundary so earlier host presets remain valid, and update stable uniforms rather than rebuilding materials during live edits.
- Alternatives rejected: A color-gradient surface layer would replace the mountains and other spatial reflection detail. Runtime TTF parsing or remote web-font loading would make the synchronous embeddable component unreliable. Image normal maps would add asset-loading and UV requirements to arbitrary host meshes. Exposing Toolcraft's unrestricted web-font picker would promise fonts the Three geometry pipeline cannot outline.
- State/output mapping: `type.family` resolves one of nine bundled outline fonts and rebuilds fitted text geometry; `material.surfaceMode` selects a procedural frequency profile; Amount and Scale update stable shader uniforms; and the unchanged environment texture remains the source sampled by the physical face material.
- Files changed: Public typeface catalog and converted assets, font-license notices, material surface profiles and TSL normal graph, scene font resolution, Toolcraft schema and preset adapter, acceptance/performance inventories, focused tests, README, `fable-surface-fonts-plan.md`, and this worklog.
- Verification: `npm run ai:check`, 45 focused typeface, geometry, material, preset, adapter, and public-library tests, full TypeScript checking, and application plus embeddable-library production builds passed. In the controlled browser, all nine typeface options were present; Bungee and Audiowide rebuilt fitted title geometry; Polished, Hand-polished, Brushed, and Weathered each rendered successfully; Amount and Scale advanced the retained renderer; Surface reset restored Hand-polished at 0.14 and Scale 1; and continuous surface changes left the material pipeline-build count at 2 with no console errors. `npm run verify:quick` passed the workflow skills check, Toolcraft docs and source integrity, all 12 localhost-port checks, and 264 source/product tests before the same 37 starter-era schema, acceptance, and performance expectations failed.
- Skipped checks: The full performance checkpoint is not required for this post-first-working feature because all non-polished modes run the same fixed two-octave node graph, controls mutate stable uniforms, and the pass does not increase render target resolution or add a frame loop. Targeted live surface interactions still cover the touched workload.
- Risks: The bundled outline conversions intentionally contain the Latin character range used by the source fonts rather than every upstream glyph. Surface distortion must remain restrained because large Amount values can make a reflection look liquid instead of worn metal.

### Iteration 17: Remove legacy environment presets

- Request: Remove the old environment presets so the Environment picker contains only the new ChromeTone color chips.
- Task type: Tier 3 public environment library, schema picker, persisted-state recovery, renderer cleanup, and static-asset removal.
- User-visible result: Environment Presets now shows exactly Desert Chrome 01, Desert Chrome 02, Blue Sea, Pink Cloud, Blue / Red, 80s, Gold, and Hot Sunset. High Noon, Golden Hour, Blue Shift, Storm Front, and Dusk Fade are gone, and Desert Chrome 01 is the coherent default for fresh state, reset, the reusable library, and removed legacy ids.
- Source/reference checked: The live Environment picker at `http://localhost:3002/`, public environment registry, Toolcraft schema defaults and persistence boundary, retained environment renderer branches, and the five static WebP thumbnails.
- Reference inputs: User request and the live persisted 80s Chrome scene.
- Docs/contracts read: `workflow.md`; brainstorming, writing-plans, Toolcraft browser, and in-app browser skills; control selection; layout; schema reference; component rules; and acceptance testing.
- Contract rules applied: `controls-product-coverage`, `controls-layout-heuristics`, `renderer-technique-inventory`, `acceptance-product-observable`, `persistence-policy-explicit`, `performance-coverage-levels`, and `workflow-required`.
- Decision: Make the eight decoded ChromeTone ramps the complete public environment registry, derive every fresh/reset default from Desert Chrome 01, normalize unknown ids at both the Toolcraft adapter and mounted state boundary, and delete branches and assets that existed only for the five legacy worlds.
- Alternatives rejected: Hiding old chips while retaining public presets would leave two contradictory environment libraries. Bumping the persistence version would discard unrelated user edits. Keeping legacy ids as aliases would continue to expose unsupported worlds through the reusable API and copied settings.
- State/output mapping: `scene.preset` accepts one of eight current ids; selecting a chip applies its complete reflected-world settings; section reset selects Desert Chrome 01; a removed persisted id is replaced with Desert Chrome 01 and its environment settings before product output settles; and the physical material continues to sample the same retained environment texture.
- Files changed: Public preset registry/defaults and tests, Toolcraft schema and adapter tests, environment renderer cleanup, five removed WebP thumbnails, `remove-legacy-environments-plan.md`, and this worklog.
- Verification: `npm run ai:check`, 29 focused preset/environment/adapter tests, full TypeScript checking, and app plus embeddable-library production builds passed. In the controlled browser, the picker exposed exactly eight current chips and zero instances of all five legacy choices; selecting Desert Chrome 01 advanced render frames from 2 to 4; Environment reset selected Desert Chrome 01; and the original 80s Chrome selection was restored, advancing render frames to 10 with no console errors. `npm run verify:quick` passed workflow skills, Toolcraft docs/integrity, all 12 localhost-port checks, and 264 source/product tests before the same 37 starter-era schema, acceptance, and performance expectations failed.
- Skipped checks: The full performance checkpoint is not required for this post-first-working non-performance edit because the pass removes five options, five static assets, one renderer condition, and one tint pass without increasing resolution, shader work, or interaction workload.
- Risks: Risk: Historical settings files can still contain removed ids, but import and persisted state recover to Desert Chrome 01 rather than rendering an unlisted state. Historical worklog and plan prose still names the removed worlds as prior evidence, not as current product options.

### Iteration 16: Environment, material, and composition finish pass

- Request: Make the mountain controls visibly meaningful, clarify and repair the face material modes, use restrained optics defaults, keep every title inside its composition, make Unified/Split mean one versus two environment gradients, and remove the contrast mismatch outside the authored frame.
- Task type: Tier 3 environment texture, live TSL material, responsive composition, schema behavior, and full-bleed preview correction.
- User-visible result: Serrated Peaks, Eroded Ridges, Soft Dunes, and Mesa Steps now have distinct mountain silhouettes; Ridge Sharpness changes both ridge structure and finishing softness; Mirror, Coat, and Mixed have clearly different reflection responses with explanatory help; Clearcoat is shown only where it has an effect; Spectral Tint responds live; square and portrait lockups fit inside the frame; Unified exposes one world gradient while Split exposes Sky and Ground; and the full-bleed preview uses the same current environment as the authored frame.
- Source/reference checked: The user's persisted 1:1 Pink Cloud scene at `http://localhost:3002/`, the procedural environment canvas, retained reflection texture, TSL physical material graph, text geometry bounds, Toolcraft external preview bleed, schema conditional-visibility contract, and all current environment presets.
- Reference inputs: The user's spoken control audit and the live playground state left open for reproduction.
- Docs/contracts read: `workflow.md`; brainstorming, systematic-debugging, writing-plans, and browser skills; runtime boundary; control selection; layout; setup/export; renderer technique; acceptance; and both performance contracts.
- Contract rules applied: `controls-product-coverage`, `controls-layout-heuristics`, `canvas-surface-preserved`, `renderer-technique-inventory`, `acceptance-product-observable`, `performance-coverage-levels`, `persistence-policy-explicit`, and `workflow-required`.
- Decision: Replace the folded sine terrain with deterministic seamless periodic profiles whose shape and character are independent, map Ridge Sharpness into both geometry and a visible 6.35-to-0.15-pixel finish, keep face modes on always-present live uniforms with distinct planar/physical/clearcoat mixes, fit the complete transformed text bounds to an aspect-aware safe frame, and let one retained environment revision drive both the reflection world and external preview bleed after every mutation.
- Alternatives rejected: Increasing the old sub-two-pixel blur could not make its repeated scallops look like mountains. Rebuilding node materials on every mode or spectral change would restore unnecessary GPU churn. Fixed text widths cannot guarantee fit across aspect ratios and extrusion angles. Keeping both gradient editors visible in Unified would preserve ambiguous ownership. Drawing a second in-canvas backdrop would retain the stale one-frame contrast seam.
- State/output mapping: Mountain Shape, Character, Scale, and Ridge Sharpness redraw one retained environment texture; Environment Mode switches Ground visibility and determines whether the texture uses one gradient or separate Sky/Ground fields; Face Reflection, Roughness, Clearcoat, and Spectral Tint update stable shader uniforms; typography content and geometry bounds resolve one composition scale; and the external preview redraws only after the same texture revision used by the 3D reflection.
- Files changed: Environment profile implementation and tests, TSL material implementation and tests, typography fitting and tests, scene composition, playground preview synchronization, schema and preset defaults, renderer pipeline inventory, `FINISH_PASS_PLAN.md`, and this worklog.
- Verification: `npm run ai:check`, 34 focused terrain/material/typography/playground tests, full TypeScript checking, and app plus embeddable-library production builds passed. In the real in-app browser, Unified hid Ground and advanced the render revision; Mirror hid Clearcoat; Coat exposed Clearcoat and reacted at both slider endpoints; Spectral Tint and Ridge Sharpness each advanced the retained render; the canvas used an external transparent authored frame over one full-bleed environment; and the requested persisted state was restored after testing. `npm run verify:quick` passed the workflow skills check, Toolcraft docs and source integrity, all 12 localhost-port checks outside the restricted sandbox, and 263 source/product tests before the same 37 starter-era schema, acceptance, and performance expectations failed.
- Skipped checks: The full performance checkpoint is not required for this post-first-working correctness pass because the terrain still redraws the same fixed 2048 by 1024 retained texture, continuous material controls now rebuild fewer resources, and the user did not report a new performance regression. Pixel screenshot capture remained unavailable because the in-app browser's WebGPU page capture timed out; DOM, real-control, render-revision, build, and deterministic renderer tests were used instead.
- Risks: Very deep one-point extrusions can require a smaller safe-frame scale than a flat face, which is intentional containment. The repository-wide Toolcraft conversion suite still contains documented starter-era expectations unrelated to this pass.

### Iteration 15: ChromeTone environment correction

- Request: Correct ChromeTone so its gradients are complete Environment presets rather than a separate material layer, and restore the mountain range in the reflections.
- Task type: Tier 3 renderer correctness, environment preset, schema, and public-library correction.
- User-visible result: The standalone Chrome Tone section and Strength control are gone. Desert Chrome 01 and 02, Blue Sea, Pink Cloud, Blue / Red, 80s, Gold, and Hot Sunset now appear in the existing Environment picker, where each choice changes the complete reflected world while preserving its sun, stars, mountain ranges, terrain, atmosphere, and camera-responsive physical reflection.
- Source/reference checked: The supplied regression screenshot, the decoded Photoshop base ramps, environment canvas generator, physical TSL reflection graph before Iteration 14, Environment preset dispatch path, and public R3F library boundary.
- Reference inputs: `/var/folders/rf/7zy736290c7bgkk05dvdcm1h0000gn/T/codex-clipboard-ed56ca3b-9edc-484b-a2f7-0038638c549c.png`, the earlier ChromeTone overview images, and `CHROMETONE V2 GRADIENTS.grd`.
- Docs/contracts read: `workflow.md`; brainstorming, writing-plans, systematic-debugging, and browser skills; runtime boundary; control selection; layout; schema; component; acceptance; renderer-technique; and both performance contracts.
- Contract rules applied: `controls-product-coverage`, `controls-layout-heuristics`, `renderer-technique-inventory`, `acceptance-product-observable`, `performance-coverage-levels`, `persistence-policy-explicit`, and `workflow-required`.
- Decision: Split each decoded base ramp at its authored dark/light transition into seven-sample Sky and Ground gradients, register the results as eight complete Environment presets, and restore the material graph to direct planar/equirectangular sampling of the complete reflection texture.
- Alternatives rejected: Retaining the one-dimensional material LUT erased spatial reflection detail. Keeping a second ChromeTone panel would preserve duplicate ownership of the same reflected world. Applying the source bevel ramps separately would make faces and bevels appear to reflect different environments.
- State/output mapping: `scene.preset` selects one of thirteen complete worlds and dispatches its sky, ground, horizon, mountain, palette, and ambient values; the retained environment canvas redraws once; the unchanged physical material samples that full texture; and legacy material-tone state is ignored.
- Files changed: Public palette/environment data and types, physical material graph, presets and environment generator, playground schema and adapter, acceptance/performance inventories, focused tests, README, source study, correction plan, and this worklog.
- Verification: `npm run ai:check`; 44 focused palette, environment, material, preset, library, and adapter tests; full TypeScript checking; and application plus ESM library production builds passed. The real in-app browser exposed all thirteen choices in the Environment picker with no standalone Chrome Tone section, switched Desert Chrome 01, Blue Sea, Pink Cloud, Gold, and Hot Sunset through the real controls, preserved the dark mountain layers in both the visible world and physical text reflection, changed the reflection under bounded camera orbit, and reported zero page errors. `npm run verify:quick` passed workflow skills, Toolcraft docs/integrity, all 12 localhost-port tests, and 256 source/product tests before the same 37 unrelated starter-era schema, acceptance, and performance expectations failed.
- Skipped checks: The full performance checkpoint is not required because this deletes two material texture samples and reuses the existing fixed-size retained environment redraw path; targeted repeated preset switching covers the touched workload.
- Risks: The eight named product looks use the decoded base ramps only. The source bevel records remain documented but unused so every surface reflects one coherent world.

### Iteration 14: ChromeTone material library

- Request: Add the supplied ChromeTone V2 gradient looks to the reusable Infinite Chrome material and playground.
- Task type: Tier 3 reusable material, TSL renderer, schema, and serialized-preset feature.
- User-visible result: Chrome Tone now offers Physical Reflection plus Desert Chrome 01, Desert Chrome 02, Blue Sea, Pink Cloud, Blue / Red, 80s, Gold, and Hot Sunset. The choices render source-authored horizontal chrome bands with separate bevel coloration, Strength blends the treatment toward the physical environment reflection, and the same tones style arbitrary library meshes outside the playground.
- Source/reference checked: The two supplied ChromeTone overview images, the original Photoshop `CHROMETONE V2 GRADIENTS.grd`, all 52 decoded Photoshop v5 gradient records, the live Toolcraft text scene, and the `/library` torus-knot consumer.
- Reference inputs: `/var/folders/rf/7zy736290c7bgkk05dvdcm1h0000gn/T/codex-clipboard-1d428b19-f181-4610-b623-1773ea7d96b4.png`, `/var/folders/rf/7zy736290c7bgkk05dvdcm1h0000gn/T/codex-clipboard-c6674dc0-08da-42a1-bc79-e0538c25f258.png`, and `/Users/jem/Library/Mobile Documents/com~apple~CloudDocs/PARA/300 Resources/Photoshop/Actions/CHROMETONE+[V2]/CHROMETONE V2 GRADIENTS.grd`.
- Docs/contracts read: `workflow.md`; brainstorming, writing-plans, and browser skills; runtime boundary; control selection; layout; schema; component; acceptance; renderer-technique; and both performance contracts.
- Contract rules applied: `controls-product-coverage`, `controls-layout-heuristics`, `renderer-technique-inventory`, `acceptance-product-observable`, `performance-coverage-levels`, `persistence-policy-explicit`, and `workflow-required`.
- Decision: Decode the source file and curate its named base/bevel pairs into a public tone library. Sample the face ramp across the planar environment field, sample the bevel ramp across reflected skybox Y, blend by surface normal, and keep a compressed amount of physical reflection detail. Use two retained 512 by 1 sRGB lookup textures plus a perceptual Strength uniform so tone changes do not rebuild geometry or node materials.
- Alternatives rejected: Estimating colors from the diagonal thumbnail sheet would lose stop placement and midpoint behavior. A flat screen-space gradient would stop reacting to camera and object motion. Baked per-tone environments would couple a material choice to one background and inflate memory. A separate ShaderMaterial would split the treatment from the reusable physical material and postprocessed export pipeline.
- State/output mapping: `material.tonePreset` selects a public face/bevel tone pair and rewrites two retained lookup textures; `material.toneStrength` updates one material uniform; `physical` forces exact zero treatment and hides Strength; the Toolcraft adapter preserves both values in copied/imported settings; and custom `material.toneMap` data can supply external face/bevel ramps.
- Files changed: Public tone types/data/texture utilities and exports, default preset and TSL material graph, playground schema and preset adapter, acceptance/performance inventories, focused tests, README, ChromeTone source study, `chrome-tone-library-plan.md`, and this worklog.
- Verification: `npm run ai:check`, full TypeScript checking, 20 focused tone/material/preset/library/adapter tests, and application plus ESM library production builds passed. Agent-browser switched Desert 01, Blue Sea, Pink Cloud, Gold, Hot Sunset, and Physical through the real image picker; changed and reset Strength through the real slider; confirmed Physical hides Strength; rendered the default tone on the arbitrary `/library` torus knot; and reported zero page errors. Eight consecutive tone changes kept one optical pipeline, one bloom pyramid, and the same two Strict Mode pipeline builds. `npm run verify:quick` passed skills, Toolcraft docs/integrity, all 12 localhost-port tests outside the restricted sandbox, and 217 source/product tests before the same 37 stale starter-era schema, acceptance, and performance expectations failed.
- Skipped checks: The full performance checkpoint is not required for this post-first-working feature because tone selection updates two 512-pixel retained textures, Strength updates one uniform, geometry is unchanged, and the touched interaction was verified live.
- Risks: The public library includes the curated eight named looks from the supplied overview rather than exposing all 52 internal Photoshop records. Stop positions are stored at the precision needed by the 512-sample lookup texture; callers needing another source record can provide a custom `toneMap` without changing the renderer.

### Iteration 13: Inset bevel removal

- Request: Remove the inner bevel because the topology is still broken.
- Task type: Tier 3 renderer, schema, and serialized-preset removal.
- User-visible result: Geometry now has one reliable bevel path. The Bevel Profile control and Inset/Outset choice are gone, standard Three text bevels render the face and extrusion continuously, and older settings containing `geometry.bevelProfile` are ignored.
- Source/reference checked: The live broken inset render, the custom inset face/body merge path, the public preset type and defaults, the Toolcraft schema adapter, and the geometry tests.
- Reference inputs: User request and `/private/tmp/infinite-chrome-inset-before-removal.png`.
- Docs/contracts read: `workflow.md`; brainstorming, writing-plans, systematic-debugging, and browser skills; control selection; layout; decision contract; acceptance; and performance contracts.
- Contract rules applied: `controls-product-coverage`, `renderer-technique-inventory`, `acceptance-product-observable`, `performance-coverage-levels`, `persistence-policy-explicit`, and `workflow-required`.
- Decision: Delete the inset feature end to end instead of hiding its control. Remove its public preset field, default, schema control, acceptance and performance targets, renderer branch, geometry builders, and topology tests; let the ordinary `TextGeometry` bevel remain the sole implementation.
- Alternatives rejected: Another topology repair would retain the failure-prone split face/body construction. Hiding the control while retaining the field would let imported presets re-enable broken geometry. Mapping Inset to Outset would preserve a misleading public option.
- State/output mapping: `geometry.bevel` and `geometry.bevelSegments` now feed the standard text geometry directly; legacy `geometry.bevelProfile` state does not cross the playground-to-library adapter; depth and vanishing-point deformation continue to affect the standard extrusion.
- Files changed: Reusable preset types/defaults, scene and geometry implementation, focused geometry/preset/adapter tests, Toolcraft schema/acceptance/performance inventories, `remove-inset-bevel-plan.md`, and this worklog.
- Verification: `npm run ai:check`; 20 focused geometry, preset, adapter, library, and performance tests; full TypeScript checking; and app plus embeddable-library production builds passed. Agent-browser confirmed Geometry no longer exposes Bevel Profile, Inset, or Outset, visually inspected the continuous standard bevel at the previously persisted settings, and reported no page errors. `npm run verify:quick` passed skills, Toolcraft docs/integrity, all 12 localhost-port tests, and the unaffected product/source tests before the existing starter-era schema, acceptance, and performance suite failed on 37 unrelated product-conversion expectations.
- Skipped checks: The full performance checkpoint is not required because this removal deletes geometry work and does not increase render workload.
- Risks: Historical settings exports can retain an inert `geometry.bevelProfile` key, but it is no longer read, copied, rendered, or exported by Infinite Chrome.

### Iteration 12: Reusable R3F material kit boundary

- Request: Correct the product architecture so Infinite Chrome is a reusable collection of materials, components, environments, typography, and optical layers for arbitrary R3F scenes, with the Toolcraft playground serving only as one consumer.
- Task type: Tier 4 library architecture, package, renderer composition, and consumer-verification pass.
- User-visible result: Consumers can now apply Desert Chrome to any mesh, install the generated reflection world without displaying it, preserve an arbitrary host background, compose optional lights/text/postprocessing/orbit layers inside an existing R3F Canvas, use a complete inside-Canvas scene, or choose the standalone Canvas wrapper. The playground retains its existing appearance and postprocessed export.
- Source/reference checked: The current public package entry, internal scene/material/environment/postprocessing implementations, original product spec, the live playground, the new `/library` arbitrary torus-knot consumer, and a real 4096 by 2560 playground export.
- Reference inputs: The user's correction that the core product is reusable materials, components, and environments; the preceding requirement that reflection worlds remain active behind arbitrary camera backgrounds; and the existing live Infinite Chrome output.
- Docs/contracts read: `workflow.md`; brainstorming, writing-plans, systematic-debugging, and browser skills; runtime boundary; assembly workflow; decision contract; renderer technique; setup/export; acceptance; and both performance contracts.
- Contract rules applied: `canvas-no-app-ui`, `canvas-surface-preserved`, `renderer-technique-inventory`, `output-export-required`, `acceptance-product-observable`, `performance-coverage-levels`, and `workflow-required`.
- Decision: Add a shared provider and environment-resource hook, public inside-Canvas environment/material/text/lights/optics/orbit components, a convenience inside-Canvas scene, and a standalone wrapper composed from those same primitives. Keep generated reflection and visible backdrop resources independent, preserve the host scene background in reflection-only mode, and make capture instance-scoped through refs while leaving the global registration as an explicit playground-only compatibility option.
- Alternatives rejected: A standalone Canvas wrapper still prevents integration with an existing renderer, camera, scene graph, or post stack. Exporting only the low-level material factory leaves environment ownership and cleanup to every consumer. Making the generated desert the Three scene background would break starscape, video, DOM, and arbitrary camera-plate compositions. Keeping capture as a default module singleton would make multiple canvases contend for one exporter.
- State/output mapping: The serializable preset flows through `InfiniteChromeProvider`; one retained reflection texture feeds `scene.environment`, arbitrary mesh material hooks, and text face materials; the optional backdrop affects camera pixels only; stable material bundles update continuous material values in place; and instance capture refs render the same postprocessed pipeline at requested export dimensions.
- Files changed: Public library context/material components and scene exports under `src/infinite-chrome`; package metadata, declaration build, library build config, README, existing-Canvas consumer example, `/library` browser showcase, focused library/performance tests, the product spec, `reusable-r3f-kit-plan.md`, and this worklog.
- Verification: `npm run ai:check`; 27 focused library/renderer tests; full TypeScript checking; application plus ESM library production builds; emitted declaration consumer typecheck; runtime import of 20 built exports; and package dry-run for `@impeccable/infinite-chrome@0.1.0` passed. Agent-browser rendered the arbitrary torus knot with one optical pipeline and the invisible desert reflection world over an independent host background, observed two demand-driven frames with no idle rerender after two seconds, and reported no page errors. The unchanged playground rendered with one optical pipeline and produced a postprocessed 4096 by 2560 RGBA PNG through the real sticky action.
- Skipped checks: `npm run verify:quick` passed AI skills, Toolcraft docs/integrity, all 12 port tests outside the sandbox, and 213 source/product tests, then remained red on 41 pre-existing starter-era schema, acceptance, and performance meta-tests that still assert a neutral template or missing browser inventories. Because `verify:final` begins with the same red test command, it cannot pass until that existing test migration is completed; app and library production builds plus primary agent-browser verification were run independently instead.
- Risks: The bundled typography entry includes three typeface JSON payloads, so the complete unminified ESM file is about 874 KB (285 KB gzip); consumer bundlers can tree-shake unused text exports when only the material/environment primitives are imported. Generated procedural environments require a browser client boundary because they use HTML canvas. The repository-wide Toolcraft final gate remains blocked by the older product-conversion test suite.

### Iteration 11: Postprocessed PNG GPU readback

- Request: Fix PNG exports that omitted the postprocessing visible in the live Infinite Chrome preview.
- Task type: Tier 3 renderer/export correctness repair.
- User-visible result: PNG and JPG exports now contain the same TSL optical stack as the authored frame: Bloom, Halation, Black Mist diffusion, VHS Grain, and Vignette all survive the 2K/4K/8K capture path.
- Source/reference checked: The live `http://localhost:3002/` scene with Halation `0.96`, Black Mist `1`, VHS Grain `0.34`, and Vignette `0.39`; the downloaded before/after 4K PNGs; Three `RenderPipeline`, common Renderer, WebGPU texture-copy, and WebGL fallback texture-copy implementations; and the Toolcraft PNG export compositor.
- Reference inputs: User bug report, `/Users/jem/Downloads/infinite-chrome (1).png` as the reproduced pre-fix export, and `/Users/jem/Downloads/infinite-chrome (4).png` as the verified repaired export.
- Docs/contracts read: `workflow.md`; brainstorming, writing-plans, systematic-debugging, Toolcraft browser, and in-app browser skills; runtime boundary; setup/export; media upload; schema and component rules; decision contract; acceptance testing; and both performance contracts.
- Contract rules applied: `output-export-required`, `renderer-technique-inventory`, `acceptance-product-observable`, `performance-coverage-levels`, and `workflow-required`.
- Decision: Redirect the final TSL RenderPipeline quad into a short-lived RGBA8 render target at the selected export dimensions, await Three's native `readRenderTargetPixelsAsync`, normalize WebGPU row padding or WebGL bottom-origin rows, and pass the completed display pixels to the standard Toolcraft PNG canvas. Keep the live pipeline, tone mapping, optical uniforms, background semantics, and selected export dimensions unchanged.
- Alternatives rejected: `RenderPipeline.renderAsync()` only awaits renderer initialization before submitting work, so it does not make canvas readback safe. Waiting for `GPUQueue.onSubmittedWorkDone()` lets the browser present and release the swapchain image, which produced an empty export. `preserveDrawingBuffer` is not the WebGPU capture contract and would retain the live canvas continuously. Reimplementing the optical stack in Canvas 2D would drift visually from the reusable material renderer.
- State/output mapping: Toolcraft optical and background state update the existing stable TSL pipeline; `export.image.resolution` determines the render target dimensions; the pipeline writes its postprocessed output into that target; normalized pixels feed `createToolcraftPngExportCanvas`; and the standard downloader emits the selected PNG/JPG format.
- Files changed: `src/infinite-chrome/capture.ts`, new `capture.test.ts`, `src/infinite-chrome/scene.tsx`, `src/app/infinite-chrome-playground.tsx`, `png-postprocessing-export-fix-plan.md`, and this worklog.
- Verification: `npm run ai:check`, 17 focused capture/renderer/preset/adapter tests, typecheck, and both app and embeddable-library production builds passed. A real 4096 by 2560 PNG exported through the sticky action with the deliberately extreme optical values, decoded to 20,505,096 bytes, visibly retained Halation, Black Mist, VHS Grain, and Vignette, and completed in 1,160 ms against the declared 8,000 ms export budget. `npm run verify:quick` passed docs, runtime integrity, all 12 localhost-port tests outside the restricted sandbox, and 209 product/source tests before the same 41 stale starter-era schema, acceptance, and performance failures.
- Skipped checks: The full performance checkpoint is not required for this post-first-working correctness repair. The directly affected 4K export path was measured through the controlled browser instead and passed its declared budget without reducing resolution or optical quality.
- Risks: Export temporarily owns one RGBA8 render target and one CPU readback at the selected dimensions; both are released after encoding. An 8K export remains bounded by the user's GPU texture limit and available memory, as before.

### Iteration 10: Camera-axis lockup centering

- Request: Explain and correct why the title lockup is visibly left of the authored canvas center.
- Task type: Tier 3 renderer/canvas visual-alignment repair.
- User-visible result: The title geometry now sits on the camera's horizontal optical axis, so the complete lockup is centered in the authored frame at rest and stays anchored around the same center during bounded orbit.
- Source/reference checked: The reported playground screenshot, live `http://localhost:3002/` composition, centered per-line geometry bounds, title group transform, and OrbitControls target.
- Reference inputs: `/var/folders/rf/7zy736290c7bgkk05dvdcm1h0000gn/T/codex-clipboard-3562699a-e3d3-4f35-993f-860ec032c68e.png` and the current Infinite Chrome playground.
- Docs/contracts read: `workflow.md`; brainstorming, writing-plans, systematic-debugging, Toolcraft browser, and in-app browser skills; decision contract; runtime boundary; renderer technique; acceptance testing; and both performance contracts.
- Contract rules applied: `canvas-surface-preserved`, `renderer-technique-inventory`, `acceptance-product-observable`, `performance-coverage-levels`, and `workflow-required`.
- Decision: Remove the legacy `-1.45` composition nudge and resolve both the title group's horizontal position and OrbitControls target from the shared `-1.08` lockup center. Keep the existing small two-line vertical adjustment because it compensates the stacked letterform bounds independently of horizontal centering.
- Alternatives rejected: Re-centering from the full extruded bounding box every frame would make vanishing-point changes visibly move the front face. Moving the camera target to the old title nudge would preserve the offset camera composition and introduce a different viewing angle. CSS translation would center only the preview and leave export and orbit geometry wrong.
- State/output mapping: Typography content and layout still build centered line geometry; `resolveChromeLockupPosition` applies one stable group center, and `BoundedCameraOrbit` uses the same horizontal coordinate for its target in preview and capture.
- Files changed: `src/infinite-chrome/typography.ts`, `typography.test.ts`, `scene.tsx`, `lockup-centering-fix-plan.md`, and this worklog.
- Verification: `npm run ai:check`, four focused typography tests, and app plus embeddable-library production builds passed. `npm run verify:quick` passed docs, runtime integrity, all 12 localhost-port tests outside the restricted sandbox, and 207 product/source tests before reaching the same 41 stale starter-era schema, acceptance, and performance failures. In-app browser inspection at 51% zoom confirmed the title center matches the authored-frame center at rest and remains anchored after a real bounded camera drag, with no render errors.
- Skipped checks: The full performance checkpoint is not required for this post-first-working non-performance edit because it changes one stable transform and adds no work, resources, animation, or invalidation. Targeted performance scenarios were also skipped because camera interaction invalidation and render workload are unchanged.
- Risks: The shared center fixes geometric centering; individual letter shapes and asymmetric vanishing tails can still produce intentional optical imbalance at extreme orbit angles.

### Iteration 9: Full-bleed environment preview

- Request: Let the environment background fill the playground canvas instead of ending at the zoomed authored-frame boundary.
- Task type: Tier 3 renderer/canvas presentation change.
- User-visible result: The camera plate now fills the complete Toolcraft canvas viewport behind the floating controls while the configured aspect ratio remains the real export crop. Zooming the authored frame no longer exposes a black workspace around it, and Background Include still removes the live plate.
- Source/reference checked: The live `http://localhost:3002/` viewport at 51% and 61% zoom, DOM bounds for the 1280 by 800 authored frame versus the Toolcraft canvas viewport, the R3F camera plate, the shared 2048 by 1024 environment CanvasTexture, the TSL vignette pass, and the Background Include control.
- Reference inputs: User request and the current live Infinite Chrome playground.
- Docs/contracts read: `workflow.md`; brainstorming, writing-plans, systematic-debugging, Toolcraft browser, and in-app browser skills; runtime boundary; setup/export; decision contract; renderer technique; acceptance testing; and both performance contracts.
- Contract rules applied: `canvas-surface-preserved`, `renderer-technique-inventory`, `acceptance-product-observable`, `performance-coverage-levels`, `persistence-policy-explicit`, and `workflow-required`.
- Decision: Keep Toolcraft's editable-output canvas, zoom/pan model, render scale, and export dimensions intact. Share one generated environment texture between reflections, the authored R3F plate, and one non-animated 2D viewport bleed. Make the R3F plate screen-facing, tile the same source horizontally outside the authored frame, clamp its outer sky/ground edges, redraw only on environment, resize, zoom, or pan changes, and composite the vignette once across the viewport for live preview. Capture restores the authored WebGL vignette and camera plate.
- Alternatives rejected: Expanding the WebGL canvas to the editor viewport would make preview backing pixels and camera aspect diverge from `state.canvas.size`. A second R3F/WebGPU scene would double the expensive renderer and texture lifetime. Changing the default zoom would merely crop the output and would not solve user-controlled zoom states. A solid CSS background would not remain coherent with environment presets or arbitrary future camera plates.
- State/output mapping: Environment controls redraw the shared CanvasTexture in place; Camera Plate selects the shared desert or starscape texture; Toolcraft zoom/pan mutations redraw the lightweight bleed around the authored frame; Vignette updates a viewport overlay during preview and the TSL uniform during export; Background Include hides both bleed and vignette and retains transparent PNG behavior.
- Files changed: `src/app/infinite-chrome-playground.tsx`, new `infinite-chrome-preview-bleed.tsx` and focused tests, `src/infinite-chrome/scene.tsx`, `src/styles.css`, `full-bleed-preview-plan.md`, and this worklog.
- Verification: `npm run ai:check`, typecheck, 11 focused adapter/environment/bleed tests, and app plus embeddable-library builds passed. The in-app browser confirmed the viewport plate covers the complete 1179 by 668 canvas area at both 51% and 61% zoom, follows the authored-frame transform without exposing black gutters, hides and restores with Background Include, keeps the 1280 by 800 authored frame unchanged, and reports no new render errors.
- Skipped checks: The full performance checkpoint is not required for this post-first-working visual pass because the implementation shares the existing environment source, adds no renderer or animation loop, caps the bleed backing at one CSS pixel per device-independent pixel, and redraws only on relevant state or viewport changes. `npm run verify:quick` passes skill/docs/integrity/port checks and 206 product/runtime tests, then remains red on the same 41 starter-era schema, acceptance, and performance expectations documented in prior iterations.
- Risks: The full-bleed area is a preview extension outside the export crop, so VHS grain and highlight optics remain authored-frame effects while the vignette is preview-composited across the viewport. The broad Toolcraft product-conversion suite remains red until its starter expectations and per-control browser matrices are replaced.

### Iteration 8: Remove marketing HUD from the playground canvas

- Request: Remove the `INFINITE CHROME / REALTIME MATERIALS FOR THREE.JS` masthead and `ONE WORLD. ONE HORIZON. INFINITE REFLECTION. / WEBGPU / LIVE` footer because that framing belongs on a marketing site rather than inside the playground artifact.
- Task type: Tier 1 local canvas presentation cleanup followed by an initial repository commit.
- User-visible result: The authored chrome scene now fills the complete playground canvas without branded header/footer bands, grid chrome, or corner registration marks.
- Source/reference checked: The two annotated live playground screenshots and the current `InfiniteChromePlayground` JSX/CSS framing.
- Reference inputs: `/var/folders/rf/7zy736290c7bgkk05dvdcm1h0000gn/T/codex-clipboard-e97f0ca5-c420-4ac6-abe4-3f01c70dee93.png` and `/var/folders/rf/7zy736290c7bgkk05dvdcm1h0000gn/T/codex-clipboard-364b03a1-0ce1-4a41-95d7-462d32a0e1de.png`.
- Docs/contracts read: `workflow.md`; brainstorming, writing-plans, and Toolcraft browser skills; runtime boundary; and acceptance testing.
- Contract rules applied: `canvas-no-app-ui`, `canvas-surface-preserved`, `acceptance-product-observable`, and `workflow-required`.
- Decision: Keep the reusable WebGPU output as the only content in the playground canvas and reserve the brand masthead/footer treatment for a future marketing or documentation surface.
- Alternatives rejected: Restyling the bands as a lighter HUD would still put app-brand chrome inside the authored lockup. Adding a visibility toggle would create a product control for a marketing concern and complicate export semantics.
- State/output mapping: No runtime state changes. `InfiniteChromeCanvas` now occupies the full `infinite-chrome-lab` bounds; controls, renderer state, persistence, camera orbit, and export remain unchanged.
- Files changed: `src/app/infinite-chrome-playground.tsx`, `src/styles.css`, `src/app/infinite-chrome-playground.test.ts`, `playground-hud-removal-plan.md`, and this worklog.
- Verification: Six focused playground tests passed; production app and embeddable-library builds passed; the in-app browser confirmed the marketing strings are absent, the WebGPU stage exactly fills all four `infinite-chrome-lab` bounds, and the cleaned canvas reported zero console errors.
- Skipped checks: The full performance checkpoint is not required for this post-first-working presentation-only edit because renderer workload and canvas backing scale are unchanged.
- Risks: The removed brand copy has no replacement inside the playground; it should return only when a separate marketing/documentation surface is designed.

### Iteration 7: GPU lifetime and idle-render performance pass

- Request: Make the playground feel faster and stop Chrome memory use from growing excessively.
- Task type: Tier 3 renderer, resource-lifetime, and performance repair with an explicit full performance checkpoint.
- User-visible result: The scene now renders on state or camera changes instead of continuously while idle; Bloom, Halation, and Black Mist retain separate controls but share one highlight pyramid; Resolution Scale controls the real preview backing pixels; environment and material slider changes reuse retained GPU resources.
- Source/reference checked: The live `http://localhost:3002/` renderer, R3F frame scheduling, Three RenderPipeline and BloomNode disposal behavior, the current WebGPU material/environment allocation paths, browser canvas backing dimensions, and repeated live optics interactions.
- Reference inputs: User performance report and the persisted High Noon two-line inset title.
- Docs/contracts read: `workflow.md`; brainstorming, writing-plans, systematic-debugging, Toolcraft browser, in-app browser, and web-performance skills; decision contract; runtime boundary; renderer technique; acceptance; and both performance contracts.
- Contract rules applied: `renderer-technique-inventory`, `performance-coverage-levels`, `controls-product-coverage`, `acceptance-product-observable`, and `workflow-required`.
- Decision: Keep one long-lived optical pipeline and one explicitly owned BloomNode, update optical strengths through uniforms, use R3F demand rendering with orbit-driven invalidation, redraw the 2048 by 1024 environment canvas in place, reuse it for the visible Reflection World plate, keep continuous material controls on stable material objects, and rebuild only for discrete material modes or text geometry.
- Alternatives rejected: Lowering environment resolution or disabling optics would reduce fidelity. Merely calling `RenderPipeline.dispose()` does not dispose BloomNode's eleven render targets. Keeping three bloom chains and throttling sliders would still pay triple fill cost and retain oversized allocations. A hard DPR cap would ignore the authored Resolution Scale control.
- State/output mapping: `canvas.renderScale` now maps to R3F DPR; optics map to stable pipeline uniforms; continuous material values update retained materials; environment controls redraw one retained CanvasTexture; camera orbit invalidates only until damping settles; export still renders at its explicit output dimensions.
- Files changed: `src/infinite-chrome/postprocessing.ts`, `material.ts`, `environment.ts`, `scene.tsx`, `index.ts`, `src/app/infinite-chrome-playground.tsx`, `app-acceptance.ts`, `app-performance.ts`, `performance-pass-plan.md`, focused regression tests, and this worklog.
- Verification: The AI skill check, 14 focused renderer/preset/adapter tests, production app build, and embeddable-library build passed. A clean live WebGPU reload renders the preview at the selected 1.5 backing scale instead of device DPR 2; 36 real Bloom, Halation, and Black Mist updates completed in 583 ms while pipeline builds remained at 2 Strict Mode mounts and active bloom pyramids remained exactly 1; after settling, the render-frame count stayed at 3 for a further 900 ms. The isolated WebGL2 fallback regression passed with nine optical updates, one stable pipeline, one stable bloom pyramid, correct backing scale, and zero idle frames. `npm run verify:perf` ran four checks: both renderer layer/resource checks passed, while the two pre-existing matrix meta-tests still fail because the product lacks a separately named fallback browser test for every declared control scenario. `npm run verify:quick` passes docs, integrity, all 12 port checks, and the focused product tests before the remaining 41 stale starter-era schema/acceptance/performance expectations fail.
- Skipped checks: `npm install` because dependencies and the lockfile are unchanged. No visual-quality controls, environment resolution, or export resolution were reduced. The full performance command was run rather than skipped; its two matrix-coverage failures are unresolved pre-existing product-conversion work, not skipped checks.
- Risks: The shared highlight pyramid intentionally gives Bloom, Black Mist, and Halation one common blur radius while preserving independent color and strength. The broad Toolcraft product-conversion suite may still report the previously documented stale starter-era expectations.

### Iteration 1: Product and renderer definition

- Request: Build the best WebGL implementation of classic 1980s desert chrome as an embeddable R3F library with a Toolcraft playground.
- Task type: App assembly, schema controls, custom renderer, export, persistence, acceptance, and performance.
- User-visible result: A large cinematic 3D chrome-type stage with art-directable environment, geometry, material, and optical controls.
- Source/reference checked: User reference folder, desertchrome.tumblr.com direction from the prompt, DiffUI Option D, Toolcraft official site and pinned starter, current Three WebGPURenderer, TSL, post-processing, and R3F Canvas documentation.
- Reference inputs: `/Users/jem/Downloads/desert chrome`, DiffUI Option D, `https://toolcraft.sh/`, `https://github.com/pixel-point/toolcraft`, Three official documentation, and R3F official documentation.
- Docs/contracts read: `AGENTS.md`, `workflow.md`, runtime boundary, assembly workflow, decision contract, control selection, layout, schema reference, component rules, acceptance testing, renderer technique, both performance contracts, setup/export, and media upload.
- Contract rules applied: `runtime-shell-required`, `canvas-no-app-ui`, `canvas-surface-preserved`, `controls-product-coverage`, `output-export-required`, `controls-layout-heuristics`, `renderer-technique-inventory`, `acceptance-product-observable`, `performance-coverage-levels`, `persistence-policy-explicit`, and `workflow-required`.
- Decision: Use the Toolcraft shell with one reusable R3F renderer, Three `WebGPURenderer` with automatic WebGL 2 fallback, TSL node materials, a TSL post chain, built-in Toolcraft controls, no layers, and no timeline.
- Alternatives rejected: WebGL-only ShaderMaterial would split the implementation from the current node and post pipeline. Canvas 2D, DOM, and SVG cannot express the physical material and post workload. Hand-built playground chrome would violate the Toolcraft runtime boundary.
- State/output mapping: Toolcraft schema values map into a serializable preset, preset fields update node uniforms or rebuild text geometry, the R3F scene draws product pixels, and sticky actions copy the preset or export the product canvas.
- Files changed: `PRODUCT.md`, `DESIGN.md`, `.impeccable/design.json`, Toolcraft starter files, `infinite-chrome-spec.md`, and `infinite-chrome-implementation-plan.md`.
- Verification: Tier 4 planned. Required gates are pending implementation.
- Skipped checks: None yet. Timeline, layers, video, and media checks are out of scope because those capabilities are absent.
- Risks: The protected workspace `.agents` path prevented copying Toolcraft's bundled local skill files; their full contents were read from the pinned starter before implementation. 8K export may hit device limits and must fail honestly if unsupported.

### Iteration 2: Vanishing-point control repair

- Request: Fix the Vanishing Point X/Y control because moving it did not change the rendered title.
- Task type: Tier 3 renderer-control regression repair.
- User-visible result: Editing either vanishing-point axis now changes the convergence direction of the extrusion tail while the front face stays anchored.
- Source/reference checked: The live `http://localhost:3002/` playground, Toolcraft vector control value contract, preset adapter, extrusion deformation function, and the existing one-point-perspective tests.
- Reference inputs: User bug report and live Infinite Chrome playground.
- Docs/contracts read: `workflow.md`, decision contract, runtime boundary, control selection, layout, component rules, schema reference, renderer technique, acceptance testing, and both performance contracts.
- Contract rules applied: `controls-product-coverage`, `acceptance-product-observable`, `renderer-technique-inventory`, `performance-coverage-levels`, and `workflow-required`.
- Decision: Normalize Toolcraft's `{ x, y }` vector object at the app-to-library preset boundary and use the same object shape as the schema default, while retaining tuple compatibility for older settings exports.
- Alternatives rejected: Scaling the deformation harder would not fix the discarded state. Patching the shared vector control would change correct runtime behavior. Moving the value into route-local state would bypass persistence, reset, history, and settings transfer.
- State/output mapping: `geometry.vanishingPoint` is committed by the built-in vector pad as `{ x, y }`, converted to the library's numeric tuple, included in the geometry memo key, and consumed by `applyOnePointPerspective` for tail-only vertex deformation.
- Files changed: `src/app/app-schema.ts`, `src/app/infinite-chrome-playground.tsx`, `src/app/infinite-chrome-playground.test.ts`, `src/infinite-chrome/geometry.test.ts`, `vanishing-point-control-fix-plan.md`, project-local Toolcraft workflow skills, and this worklog.
- Verification: Focused Vitest passed 5 tests; production app and library builds passed; agent-browser changed the value through the X/Y pad to `-0.72, 0.66`, visually confirmed the extrusion convergence changed, confirmed the front faces stayed anchored, and restored `0.00, 0.00`.
- Skipped checks: The full performance checkpoint is not required for this post-first-working non-performance edit. A targeted performance scenario was not run because the repair changes value normalization only and does not change renderer workload or viewport/export behavior. `npm run verify:quick` remains blocked by 38 pre-existing product-conversion failures in the starter-era schema, acceptance, and performance tests; the two localhost port tests pass when run outside the sandbox.
- Risks: The repository-wide verification gate remains red until the stale starter tests and missing product acceptance/performance browser coverage are brought in line with the implemented product.

### Iteration 3: Front-face inset bevel correction

- Request: Make the inset bevel cut into the visible letter face instead of tapering or jagging the extrusion body.
- Task type: Tier 3 renderer-geometry visual regression repair.
- User-visible result: Inset now leaves the original glyph outline and extrusion body intact, places the reflective face behind the front rim, and keeps the face fixed while one-point perspective deforms only the tail.
- Source/reference checked: User screenshot of the failed negative-bevel result, live `http://localhost:3002/` playground at front and bounded orbit angles, Three `ExtrudeGeometry` lid/side group construction, and the current face/extrusion material split.
- Reference inputs: User bevel references from the preceding turn and `/var/folders/rf/7zy736290c7bgkk05dvdcm1h0000gn/T/codex-clipboard-53015434-4432-40f2-acf3-3a7e2ded755a.png`.
- Docs/contracts read: `workflow.md`, systematic-debugging skill, browser skill, renderer technique, acceptance, and performance contracts.
- Contract rules applied: `controls-product-coverage`, `acceptance-product-observable`, `renderer-technique-inventory`, `performance-coverage-levels`, and `workflow-required`.
- Decision: Build Inset as two filtered geometry parts: an unbeveled extrusion body with only its front lid removed, and a shallow positive-bevel shell containing only its recessed cap and front chamfer. Assign the shell to face chrome, apply perspective only to the body, then merge them while preserving material groups.
- Alternatives rejected: Negative `bevelSize` reverses Three's entire symmetric bevel stack and corrupts the extrusion transition. Applying a signed displacement in the material would fake lighting without changing the actual silhouette. CSG would add a heavy dependency and unnecessary runtime cost for a deterministic text cross-section.
- State/output mapping: `geometry.bevelProfile` selects the legacy symmetric Outset path or the front-shell Inset path; Bevel controls shell width, Bevel Segments controls shell tessellation, Depth clamps recess thickness for face-only mode, and Vanishing Point continues to affect the body tail only.
- Files changed: `src/infinite-chrome/geometry.ts`, `src/infinite-chrome/scene.tsx`, geometry and preset tests, Toolcraft schema/adapter/acceptance/performance mappings, `inset-bevel-implementation-plan.md`, and this worklog.
- Verification: `npm run ai:check` passed; 13 focused geometry, preset, and adapter tests passed; app and embeddable-library production builds passed; in-app browser switched Outset/Inset through the real control and inspected Inset at a bounded orbit angle with no extrusion collars or render errors.
- Skipped checks: The full performance checkpoint is not required for this post-first-working non-performance edit. `npm run verify:quick` reaches the existing product-conversion suite and remains red with 43 starter-era schema, acceptance, and performance-test failures unrelated to the geometry implementation; localhost port checks pass outside the sandbox.
- Risks: The repository-wide verification gate remains red until the stale starter tests and missing product acceptance/performance browser coverage are brought in line with the implemented product.

### Iteration 4: Fog and horizon-seam removal

- Request: Remove the fog because every preset looks better with it disabled, and remove the bright fog-like line around the horizon because it feels artificial and unintentional.
- Task type: Tier 3 schema and renderer visual cleanup.
- User-visible result: Environment presets now load without fog, the Environment section has no Fog control, the camera backdrop plus chrome reflections retain the sky/ground horizon without the uniform luminous seam, and the surviving edge control is correctly grouped as Ridge Sharpness under Mountain Range.
- Source/reference checked: The live `http://localhost:3002/` playground, the user's Fog `0` screenshots, the environment canvas texture generator, the Three scene atmosphere setup, all five environment presets, and the app-to-library preset adapter.
- Reference inputs: `/Users/jem/Library/Application Support/CleanShot/media/media_AYDEjNkhXf/CleanShot 2026-07-16 at 21.58.21@2x.png` and `/var/folders/rf/7zy736290c7bgkk05dvdcm1h0000gn/T/codex-clipboard-7225c871-b8dc-46c2-b40a-42bf6901afd8.png`.
- Docs/contracts read: `workflow.md`, brainstorming, writing-plans, systematic-debugging, and browser skills; decision contract; runtime boundary; control selection and layout; schema and component rules; renderer technique; acceptance; and both performance contracts.
- Contract rules applied: `controls-product-coverage`, `controls-layout-heuristics`, `renderer-technique-inventory`, `acceptance-product-observable`, `performance-coverage-levels`, `persistence-policy-explicit`, and `workflow-required`.
- Decision: Delete fog from the product model instead of changing its default. Remove the preset field, schema control, adapter mapping, environment haze pass, Three `FogExp2`, renderer cache keys, and acceptance/performance inventories. Separately delete the unconditional white/pink horizon-glow band that rendered even when Fog was zero, then move the remaining mountain-edge parameter from Horizon Sharpness to Ridge Sharpness under Mountain Range.
- Alternatives rejected: Defaulting Fog to zero would leave a bad control and let presets or imported values re-enable it. Reducing its range or opacity would preserve the same washed-out composition. Blurring the explicit horizon band would make the seam wider without making it more realistic.
- State/output mapping: Environment presets continue to update sky and ground gradients, horizon position and sharpness, mountain form, and ambient light. `createInfiniteChromePreset` ignores legacy `scene.fogDensity` values, and the reusable library preset no longer exports or consumes that field.
- Files changed: `src/infinite-chrome/types.ts`, `presets.ts`, `environment.ts`, `scene.tsx`, preset/environment tests, Toolcraft schema/adapter/acceptance/performance mappings, `atmosphere-cleanup-plan.md`, and this worklog.
- Verification: `npm run ai:check`, typecheck, eight focused preset/adapter/environment tests, and app plus embeddable-library production builds passed. In-app browser confirmed Fog is absent, switched through High Noon, Golden Hour, Blue Shift, Storm Front, and Dusk Fade, visually confirmed the seam is gone while the real horizon and reflections remain, and reported no render errors.
- Skipped checks: The full performance checkpoint is not required for this post-first-working non-performance edit because the renderer now performs less work. `npm run verify:quick` still reaches the existing product-conversion suite and remains red with the same 43 stale starter-era schema, acceptance, and performance-test failures unrelated to this atmosphere cleanup; localhost port checks pass outside the sandbox.
- Risks: Legacy imported settings may still contain an ignored `scene.fogDensity` key, but it is not read, rendered, or included in the reusable Infinite Chrome preset. The repository-wide verification gate remains red until the stale starter tests are converted to product expectations.

### Iteration 5: Tracking and line-height controls

- Request: Add typography controls, at minimum line height and tracking.
- Task type: Tier 3 schema, reusable preset, text geometry, and live-renderer feature.
- User-visible result: Typography now includes live Tracking and Line Height sliders. Tracking changes glyph advances without scaling the outlines, Line Height changes stacked baseline separation, and Line Height disappears for Single layout.
- Source/reference checked: The live `http://localhost:3002/` playground, Three `FontLoader` glyph advance implementation, current bundled typeface JSON fonts, Toolcraft control-selection/component rules, and the existing one-point-perspective deformation path.
- Reference inputs: User request and the existing live Infinite Chrome title composition.
- Docs/contracts read: `workflow.md`; brainstorming, writing-plans, and browser skills; runtime boundary; control selection and layout; schema and component rules; renderer technique; acceptance; and both performance contracts.
- Contract rules applied: `controls-product-coverage`, `controls-layout-heuristics`, `renderer-technique-inventory`, `acceptance-product-observable`, `performance-coverage-levels`, `persistence-policy-explicit`, and `workflow-required`.
- Decision: Store tracking as an em-like numeric glyph-advance adjustment and line height as a multiplier around the established two-line baseline distance. Clamp imported values inside the authored control ranges, hide Line Height for Single layout, and rebuild text geometry for both because perspective deformation consumes the absolute baseline offset.
- Alternatives rejected: Horizontal mesh scaling would distort letterforms and would be neutralized by the existing fit-to-lockup layout. Camera movement would change the whole composition instead of typography. Toolcraft `fontPicker` was checked, but its CSS/Google font ids, weights, case, size, color, and opacity cannot generate the bundled Three `TextGeometry` outlines; exposing it here would promise font fidelity the renderer cannot provide.
- State/output mapping: `type.tracking` and `type.lineHeight` live in Toolcraft state and the serializable library preset. The adapter preserves them for copy/export/import, `createTrackedFont` adjusts glyph advances before `TextGeometry`, and `resolveChromeLineOffset` drives both mesh placement and tail convergence.
- Files changed: `src/infinite-chrome/types.ts`, `presets.ts`, `scene.tsx`, new `typography.ts`, focused typography/preset tests, Toolcraft schema/adapter/acceptance/performance mappings, `typography-controls-plan.md`, and this worklog.
- Verification: `npm run ai:check`, typecheck, 12 focused typography/preset/adapter tests, and app plus embeddable-library production builds passed. Real-browser checks set Tracking to `0.2` and Line Height to `1.5`, visually confirmed both changed product geometry, confirmed Single hides Line Height, confirmed section reset restores `0` and `1`, and reported no render errors. A focused long-task sample across both maximum slider changes observed a 373 ms maximum, below the declared 650 ms interaction budget.
- Skipped checks: The full performance checkpoint is not required for this post-first-working feature pass. `npm run verify:quick` still reaches the existing product-conversion suite and remains red with the same 43 stale starter-era schema, acceptance, and performance-test failures; all 12 localhost-port checks pass outside the sandbox.
- Risks: The broad Toolcraft contract prefers its atomic `fontPicker` for conventional web typography, but that control cannot currently supply Three-compatible outline data for this embeddable material renderer. A future true arbitrary-font feature should extend the shared kit and add a font-to-outline loading pipeline rather than mapping CSS font labels onto unrelated meshes.

### Iteration 6: Inset bevel and extrusion silhouette repair

- Request: Keep the inset bevel recessed into the front face while making the extrusion continue from the bevel's full outer letter silhouette instead of the smaller recessed cap.
- Task type: Tier 3 renderer-geometry topology repair.
- User-visible result: Inset now has a continuous outer wall from front rim to vanishing tail, an inward chamfer, and a smaller recessed reflective cap. Deep perspective no longer produces detached wedges or jumps at serifs and corners.
- Source/reference checked: The annotated failure screenshot, the persisted live `http://localhost:3002/` state at Bevel `0.105`, Depth `1.16`, Vanishing Pull `0.59`, and Vanishing Point `0.01, -0.87`, Three `ExtrudeGeometry` bevel-layer construction, and geometry-level contour bounds.
- Reference inputs: `/Users/jem/Library/Application Support/CleanShot/media/media_ZTsgaY0pZB/CleanShot 2026-07-16 at 23.19.22@2x.png` and the live Infinite Chrome playground.
- Docs/contracts read: `workflow.md`; brainstorming, writing-plans, systematic-debugging, Toolcraft browser, and in-app browser skills; decision contract; runtime boundary; renderer technique; acceptance; and both performance contracts.
- Contract rules applied: `controls-product-coverage`, `renderer-technique-inventory`, `acceptance-product-observable`, `performance-coverage-levels`, and `workflow-required`.
- Decision: Build the extrusion body from the stable full bevel-rim contour and remove only its front lid. Build the face separately as a reversed front chamfer from that same rim into the untouched glyph outline, plus a cap recessed by the authored inset thickness. Apply one-point perspective only to the body, then merge the body and face while preserving material groups.
- Alternatives rejected: A negative Three bevel offset self-intersects around serif contours and produces spikes. Keeping the stock positive-bevel cap at the front leaves the cap full-sized and overlaps the body. Scaling or shader-only displacement cannot guarantee that the front wall and bevel share the same topology.
- State/output mapping: `geometry.bevel` defines the shared rim-to-cap inset width, `geometry.bevelSegments` tessellates only the chamfer, `geometry.depth` defines the body, and `geometry.perspective` plus `geometry.vanishingPoint` continue to deform only body vertices behind the fixed rim.
- Files changed: `src/infinite-chrome/geometry.ts`, `src/infinite-chrome/geometry.test.ts`, `src/infinite-chrome/scene.tsx`, `inset-bevel-outline-fix-plan.md`, and this worklog.
- Verification: `npm run ai:check` passed; 17 focused geometry, preset, and adapter tests passed; app and embeddable-library production builds passed; the in-app browser toggled Outset and Inset through the real control, restored the reported Bevel `0.105` state, visually checked the deep lower vanishing-point view, and reported zero render errors.
- Skipped checks: The full performance checkpoint is not required for this post-first-working non-performance geometry repair. `npm run verify:quick` passed docs, runtime integrity, all 12 localhost-port checks, and the focused product tests before reaching the same 43 stale starter-era schema, acceptance, and performance failures unrelated to this geometry change.
- Risks: Very large bevel widths can still consume narrow counters because the recessed cap is a real smaller glyph face; that is intentional geometry rather than an extrusion disconnect.

## Decisions

### Renderer

- Decision: WebGPU-first R3F with Three's automatic WebGL 2 backend fallback, TSL material nodes, a node-based post pipeline, and a fog-free generated reflection world without a synthetic horizon glow band.
- Reason: The product is a heavy per-pixel physical material and post-processing workload, and TSL keeps one node graph portable across WGSL and GLSL backends.
- Evidence: Official Three WebGPURenderer and post-processing documentation plus `infinite-chrome-spec.md` Renderer Technique Decision Matrix and Render Pipeline Inventory.

### Timeline

- Decision: No timeline and no autonomous animation. The static lockup renders only when controls, camera, viewport, or export state change.
- Reason: There is no play, pause, scrub, duration, loop, video export, or export-at-time behavior, and idle optical noise does not justify a continuous GPU loop.
- Evidence: Product request and `appTransferMode.animationIntent` plan.

### Layers

- Decision: No Layers panel.
- Reason: The product edits one title artifact and its unified material environment.
- Evidence: Control Section Inventory and single-artifact product model.

### Controls

- Decision: Use built-in text, select, gradient, slider, segmented, vector, switch, and color controls grouped by Typography, Environment, Geometry, Material, Optics, Background, and Image Export; typography spacing is stored in the reusable mesh preset.
- Reason: Tracking and line height are direct numeric geometry metrics, while the current CSS-oriented `fontPicker` cannot provide Three-compatible glyph outlines for the bundled physical type cuts.
- Evidence: `infinite-chrome-spec.md` Control Section Inventory, `typography-controls-plan.md`, Toolcraft control-selection contract, and live Tracking/Line Height browser checks.

### Export

- Decision: Sticky Copy Preset and Export PNG actions, with runtime-owned settings transfer, Image Export format/resolution controls, and an explicit postprocessed GPU target/readback path.
- Reason: The library needs transferable presets and the still product must satisfy Toolcraft's output delivery contract.
- Evidence: Setup/export contract, `png-postprocessing-export-fix-plan.md`, and the verified 4096 by 2560 optical-stack export.

### Performance

- Decision: Treat text content, tracking, line height, bevel geometry, and 8K export as workload paths; material and optical controls update stable uniforms and receive live drag responsiveness coverage.
- Reason: Tracking changes glyph advances and line height changes perspective-aware line geometry, so both deliberately invalidate the text-geometry pass.
- Evidence: `infinite-chrome-spec.md` Render Pipeline Inventory, `src/app/app-performance.ts`, and the focused 373 ms maximum long-task browser sample.

## Evidence

- Source reviewed: user references, chosen DiffUI render, pinned Toolcraft source, and current official renderer documentation.
- Contract applied: product mode is defined before renderer and schema implementation.

## Verification

- Passed: focused vanishing-point, inset-bevel geometry, preset, and adapter tests.
- Passed: focused fog-removal preset, adapter, and environment-source tests.
- Passed: focused typography metric, preset, and adapter tests.
- Passed: focused inset-rim topology regression coverage and live extreme-perspective comparison at the reported settings.
- Passed: production app and embeddable library build.
- Passed: in-app browser Vanishing Point interaction, Outset/Inset control, all five fog-free environment presets, and live Tracking/Line Height geometry plus conditional visibility and reset.
- Blocked: `npm run verify:quick` by 43 pre-existing starter-era product conversion failures unrelated to the geometry repairs.

## Risks

- Risk: WebGPURenderer remains experimental in Three, although its universal backend provides a WebGL 2 fallback.
- Risk: 8K export can exceed device memory or maximum texture size on weaker hardware.

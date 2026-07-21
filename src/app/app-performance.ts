import {
  defineToolcraftPerformance,
  type ToolcraftPerformanceConfig,
  type ToolcraftPerformanceScenario,
} from "@/toolcraft/runtime";

import { appSchema } from "./app-schema";

const workloadTargets = [
  "type.tracking",
  "type.lineHeight",
  "scene.horizon",
  "scene.horizonSharpness",
  "scene.mountainCharacter",
  "scene.mountainScale",
  "geometry.bevel",
  "geometry.bevelSegments",
  "geometry.depth",
  "material.surfaceScale",
  "export.image.resolution",
] as const;

const controlScenarios: ToolcraftPerformanceScenario[] = (
  appSchema.panels.controls?.sections ?? []
).flatMap((section) =>
  Object.values(section.controls).flatMap((control) => {
    if (
      control.type === "panelActions" ||
      control.type === "settingsTransfer" ||
      control.target.startsWith("canvas.") ||
      control.target.startsWith("runtime.")
    ) return [];

    const workload = workloadTargets.includes(
      control.target as (typeof workloadTargets)[number],
    );
    const isDrag = control.type === "slider" || control.type === "rangeSlider";
    const defaultValue = control.defaultValue;
    const scenario: ToolcraftPerformanceScenario = {
      automated: true,
      automatedTestName: `perf: ${control.target} stays responsive`,
      browser: true,
      browserTestName: `browser perf: ${control.target} stays responsive`,
      budget: { maxFrameGapMs: 80, maxInteractionMs: 650 },
      controlLabel: typeof control.label === "string" ? control.label : control.target,
      expectedObservable: `${control.target} updates the chrome output without interaction lag or long frame gaps.`,
      fixture: "1280x800 Violet Dusk two-line chrome title",
      id: `control-${control.target.replaceAll(".", "-")}`,
      interaction: isDrag ? "control-drag" : "control-change",
      target: control.target,
      workload,
      uiSelector: `[data-toolcraft-control-target="${control.target}"]`,
    };

    if (typeof control.min === "number" && typeof control.max === "number") {
      scenario.values = { default: defaultValue, min: control.min, max: control.max };
    }

    if (workload) {
      const numeric = typeof control.max === "number";
      scenario.stress = true;
      scenario.stressFixture = numeric
        ? {
            kind: "max-value",
            reason: `Exercise the shipped maximum ${control.target} value.`,
            value: control.max,
            loadProfile: {
              target: control.target,
              metric: "numeric-max",
              hardLimit: control.max,
              smoothTarget: control.max,
              smoothTargetRatio: 1,
              userFacingRange: "fully-guaranteed",
              evidence: [],
            },
          }
        : {
            kind: "custom",
            reason: "Exercise the shipped 8K export selection.",
            value: { exportResolution: "8k" },
          };
      scenario.workloadFixture = {
        kind: "custom",
        reason: "Keep the full two-line beveled title and optical stack active while stressing this control.",
        value: { titleFixture: "two-line-beveled", opticalStack: "all" },
      };
      if (!numeric) {
        scenario.values = { min: "2k", default: "4k", max: "8k" };
      }
    }

    return [scenario];
  }),
);

const rendererScenarios: ToolcraftPerformanceScenario[] = [
  {
    automated: true,
    automatedTestName: "perf: WebGPU preview renders the heaviest default frame",
    browser: true,
    browserTestName: "browser perf: WebGPU preview renders the heaviest default frame",
    budget: { maxPreviewMs: 1800, maxLongTaskMs: 220 },
    expectedObservable: "The 1280x800 two-line beveled title reaches a rendered frame without freezing the UI.",
    fixture: "1280x800 canvas at render scale 2 with all optical passes enabled",
    id: "preview-stress",
    interaction: "preview-render",
    stress: true,
    stressFixture: {
      kind: "custom",
      reason: "Use the maximum preview render scale with the complete TSL optical stack.",
      value: { preview: "1280x800", optics: "all", renderScale: 2 },
      loadProfile: {
        target: "canvas.renderScale",
        metric: "custom",
        hardLimit: { preview: "1280x800", optics: "all", renderScale: 2 },
        smoothTarget: { preview: "1280x800", optics: "all", renderScale: 2 },
        smoothTargetRatio: 1,
        userFacingRange: "fully-guaranteed",
        evidence: [],
      },
    },
    workload: false,
  },
  {
    automated: true,
    automatedTestName: "perf: WebGPU viewport zoom stays smooth",
    browser: true,
    browserTestName: "browser perf: WebGPU viewport zoom stays smooth",
    budget: { maxFrameGapMs: 80, maxInteractionMs: 900, maxLongTaskMs: 220 },
    expectedObservable: "Repeated real toolbar zoom operations preserve smooth frames and the selected render scale.",
    fixture: "default title with complete optical stack",
    id: "viewport-zoom-stress",
    interaction: "viewport-zoom-stress",
    stress: true,
    stressFixture: {
      kind: "custom",
      reason: "Stress canvas transforms without regenerating text geometry.",
      value: { viewportMotion: "zoom" },
    },
    workload: false,
  },
  {
    automated: true,
    automatedTestName: "perf: viewport remains stable around the WebGPU canvas",
    browser: true,
    browserTestName: "browser perf: viewport remains stable around the WebGPU canvas",
    budget: { maxFrameGapMs: 80 },
    expectedObservable: "Bounded camera orbit moves the reflection and perspective without resetting or recompiling text geometry.",
    fixture: "default 1280x800 canvas",
    id: "viewport-stability",
    interaction: "viewport-stability",
    target: "viewport.interactions",
    workload: false,
  },
  {
    automated: true,
    automatedTestName: "perf: 4K image export completes",
    browser: true,
    browserTestName: "browser perf: 4K image export completes",
    budget: { maxExportMs: 8000 },
    expectedObservable: "A true 4096px-long-edge render encodes and downloads without timing out.",
    fixture: "default 4K PNG export",
    id: "export-image",
    interaction: "export-copy",
    target: "actions.deliver",
    workload: false,
  },
];

const allControlTargets = controlScenarios.map((scenario) => scenario.target).filter(
  (target): target is string => Boolean(target),
);
const dragTargets = controlScenarios
  .filter((scenario) => scenario.interaction === "control-drag")
  .map((scenario) => scenario.target)
  .filter((target): target is string => Boolean(target));

export const appPerformance: ToolcraftPerformanceConfig = defineToolcraftPerformance({
  browserCheckPolicy: {
    fallbackRunner: "playwright",
    fallbackWhen: ["agent-browser-unavailable", "ci"],
    preferredRunner: "agent-browser",
  },
  rendererStrategy: "webgpu",
  rendererWorkload: "pixel-output",
  usesCustomRenderer: true,
  workloadTargets,
  scenarios: [...controlScenarios, ...rendererScenarios],
  rendererTechnique: {
    sourceRepresentation: "procedural-data",
    productRepresentation: "pixel",
    previewRenderer: "webgpu",
    exportRenderer: "webgpu",
    rendererStrategy: "webgpu",
    rendererWorkload: "pixel-output",
    intentionalRasterizationReason:
      "The deliverable is a physically shaded, optically composited image whose semantic source remains the serializable preset and text geometry.",
    fidelityRisks: [
      "WebGL fallback may produce slightly different bloom kernels and environment filtering.",
      "Device texture limits can prevent 8K export on lower-memory GPUs.",
    ],
    performanceRisks: [
      "Beveled text regeneration is CPU-bound during geometry changes.",
      "Bloom, diffusion, and high render scale multiply GPU fill cost; edge glints remain bounded to five sprites.",
      "Procedural surface wear adds one fixed two-octave normal-field evaluation per covered chrome pixel; mode, amount, and scale remain uniform-only updates.",
    ],
    whyNotAlternativeStrategies: [
      "DOM and SVG cannot reproduce physical environment reflections across beveled extrusion.",
      "Canvas 2D would flatten material response and move optical compositing to the CPU.",
      "A WebGL-only shader path would duplicate TSL logic and lose Three's stable WebGPU-to-WebGL fallback.",
    ],
    layers: [
      {
        id: "backgroundLayer",
        kind: "background",
        renderer: "webgpu",
        content: ["shader"],
        primitiveCount: "low",
        exportMode: "included",
        uiSelector: "[data-infinite-chrome-output]",
      },
      {
        id: "productForegroundLayer",
        kind: "product-foreground",
        renderer: "webgpu",
        content: ["geometry", "text"],
        primitiveCount: "medium",
        exportMode: "included",
        uiSelector: "[data-toolcraft-product-output]",
        intentionalRasterizationReason:
          "The semantic text remains serializable, but its deliverable form is physically shaded beveled geometry with view-dependent reflections.",
      },
      {
        id: "exportComposite",
        kind: "export-composite",
        renderer: "webgpu",
        content: ["composite", "noise"],
        primitiveCount: "low",
        exportMode: "composited",
      },
    ],
  },
  rendererPipeline: {
    passes: [
      {
        id: "font-geometry",
        kind: "text-layout",
        runsOn: "main",
        output: "intermediate",
        quality: "full",
        inputs: ["type.content", "type.family", "type.tracking", "type.lineHeight", "bundled.typefaceJson"],
        invalidatedBy: ["type.content", "type.family", "type.lineMode", "type.tracking", "type.lineHeight", "geometry.bevel", "geometry.bevelSegments", "geometry.depth", "geometry.mode", "geometry.perspective", "geometry.vanishingPoint"],
        cacheKey: ["type.content", "type.family", "type.lineMode", "type.tracking", "type.lineHeight", "geometry.bevel", "geometry.bevelSegments", "geometry.depth", "geometry.mode", "geometry.perspective", "geometry.vanishingPoint"],
      },
      {
        id: "material-nodes",
        kind: "pixel-transform",
        runsOn: "gpu",
        output: "intermediate",
        quality: "full",
        inputs: ["scene.preset", "scene.paletteMode", "scene.skyGradient", "scene.groundGradient", "scene.horizon", "scene.mountainShape", "scene.mountainCharacter", "scene.mountainScale", "scene.ambientIntensity", "material.faceMode", "material.roughness", "material.clearcoat", "material.spectralTint", "material.surfaceMode", "material.surfaceAmount", "material.surfaceScale"],
        invalidatedBy: ["scene.preset", "scene.skyGradient", "scene.groundGradient", "scene.paletteMode", "scene.horizon", "scene.horizonSharpness", "scene.mountainShape", "scene.mountainCharacter", "scene.mountainScale", "scene.ambientIntensity", "material.faceMode", "material.roughness", "material.clearcoat", "material.spectralTint", "material.surfaceMode", "material.surfaceAmount", "material.surfaceScale", "material.extrusionMode", "material.extrusionColor"],
        cacheKey: ["reflectionTexture", "material.extrusionMode"],
      },
      {
        id: "scene-render",
        kind: "rasterize",
        runsOn: "gpu",
        output: "preview",
        quality: "retina",
        inputs: ["font-geometry", "material-nodes", "appearance.plateMode", "canvas.renderScale"],
        invalidatedBy: ["font-geometry", "material-nodes", "appearance.plateMode", "canvas.size.width", "canvas.size.height", "canvas.renderScale"],
        cacheKey: ["font-geometry", "material-nodes", "appearance.plateMode", "canvas.size.width", "canvas.size.height", "canvas.renderScale"],
      },
      {
        id: "optical-stack",
        kind: "composite",
        runsOn: "gpu",
        output: "preview",
        quality: "retina",
        inputs: ["scene-render", "optics.bloom", "optics.halation", "optics.blackMist", "optics.flare", "optics.flareIntensity", "optics.grain", "optics.vignette"],
        invalidatedBy: ["scene-render", "optics.bloom", "optics.halation", "optics.blackMist", "optics.flare", "optics.flareIntensity", "optics.grain", "optics.vignette"],
        cacheKey: ["renderer", "scene", "camera", "shared-highlight-pyramid"],
      },
      {
        id: "png-export",
        kind: "export",
        runsOn: "export-only",
        output: "export",
        quality: "export",
        inputs: ["optical-stack", "export.image.format", "export.image.resolution", "export.includeBackground"],
        invalidatedBy: ["actions.deliver", "export.image.format", "export.image.resolution", "export.includeBackground"],
      },
    ],
    interactionInvalidation: [
      {
        interaction: "control-change",
        targets: allControlTargets,
        invalidates: ["font-geometry", "material-nodes", "scene-render", "optical-stack"],
      },
      {
        interaction: "control-drag",
        targets: dragTargets,
        invalidates: ["font-geometry", "material-nodes", "scene-render", "optical-stack"],
      },
      {
        interaction: "viewport-drag",
        targets: ["canvas.viewport.offset"],
        invalidates: ["optical-stack"],
        mustNotInvalidate: ["font-geometry", "material-nodes", "scene-render"],
      },
      {
        interaction: "viewport-zoom",
        targets: ["canvas.viewport.zoom"],
        invalidates: ["optical-stack"],
        mustNotInvalidate: ["font-geometry", "material-nodes", "scene-render"],
      },
      {
        interaction: "export",
        targets: ["actions.deliver", "export.image.format", "export.image.resolution"],
        invalidates: ["png-export"],
        mustNotInvalidate: ["font-geometry", "material-nodes"],
      },
    ],
  },
});

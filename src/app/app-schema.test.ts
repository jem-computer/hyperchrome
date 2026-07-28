import { describe, expect, it } from "vitest";

import { appPerformance } from "./app-performance";
import { appSchema } from "./app-schema";

describe("appSchema", () => {
  it("publishes the Infinite Chrome Toolcraft product contract", () => {
    expect(appSchema.canvas.draggable).toBe(false);
    expect(appSchema.canvas.enabled).toBe(true);
    expect(appSchema.canvas.sizing).toEqual({ mode: "editable-output" });
    expect(appSchema.canvas.upload).toBe(false);
    expect(appSchema.panels.controls?.sections[0]?.title).toBe("Setup");
    expect(appSchema.panels.controls?.sections[0]?.controls.settingsTransfer).toMatchObject({
      target: "runtime.settingsTransfer",
      type: "settingsTransfer",
    });
    expect(appSchema.panels.controls?.sections[0]?.controls.canvasAspectRatio).toMatchObject({
      target: "canvas.aspectRatio",
      type: "aspectRatio",
    });
    expect(appSchema.panels.controls?.sections[0]?.controls.canvasWidth).toMatchObject({
      target: "canvas.size.width",
      type: "text",
    });
    expect(appSchema.panels.controls?.sections[0]?.controls.canvasHeight).toMatchObject({
      target: "canvas.size.height",
      type: "text",
    });
    expect(appSchema.panels.layers).toBeUndefined();
    expect(appSchema.panels.timeline).toBeUndefined();
    expect(appSchema.persistence).toMatchObject({
      key: "toolcraft:infinite-chrome:state:v8",
      storage: "localStorage",
      version: 8,
    });
    expect(appSchema.toolbar).toEqual({
      history: true,
      radar: true,
      theme: false,
      zoom: true,
    });
    expect(appSchema.assembly.components).toEqual([
      "canvas",
      "controlsPanel",
      "toolbar",
    ]);
    expect(appSchema.assembly.capabilities).toEqual(
      expect.arrayContaining([
        "canvas.editableSize",
        "canvas.renderScale",
        "controls.defaults",
        "controls.panel",
        "history.undoRedo",
        "panels.doubleClickReset",
        "panels.draggable",
        "panels.snap",
        "toolbar.history",
        "toolbar.radar",
        "toolbar.zoom",
      ]),
    );
    expect(appSchema.assembly.capabilities).not.toContain("timeline.playback");
    expect(appSchema.assembly.capabilities).not.toContain("timeline.keyframes");
    expect(appSchema.assembly.commands).toEqual(
      expect.arrayContaining([
        "canvas.center",
        "canvas.setSize",
        "canvas.zoomIn",
        "canvas.zoomOut",
        "canvas.zoomReset",
        "controls.reset",
        "controls.resetTargets",
        "controls.setValue",
        "history.redo",
        "history.undo",
      ]),
    );
    expect(appSchema.assembly.capabilities).not.toContain("canvas.upload");
    expect(appSchema.assembly.commands).not.toContain("timeline.setCurrentTime");
  });

  it("publishes the current product control sections", () => {
    expect(
      appSchema.panels.controls?.sections.map((section) => section.title),
    ).toEqual([
      "Setup",
      "Typography",
      "Environment",
      "Mountain Range",
      "Camera Plate",
      "Geometry",
      "Vanishing Point",
      "Material",
      "Surface",
      "Optics",
      "Background",
      "Image Export",
      "Export",
    ]);
    expect(appSchema.panels.layers).toBeUndefined();
    expect(appSchema.panels.timeline).toBeUndefined();
  });

  it("keeps the still-image product free of timeline behavior", () => {
    expect(appSchema.assembly.capabilities).not.toContain("timeline.playback");
    expect(appSchema.assembly.capabilities).not.toContain("timeline.keyframes");
    expect(appSchema.assembly.commands).not.toContain("timeline.toggleControlKeyframes");
    expect(appSchema.assembly.commands).not.toContain("timeline.moveKeyframe");
  });

  it("publishes product-specific workload and renderer performance coverage", () => {
    expect(appPerformance.usesCustomRenderer).toBe(true);
    expect(appPerformance.rendererStrategy).toBe("webgpu");
    expect(appPerformance.scenarios.length).toBeGreaterThan(40);
    expect(appPerformance.workloadTargets).toEqual(
      expect.arrayContaining([
        "type.tracking",
        "geometry.bevel",
        "material.surfaceScale",
        "export.image.resolution",
      ]),
    );
  });
});

import { readFileSync } from "node:fs";

import * as THREE from "three/webgpu";
import { describe, expect, it } from "vitest";

import {
  createChromeMaterials,
  resolveFaceMaterialResponse,
  resolveSurfaceProfile,
} from "./material";
import { infiniteChromeDefaultPreset } from "./presets";

describe("chrome material updates", () => {
  it("updates continuous values without replacing the material objects", () => {
    const preset = structuredClone(infiniteChromeDefaultPreset);
    preset.material.extrusionMode = "anodized";
    const texture = new THREE.Texture();
    const bundle = createChromeMaterials(preset, texture);
    const [face, side] = bundle.materials;

    const updated = structuredClone(preset);
    updated.material.roughness = 0.42;
    updated.material.clearcoat = 0.58;
    updated.material.spectralTint = 0.74;
    updated.material.extrusionColor = "#F06A3C";
    updated.material.surfaceAmount = 0.68;
    updated.material.surfaceMode = "weathered";
    updated.material.surfaceScale = 2.4;
    bundle.update(updated);

    expect(bundle.materials[0]).toBe(face);
    expect(bundle.materials[1]).toBe(side);
    expect(face.roughness).toBeCloseTo(0.42 * 0.8);
    expect(face.clearcoat).toBeCloseTo(0.58 * 0.72);
    expect(face.iridescence).toBeCloseTo(0.74 * 0.35);
    expect(face.envNode).toBeTruthy();
    expect(face.clearcoatNode).toBeTruthy();
    expect(face.iridescenceNode).toBeTruthy();
    expect(face.normalNode).toBeTruthy();
    expect(side.color.getHexString().toUpperCase()).toBe("F06A3C");

    bundle.dispose();
    texture.dispose();
  });

  it("keeps surface character procedural and disables perturbation for polished chrome", () => {
    expect(resolveSurfaceProfile("polished").gain).toBe(0);
    expect(resolveSurfaceProfile("hand-polished").axis).toEqual([0.55, 2.6, 0.55]);
    expect(resolveSurfaceProfile("brushed").axis[1]).toBeGreaterThan(10);
    expect(resolveSurfaceProfile("weathered").axis[0]).toBeGreaterThan(2);

    const source = readFileSync(new URL("./material.ts", import.meta.url), "utf8");
    expect(source).toContain("mx_fractal_noise_float");
    expect(source).toContain("face.normalNode");
    expect(source).not.toContain("normalMap");
  });

  it("samples the complete reflection texture without a color replacement LUT", () => {
    const source = readFileSync(new URL("./material.ts", import.meta.url), "utf8");
    expect(source).toContain("face.envNode = faceReflection.add(coatLobe)");
    expect(source).not.toContain("createChromeToneTexture");
    expect(source).not.toContain("toneStrength");
  });

  it("gives Mirror, Coat, and Mixed distinct response semantics", () => {
    const mirror = resolveFaceMaterialResponse("mirror", 1);
    const coat = resolveFaceMaterialResponse("clearcoat", 1);
    const mixed = resolveFaceMaterialResponse("mixed", 1);

    expect(mirror.planarMix).toBeGreaterThan(0.95);
    expect(mirror.clearcoat).toBe(0);
    expect(coat.planarMix).toBeLessThan(0.15);
    expect(coat.clearcoat).toBe(1);
    expect(mixed.planarMix).toBeGreaterThan(coat.planarMix);
    expect(mixed.planarMix).toBeLessThan(mirror.planarMix);
    expect(mixed.clearcoat).toBeGreaterThan(0);
    expect(new Set([mirror.gain, coat.gain, mixed.gain]).size).toBe(3);
  });

  it("keeps clearcoat and spectral nodes compiled when controls start at zero", () => {
    const preset = structuredClone(infiniteChromeDefaultPreset);
    preset.material.clearcoat = 0;
    preset.material.spectralTint = 0;
    const texture = new THREE.Texture();
    const bundle = createChromeMaterials(preset, texture);
    const face = bundle.materials[0];

    expect(face.clearcoatNode).toBeTruthy();
    expect(face.iridescenceNode).toBeTruthy();
    const updated = structuredClone(preset);
    updated.material.faceMode = "clearcoat";
    updated.material.clearcoat = 1;
    updated.material.spectralTint = 1;
    bundle.update(updated);
    expect(face.clearcoat).toBe(1);
    expect(face.iridescence).toBe(0.35);

    bundle.dispose();
    texture.dispose();
  });
});

import { readFileSync } from "node:fs";

import * as THREE from "three/webgpu";
import { describe, expect, it } from "vitest";

import { createChromeMaterials } from "./material";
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
    bundle.update(updated);

    expect(bundle.materials[0]).toBe(face);
    expect(bundle.materials[1]).toBe(side);
    expect(face.roughness).toBeCloseTo(0.42 * 0.72);
    expect(face.clearcoat).toBeCloseTo(0.58);
    expect(face.iridescence).toBeCloseTo(0.74 * 0.08);
    expect(face.envNode).toBeTruthy();
    expect(side.color.getHexString().toUpperCase()).toBe("F06A3C");

    bundle.dispose();
    texture.dispose();
  });

  it("samples the complete reflection texture without a color replacement LUT", () => {
    const source = readFileSync(new URL("./material.ts", import.meta.url), "utf8");
    expect(source).toContain("face.envNode = faceReflection.mul");
    expect(source).not.toContain("createChromeToneTexture");
    expect(source).not.toContain("toneStrength");
  });
});

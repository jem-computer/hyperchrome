import * as THREE from "three/webgpu";
import { abs, equirectUV, float, mix, normalWorld, positionLocal, reflectVector, smoothstep, texture, uniform, vec2 } from "three/tsl";

import {
  createChromeToneTexture,
  getInfiniteChromeTonePreset,
  updateChromeToneTexture,
} from "./tones";
import type { InfiniteChromePreset } from "./types";

export type ChromeMaterialBundle = {
  dispose: () => void;
  materials: [THREE.MeshPhysicalNodeMaterial, THREE.MeshPhysicalNodeMaterial];
  update: (preset: InfiniteChromePreset) => void;
};

export function createChromeMaterials(
  preset: InfiniteChromePreset,
  reflectionTexture: THREE.Texture,
): ChromeMaterialBundle {
  const face = new THREE.MeshPhysicalNodeMaterial();
  face.name = "InfiniteChromeFace";
  face.color = new THREE.Color("#DCE6EC");
  face.metalness = 1;
  face.envMapIntensity = 3.25;
  face.iridescenceIOR = 1.45;
  face.iridescenceThicknessRange = [90, 460];
  const reflectionMipBias = uniform(0.12 + preset.material.roughness * 0.95);
  const reflectionUv = equirectUV(reflectVector);
  const physicalReflection = texture(reflectionTexture, reflectionUv).bias(reflectionMipBias).rgb;
  const planarProbeUv = vec2(
    positionLocal.x.mul(0.072).add(0.5).add(reflectVector.x.mul(0.16)),
    positionLocal.y.mul(0.43).add(0.5).add(reflectVector.y.mul(0.12)),
  );
  const planarReflection = texture(reflectionTexture, planarProbeUv).bias(reflectionMipBias.add(0.28)).rgb;
  const frontFaceWeight = smoothstep(float(0.38), float(0.92), abs(normalWorld.z));
  const faceReflection = preset.material.faceMode === "mirror"
    ? mix(physicalReflection, planarReflection, frontFaceWeight.mul(0.98))
    : preset.material.faceMode === "clearcoat"
      ? mix(physicalReflection, planarReflection, frontFaceWeight.mul(0.24))
      : mix(physicalReflection, planarReflection, frontFaceWeight.mul(0.9));
  const initialTone = preset.material.toneMap
    ?? getInfiniteChromeTonePreset(preset.material.tonePreset);
  const faceToneTexture = createChromeToneTexture(initialTone.face);
  const bevelToneTexture = createChromeToneTexture(initialTone.bevel);
  const physicalGain = preset.material.faceMode === "clearcoat" ? 1.9 : 2.35;
  // The ChromeTone ramps are authored across the reflected vertical field. A
  // front face follows the planar environment probe while angled bevels follow
  // the reflected skybox direction, preserving both the poster bands and the
  // material response when the object or camera moves.
  const toneCoordinate = mix(reflectionUv.y, planarProbeUv.y.clamp(), frontFaceWeight).clamp();
  const faceTone = texture(faceToneTexture, vec2(toneCoordinate, 0.5)).rgb;
  const bevelTone = texture(bevelToneTexture, vec2(toneCoordinate, 0.5)).rgb;
  const authoredTone = mix(bevelTone, faceTone, frontFaceWeight);
  const toneStrength = uniform(
    preset.material.tonePreset === "physical" ? 0 : preset.material.toneStrength,
  );
  const physicalResponse = faceReflection.mul(physicalGain);
  const normalizedReflection = faceReflection.div(faceReflection.add(1));
  const authoredResponse = authoredTone
    .mul(preset.material.faceMode === "clearcoat" ? 0.22 : 0.28)
    .add(normalizedReflection.mul(0.05));
  // A linear blend lets a small amount of HDR reflection overpower a nearly
  // complete tone treatment. Squaring the physical remainder makes Strength
  // perceptual while preserving an exact physical material at zero.
  const physicalRemainder = toneStrength.oneMinus().mul(toneStrength.oneMinus());
  face.envNode = mix(authoredResponse, physicalResponse, physicalRemainder);

  const updateFace = (next: InfiniteChromePreset): void => {
    face.roughness = Math.max(
      0.018,
      next.material.roughness * (next.material.faceMode === "clearcoat" ? 1.05 : 0.72),
    );
    face.clearcoat = next.material.faceMode === "mirror" ? 0.28 : next.material.clearcoat;
    face.clearcoatRoughness = Math.max(0.02, next.material.roughness * 0.28);
    face.iridescence = next.material.spectralTint * 0.08;
    reflectionMipBias.value = 0.12 + next.material.roughness * 0.95;
    const nextTone = next.material.toneMap
      ?? getInfiniteChromeTonePreset(next.material.tonePreset);
    updateChromeToneTexture(faceToneTexture, nextTone.face);
    updateChromeToneTexture(bevelToneTexture, nextTone.bevel);
    toneStrength.value = next.material.tonePreset === "physical"
      ? 0
      : THREE.MathUtils.clamp(next.material.toneStrength, 0, 1);
  };

  if (preset.material.extrusionMode === "chrome") {
    const materials: ChromeMaterialBundle["materials"] = [face, face];
    updateFace(preset);
    return {
      materials,
      update: updateFace,
      dispose: () => {
        face.dispose();
        faceToneTexture.dispose();
        bevelToneTexture.dispose();
      },
    };
  }

  const side = new THREE.MeshPhysicalNodeMaterial();
  side.name = "InfiniteChromeExtrusion";
  side.metalness = preset.material.extrusionMode === "brushed" ? 1 : 0.82;
  side.roughness = preset.material.extrusionMode === "brushed" ? 0.34 : 0.22;
  side.clearcoat = 0.72;
  side.clearcoatRoughness = 0.18;
  side.envMapIntensity = 1.8;
  const sideColor = preset.material.extrusionMode === "brushed" ? "#B5AFA1" : preset.material.extrusionColor;
  const sideColorUniform = uniform(new THREE.Color(sideColor));
  side.color = new THREE.Color(sideColor);
  side.colorNode = sideColorUniform.mul(
    mix(float(0.62), float(1.28), normalWorld.y.mul(0.5).add(0.5).clamp()),
  );
  const materials: ChromeMaterialBundle["materials"] = [face, side];
  const update = (next: InfiniteChromePreset): void => {
    updateFace(next);
    const nextSideColor = next.material.extrusionMode === "brushed"
      ? "#B5AFA1"
      : next.material.extrusionColor;
    side.color.set(nextSideColor);
    sideColorUniform.value.set(nextSideColor);
  };
  update(preset);
  return {
    materials,
    update,
    dispose: () => {
      face.dispose();
      side.dispose();
      faceToneTexture.dispose();
      bevelToneTexture.dispose();
    },
  };
}

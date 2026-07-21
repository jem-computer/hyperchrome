import * as THREE from "three/webgpu";
import { abs, equirectUV, float, mix, normalWorld, positionLocal, reflectVector, smoothstep, texture, uniform, vec2, vec3 } from "three/tsl";

import type { InfiniteChromePreset } from "./types";

export type ChromeMaterialBundle = {
  dispose: () => void;
  materials: [THREE.MeshPhysicalNodeMaterial, THREE.MeshPhysicalNodeMaterial];
  update: (preset: InfiniteChromePreset) => void;
};

export type FaceMaterialResponse = {
  clearcoat: number;
  gain: number;
  planarMix: number;
  roughnessScale: number;
};

export function resolveFaceMaterialResponse(
  mode: InfiniteChromePreset["material"]["faceMode"],
  clearcoat: number,
): FaceMaterialResponse {
  if (mode === "mirror") {
    return { clearcoat: 0, gain: 2.42, planarMix: 0.995, roughnessScale: 0.62 };
  }
  if (mode === "clearcoat") {
    return { clearcoat, gain: 1.74, planarMix: 0.08, roughnessScale: 1.08 };
  }
  return { clearcoat: clearcoat * 0.72, gain: 2.08, planarMix: 0.58, roughnessScale: 0.8 };
}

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
  const planarMix = uniform(0.58);
  const responseGain = uniform(2.08);
  const clearcoatStrength = uniform(preset.material.clearcoat * 0.72);
  const clearcoatRoughness = uniform(Math.max(0.02, preset.material.roughness * 0.28));
  const spectralStrength = uniform(preset.material.spectralTint);
  const physicalReflection = texture(reflectionTexture, equirectUV(reflectVector)).bias(reflectionMipBias).rgb;
  const planarProbeUv = vec2(
    positionLocal.x.mul(0.072).add(0.5).add(reflectVector.x.mul(0.16)),
    positionLocal.y.mul(0.43).add(0.5).add(reflectVector.y.mul(0.12)),
  );
  const planarReflection = texture(reflectionTexture, planarProbeUv).bias(reflectionMipBias.add(0.28)).rgb;
  const frontFaceWeight = smoothstep(float(0.38), float(0.92), abs(normalWorld.z));
  const faceReflection = mix(physicalReflection, planarReflection, frontFaceWeight.mul(planarMix));
  const coatLobe = physicalReflection.mul(clearcoatStrength).mul(frontFaceWeight).mul(0.24);
  const grazingBias = normalWorld.y.mul(0.5).add(0.5).clamp();
  const spectralColor = mix(
    vec3(1),
    mix(vec3(1.1, 0.82, 0.7), vec3(0.72, 0.91, 1.12), grazingBias),
    spectralStrength.mul(0.34),
  );
  face.envNode = faceReflection.add(coatLobe).mul(responseGain).mul(spectralColor);
  face.clearcoatNode = clearcoatStrength;
  face.clearcoatRoughnessNode = clearcoatRoughness;
  face.iridescenceNode = spectralStrength.mul(0.35);

  const updateFace = (next: InfiniteChromePreset): void => {
    const response = resolveFaceMaterialResponse(next.material.faceMode, next.material.clearcoat);
    face.roughness = Math.max(
      0.018,
      next.material.roughness * response.roughnessScale,
    );
    face.clearcoat = response.clearcoat;
    face.clearcoatRoughness = Math.max(0.02, next.material.roughness * 0.28);
    face.iridescence = next.material.spectralTint * 0.35;
    face.iridescenceIOR = 1.35 + next.material.spectralTint * 0.42;
    face.iridescenceThicknessRange = [90, 260 + next.material.spectralTint * 420];
    reflectionMipBias.value = 0.12 + next.material.roughness * 0.95;
    planarMix.value = response.planarMix;
    responseGain.value = response.gain;
    clearcoatStrength.value = response.clearcoat;
    clearcoatRoughness.value = face.clearcoatRoughness;
    spectralStrength.value = next.material.spectralTint;
  };

  if (preset.material.extrusionMode === "chrome") {
    const materials: ChromeMaterialBundle["materials"] = [face, face];
    updateFace(preset);
    return {
      materials,
      update: updateFace,
      dispose: () => face.dispose(),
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
    },
  };
}

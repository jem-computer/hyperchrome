import * as THREE from "three/webgpu";
import {
  float,
  length,
  nodeObject,
  pass,
  screenUV,
  smoothstep,
  uniform,
  vec2,
  vec4,
} from "three/tsl";
import { bloom } from "three/addons/tsl/display/BloomNode.js";
import { film } from "three/addons/tsl/display/FilmNode.js";

import type { InfiniteChromePreset } from "./types";

function asTslVec4Node(value: unknown): ReturnType<typeof vec4> {
  return nodeObject(value as never) as unknown as ReturnType<typeof vec4>;
}

export type InfiniteChromeOpticalPipeline = {
  bloomNode: ReturnType<typeof bloom>;
  instance: string;
  pipeline: THREE.RenderPipeline;
  uniforms: {
    blackMist: ReturnType<typeof uniform>;
    bloom: ReturnType<typeof uniform>;
    grain: ReturnType<typeof uniform>;
    halation: ReturnType<typeof uniform>;
    vignette: ReturnType<typeof uniform>;
  };
};

let pipelineBuildCount = 0;

export function createInfiniteChromeOpticalPipeline(
  renderer: THREE.WebGPURenderer,
  scene: THREE.Scene,
  camera: THREE.Camera,
  preset: InfiniteChromePreset,
): InfiniteChromeOpticalPipeline {
  const pipeline = new THREE.RenderPipeline(renderer);
  const scenePass = pass(scene, camera);
  const sceneColor = scenePass.getTextureNode("output");
  const bloomNode = bloom(sceneColor, 1, 0.68, 0.66);
  const glow = asTslVec4Node(bloomNode);
  const uniforms = {
    blackMist: uniform(preset.optics.blackMist),
    bloom: uniform(preset.optics.bloom),
    grain: uniform(preset.optics.grain),
    halation: uniform(preset.optics.halation),
    vignette: uniform(preset.optics.vignette),
  };

  let output = sceneColor
    .add(glow.mul(uniforms.bloom))
    .mul(float(1).sub(uniforms.blackMist.mul(0.055)))
    .add(glow.mul(uniforms.blackMist).mul(0.42).mul(vec4(0.98, 0.91, 0.82, 1)))
    .add(glow.mul(uniforms.halation).mul(0.72).mul(vec4(1, 0.2, 0.055, 1)));
  const edge = smoothstep(float(0.28), float(0.76), length(screenUV.sub(vec2(0.5))));
  output = output.mul(float(1).sub(edge.mul(uniforms.vignette)));
  pipeline.outputNode = asTslVec4Node(film(output, uniforms.grain));

  pipelineBuildCount += 1;
  const pipelineInstance = String(pipelineBuildCount);
  renderer.domElement.dataset.infiniteChromeOpticalPipelines = "1";
  renderer.domElement.dataset.infiniteChromeBloomPyramids = "1";
  renderer.domElement.dataset.infiniteChromePipelineBuilds = String(pipelineBuildCount);
  renderer.domElement.dataset.infiniteChromePipelineInstance = pipelineInstance;
  return { bloomNode, instance: pipelineInstance, pipeline, uniforms };
}

export function updateInfiniteChromeOpticalPipeline(
  opticalPipeline: InfiniteChromeOpticalPipeline,
  preset: InfiniteChromePreset,
): void {
  opticalPipeline.uniforms.blackMist.value = preset.optics.blackMist;
  opticalPipeline.uniforms.bloom.value = preset.optics.bloom;
  opticalPipeline.uniforms.grain.value = preset.optics.grain;
  opticalPipeline.uniforms.halation.value = preset.optics.halation;
  opticalPipeline.uniforms.vignette.value = preset.optics.vignette;
}

export function disposeInfiniteChromeOpticalPipeline(
  opticalPipeline: InfiniteChromeOpticalPipeline,
  renderer: THREE.WebGPURenderer,
): void {
  opticalPipeline.bloomNode.dispose();
  opticalPipeline.pipeline.dispose();
  if (renderer.domElement.dataset.infiniteChromePipelineInstance === opticalPipeline.instance) {
    renderer.domElement.dataset.infiniteChromeOpticalPipelines = "0";
    renderer.domElement.dataset.infiniteChromeBloomPyramids = "0";
  }
}

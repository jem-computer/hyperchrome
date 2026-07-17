import { Canvas } from "@react-three/fiber";
import * as React from "react";
import * as THREE from "three/webgpu";

import {
  InfiniteChromeEnvironment,
  InfiniteChromeMaterial,
  InfiniteChromePostprocessing,
  InfiniteChromeProvider,
  InfiniteChromeScene,
  infiniteChromeDefaultPreset,
  type InfiniteChromeCaptureController,
} from "@impeccable/infinite-chrome";

export function ExistingCanvasExample(): React.JSX.Element {
  const captureRef = React.useRef<InfiniteChromeCaptureController>(null);

  return (
    <Canvas
      camera={{ fov: 35, position: [0, 0, 7] }}
      frameloop="demand"
      gl={async (props) => {
        const renderer = new THREE.WebGPURenderer({
          ...(props as ConstructorParameters<typeof THREE.WebGPURenderer>[0]),
          antialias: true,
        });
        await renderer.init();
        return renderer as never;
      }}
    >
      <InfiniteChromeScene orbit={false} preset={infiniteChromeDefaultPreset} ref={captureRef} />
    </Canvas>
  );
}

export function ArbitraryMeshExample(): React.JSX.Element {
  return (
    <Canvas>
      <InfiniteChromeProvider preset={infiniteChromeDefaultPreset}>
        <InfiniteChromeEnvironment previewBackdrop="external" />
        <mesh>
          <torusKnotGeometry args={[1, 0.3, 192, 32]} />
          <InfiniteChromeMaterial />
        </mesh>
        <InfiniteChromePostprocessing />
      </InfiniteChromeProvider>
    </Canvas>
  );
}

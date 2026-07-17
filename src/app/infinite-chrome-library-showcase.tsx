import { Canvas } from "@react-three/fiber";
import * as THREE from "three/webgpu";

import {
  InfiniteChromeEnvironment,
  InfiniteChromeLights,
  InfiniteChromeMaterial,
  InfiniteChromePostprocessing,
  InfiniteChromeProvider,
  infiniteChromeDefaultPreset,
} from "@/infinite-chrome";

export function InfiniteChromeLibraryShowcase(): React.JSX.Element {
  return (
    <main
      data-infinite-chrome-library-showcase
      style={{ background: "#03040a", height: "100dvh", width: "100dvw" }}
    >
      <Canvas
        camera={{ fov: 34, near: 0.1, far: 100, position: [0, 0.15, 7.2] }}
        dpr={1.25}
        frameloop="demand"
        gl={async (props) => {
          const renderer = new THREE.WebGPURenderer({
            ...(props as ConstructorParameters<typeof THREE.WebGPURenderer>[0]),
            alpha: true,
            antialias: true,
          });
          renderer.toneMapping = THREE.ACESFilmicToneMapping;
          renderer.toneMappingExposure = 1.04;
          await renderer.init();
          return renderer as never;
        }}
      >
        <InfiniteChromeProvider
          backdropTexture={null}
          preset={infiniteChromeDefaultPreset}
        >
          <color attach="background" args={["#050716"]} />
          <InfiniteChromeEnvironment previewBackdrop="external" />
          <InfiniteChromeLights />
          <mesh rotation={[0.28, -0.48, 0.04]} scale={1.3}>
            <torusKnotGeometry args={[1, 0.34, 256, 48]} />
            <InfiniteChromeMaterial />
          </mesh>
          <InfiniteChromePostprocessing />
        </InfiniteChromeProvider>
      </Canvas>
    </main>
  );
}

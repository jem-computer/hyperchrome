import * as THREE from "three/webgpu";

export function applyOnePointPerspective(
  geometry: THREE.BufferGeometry,
  {
    depth,
    lineOffsetY,
    perspective,
    vanishingPoint,
  }: {
    depth: number;
    lineOffsetY: number;
    perspective: number;
    vanishingPoint: [number, number];
  },
): void {
  const positions = geometry.getAttribute("position");
  const vanishingX = vanishingPoint[0] * 4.4;
  const vanishingY = vanishingPoint[1] * 3.1 - lineOffsetY;
  const boundedPerspective = THREE.MathUtils.clamp(perspective, 0, 0.75);

  for (let index = 0; index < positions.count; index += 1) {
    const x = positions.getX(index);
    const y = positions.getY(index);
    const z = positions.getZ(index);
    const tailT = THREE.MathUtils.clamp((depth / 2 - z) / Math.max(depth, 0.001), 0, 1);
    const pull = tailT * boundedPerspective * 0.46;
    positions.setXYZ(
      index,
      THREE.MathUtils.lerp(x, vanishingX, pull),
      THREE.MathUtils.lerp(y, vanishingY, pull),
      z,
    );
  }

  positions.needsUpdate = true;
}

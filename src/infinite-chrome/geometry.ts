import * as THREE from "three/webgpu";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import type { Font } from "three/addons/loaders/FontLoader.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

type TriangleBounds = {
  maxZ: number;
  minZ: number;
};

export function resolveInsetBevelThickness(bevel: number, depth: number): number {
  return Math.min(bevel * 0.82, depth * 0.42);
}

export function mergeGeometryParts(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const merged = mergeGeometries(parts, false);
  if (!merged) throw new Error("Unable to assemble geometry parts.");

  let offset = 0;
  for (const part of parts) {
    for (const group of part.groups) {
      merged.addGroup(group.start + offset, group.count, group.materialIndex);
    }
    offset += part.getAttribute("position").count;
  }
  return merged;
}

function materialIndexAt(geometry: THREE.BufferGeometry, vertexOffset: number): number {
  return geometry.groups.find(
    (group) => vertexOffset >= group.start && vertexOffset < group.start + group.count,
  )?.materialIndex ?? 0;
}

/**
 * TextGeometry is non-indexed, so its front lid and bevel can be separated by
 * triangle without changing the glyph outline. Group runs are rebuilt so the
 * face/extrusion material split survives the operation.
 */
export function filterGeometryTriangles(
  source: THREE.BufferGeometry,
  keep: (bounds: TriangleBounds) => boolean,
  materialOverride?: number,
): THREE.BufferGeometry {
  if (source.index) throw new Error("Inset bevel filtering requires non-indexed geometry.");

  const output = new THREE.BufferGeometry();
  const sourcePosition = source.getAttribute("position");
  const keptTriangles: number[] = [];

  for (let vertexOffset = 0; vertexOffset < sourcePosition.count; vertexOffset += 3) {
    const z0 = sourcePosition.getZ(vertexOffset);
    const z1 = sourcePosition.getZ(vertexOffset + 1);
    const z2 = sourcePosition.getZ(vertexOffset + 2);
    if (keep({ minZ: Math.min(z0, z1, z2), maxZ: Math.max(z0, z1, z2) })) {
      keptTriangles.push(vertexOffset);
    }
  }

  for (const [name, attribute] of Object.entries(source.attributes)) {
    const values: number[] = [];
    for (const vertexOffset of keptTriangles) {
      for (let localVertex = 0; localVertex < 3; localVertex += 1) {
        for (let component = 0; component < attribute.itemSize; component += 1) {
          values.push(attribute.getComponent(vertexOffset + localVertex, component));
        }
      }
    }
    output.setAttribute(
      name,
      new THREE.Float32BufferAttribute(values, attribute.itemSize, attribute.normalized),
    );
  }

  let currentMaterial: number | undefined;
  let currentStart = 0;
  for (let triangleIndex = 0; triangleIndex < keptTriangles.length; triangleIndex += 1) {
    const nextMaterial = materialOverride ?? materialIndexAt(source, keptTriangles[triangleIndex]);
    const outputOffset = triangleIndex * 3;
    if (currentMaterial === undefined) {
      currentMaterial = nextMaterial;
      currentStart = outputOffset;
    } else if (nextMaterial !== currentMaterial) {
      output.addGroup(currentStart, outputOffset - currentStart, currentMaterial);
      currentMaterial = nextMaterial;
      currentStart = outputOffset;
    }
  }
  if (currentMaterial !== undefined) {
    output.addGroup(currentStart, keptTriangles.length * 3 - currentStart, currentMaterial);
  }

  return output;
}

export function createInsetExtrusionBodyGeometry({
  bevel,
  curveSegments,
  depth,
  font,
  size,
  text,
}: {
  bevel: number;
  curveSegments: number;
  depth: number;
  font: Font;
  size: number;
  text: string;
}): THREE.BufferGeometry {
  const epsilon = 0.0001;
  const source = new TextGeometry(text, {
    font,
    size,
    depth,
    curveSegments,
    bevelEnabled: true,
    bevelSegments: 0,
    bevelSize: bevel,
    bevelThickness: 0,
  });
  const body = filterGeometryTriangles(source, ({ minZ }) => minZ < depth - epsilon);
  source.dispose();
  body.computeBoundingBox();
  body.computeBoundingSphere();
  return body;
}

/**
 * Builds only the recessed front treatment for an inset bevel. The structural
 * rim uses Three's stable outward bevel contour at z=0, the chamfer slopes
 * inward to the untouched glyph face, and that smaller cap sits at
 * -insetThickness. An extrusion built from the same rim contour meets it
 * without inheriting the recessed face profile.
 */
export function createInsetFaceGeometry({
  bevel,
  bevelSegments,
  curveSegments,
  font,
  insetThickness,
  size,
  text,
}: {
  bevel: number;
  bevelSegments: number;
  curveSegments: number;
  font: Font;
  insetThickness: number;
  size: number;
  text: string;
}): THREE.BufferGeometry {
  const epsilon = 0.0001;
  const constructionDepth = 0.001;
  const chamferSource = new TextGeometry(text, {
    font,
    size,
    depth: constructionDepth,
    curveSegments,
    bevelEnabled: true,
    bevelSegments,
    bevelSize: bevel,
    bevelThickness: insetThickness,
  });
  const chamfer = filterGeometryTriangles(
    chamferSource,
    ({ minZ, maxZ }) => (
      minZ >= constructionDepth - epsilon
      && maxZ - minZ > epsilon
    ),
    0,
  );
  chamferSource.dispose();
  chamfer.scale(1, 1, -1);
  chamfer.translate(0, 0, constructionDepth);

  const capSource = new TextGeometry(text, {
    font,
    size,
    depth: constructionDepth,
    curveSegments,
    bevelEnabled: false,
  });
  const cap = filterGeometryTriangles(
    capSource,
    ({ minZ, maxZ }) => (
      minZ >= constructionDepth - epsilon
      && maxZ - minZ <= epsilon
    ),
    0,
  );
  capSource.dispose();
  cap.translate(0, 0, -(constructionDepth + insetThickness));

  const face = mergeGeometryParts([chamfer, cap]);
  chamfer.dispose();
  cap.dispose();
  face.computeBoundingBox();
  face.computeBoundingSphere();
  return face;
}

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

import { describe, expect, it } from "vitest";
import * as THREE from "three/webgpu";
import { FontLoader } from "three/addons/loaders/FontLoader.js";

import gentilisBold from "../../public/fonts/gentilis_bold.typeface.json";

import {
  applyOnePointPerspective,
  createInsetExtrusionBodyGeometry,
  createInsetFaceGeometry,
  filterGeometryTriangles,
  resolveInsetBevelThickness,
} from "./geometry";

const testFont = new FontLoader().parse(gentilisBold);

function boundsAtZ(geometry: THREE.BufferGeometry, targetZ: number, epsilon = 0.0002) {
  const position = geometry.getAttribute("position");
  const xs: number[] = [];
  const ys: number[] = [];
  for (let index = 0; index < position.count; index += 1) {
    if (Math.abs(position.getZ(index) - targetZ) <= epsilon) {
      xs.push(position.getX(index));
      ys.push(position.getY(index));
    }
  }
  return {
    count: xs.length,
    height: Math.max(...ys) - Math.min(...ys),
    width: Math.max(...xs) - Math.min(...xs),
  };
}

describe("resolveInsetBevelThickness", () => {
  it("uses the authored bevel width on a deep extrusion", () => {
    expect(resolveInsetBevelThickness(0.105, 0.42)).toBeCloseTo(0.0861, 6);
  });

  it("keeps the recessed face from cutting through a shallow face-only body", () => {
    expect(resolveInsetBevelThickness(0.105, 0.035)).toBeCloseTo(0.0147, 6);
  });
});

describe("filterGeometryTriangles", () => {
  it("can remove only the front cap while preserving the extrusion triangle", () => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute([
        0, 0, 0.4, 1, 0, 0.4, 0, 1, 0.4,
        0, 0, 0, 1, 0, 0, 1, 0, 0.4,
      ], 3),
    );
    geometry.addGroup(0, 3, 0);
    geometry.addGroup(3, 3, 1);

    const filtered = filterGeometryTriangles(geometry, ({ minZ }) => minZ < 0.4 - 0.0001);
    const position = filtered.getAttribute("position");
    expect(position.count).toBe(3);
    expect(position.getZ(0)).toBe(0);
    expect(position.getZ(1)).toBe(0);
    expect(position.getZ(2)).toBeCloseTo(0.4, 6);
    expect(filtered.groups).toEqual([{ start: 0, count: 3, materialIndex: 1 }]);
  });

  it("can force the complete inset shell onto the reflective face material", () => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute([0, 0, 0.2, 1, 0, 0.25, 0, 1, 0.25], 3),
    );
    geometry.addGroup(0, 3, 1);

    const filtered = filterGeometryTriangles(geometry, () => true, 0);
    expect(filtered.groups).toEqual([{ start: 0, count: 3, materialIndex: 0 }]);
  });
});

describe("createInsetFaceGeometry", () => {
  it("keeps the structural rim larger than the recessed glyph cap", () => {
    const insetThickness = 0.0861;
    const geometry = createInsetFaceGeometry({
      text: "H",
      font: testFont,
      size: 1.6,
      curveSegments: 14,
      bevel: 0.105,
      bevelSegments: 5,
      insetThickness,
    });
    const body = createInsetExtrusionBodyGeometry({
      text: "H",
      font: testFont,
      size: 1.6,
      curveSegments: 14,
      bevel: 0.105,
      depth: 1.16,
    });

    geometry.computeBoundingBox();
    expect(geometry.boundingBox?.max.z).toBeCloseTo(0, 5);
    expect(geometry.boundingBox?.min.z).toBeCloseTo(-insetThickness, 5);

    const outerRim = boundsAtZ(geometry, 0);
    const recessedCap = boundsAtZ(geometry, -insetThickness);
    const bodyFront = boundsAtZ(body, 1.16);
    expect(outerRim.count).toBeGreaterThan(0);
    expect(recessedCap.count).toBeGreaterThan(0);
    expect(recessedCap.width).toBeLessThan(outerRim.width);
    expect(recessedCap.height).toBeLessThan(outerRim.height);
    expect(bodyFront.width).toBeCloseTo(outerRim.width, 5);
    expect(bodyFront.height).toBeCloseTo(outerRim.height, 5);
    expect(geometry.groups.every((group) => group.materialIndex === 0)).toBe(true);

    geometry.dispose();
    body.dispose();
  });
});

describe("applyOnePointPerspective", () => {
  it("keeps the visible face fixed and moves only the extrusion tail", () => {
    const depth = 0.4;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute([
        2, 1, depth / 2,
        2, 1, -depth / 2,
      ], 3),
    );

    applyOnePointPerspective(geometry, {
      depth,
      lineOffsetY: 0.78,
      perspective: 0.5,
      vanishingPoint: [0.5, -0.5],
    });

    const positions = geometry.getAttribute("position");
    expect([positions.getX(0), positions.getY(0)]).toEqual([2, 1]);
    expect(positions.getX(1)).not.toBe(2);
    expect(positions.getY(1)).not.toBe(1);
    expect(positions.getZ(1)).toBeCloseTo(-depth / 2, 6);
  });

  it("uses one world-space vanishing point across stacked lines", () => {
    const depth = 0.4;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, -depth / 2], 3));

    applyOnePointPerspective(geometry, {
      depth,
      lineOffsetY: -0.78,
      perspective: 0.75,
      vanishingPoint: [0, 0],
    });

    const positions = geometry.getAttribute("position");
    expect(positions.getY(0)).toBeGreaterThan(0);
    expect(positions.getY(0) - 0.78).toBeCloseTo(-0.78 * (1 - 0.75 * 0.46), 5);
  });

  it("moves the extrusion tail independently on both vanishing-point axes", () => {
    const depth = 0.4;
    const makeGeometry = () => {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute(
        "position",
        new THREE.Float32BufferAttribute([
          0, 0, depth / 2,
          0, 0, -depth / 2,
        ], 3),
      );
      return geometry;
    };
    const xGeometry = makeGeometry();
    const yGeometry = makeGeometry();

    applyOnePointPerspective(xGeometry, {
      depth,
      lineOffsetY: 0,
      perspective: 0.75,
      vanishingPoint: [1, 0],
    });
    applyOnePointPerspective(yGeometry, {
      depth,
      lineOffsetY: 0,
      perspective: 0.75,
      vanishingPoint: [0, 1],
    });

    const xPositions = xGeometry.getAttribute("position");
    const yPositions = yGeometry.getAttribute("position");
    expect([xPositions.getX(0), xPositions.getY(0)]).toEqual([0, 0]);
    expect([yPositions.getX(0), yPositions.getY(0)]).toEqual([0, 0]);
    expect(xPositions.getX(1)).toBeGreaterThan(0);
    expect(xPositions.getY(1)).toBeCloseTo(0, 6);
    expect(yPositions.getX(1)).toBeCloseTo(0, 6);
    expect(yPositions.getY(1)).toBeGreaterThan(0);
  });
});

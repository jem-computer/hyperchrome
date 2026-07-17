import { describe, expect, it } from "vitest";
import * as THREE from "three/webgpu";
import { applyOnePointPerspective } from "./geometry";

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

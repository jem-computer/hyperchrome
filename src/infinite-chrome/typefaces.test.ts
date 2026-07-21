import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import { describe, expect, it } from "vitest";

import {
  createInfiniteChromeTypefaceMap,
  infiniteChromeTypefaces,
  isInfiniteChromeTypefaceId,
} from "./typefaces";

describe("Infinite Chrome bundled typefaces", () => {
  it("bundles every visible typeface as usable Three outline data", () => {
    const fonts = createInfiniteChromeTypefaceMap();

    expect(infiniteChromeTypefaces).toHaveLength(9);
    expect(infiniteChromeTypefaces.map(({ label }) => label)).toEqual([
      "Monumental Serif",
      "Alfa Slab One",
      "Ultra",
      "Archivo Black",
      "Titan One",
      "Bungee",
      "Audiowide",
      "Wide Display",
      "Condensed Sans",
    ]);

    for (const { id } of infiniteChromeTypefaces) {
      const geometry = new TextGeometry("CHROME", {
        bevelEnabled: true,
        bevelSegments: 1,
        bevelSize: 0.05,
        bevelThickness: 0.04,
        curveSegments: 4,
        depth: 0.2,
        font: fonts[id],
        size: 1,
      });
      expect(geometry.getAttribute("position").count, id).toBeGreaterThan(100);
      geometry.dispose();
    }
  });

  it("rejects stale or arbitrary typeface ids", () => {
    expect(isInfiniteChromeTypefaceId("bungee")).toBe(true);
    expect(isInfiniteChromeTypefaceId("comic-sans")).toBe(false);
  });

  it("reuses parsed typefaces across scene instances", () => {
    expect(createInfiniteChromeTypefaceMap()).toBe(createInfiniteChromeTypefaceMap());
  });
});

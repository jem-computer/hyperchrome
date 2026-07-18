import { describe, expect, it } from "vitest";

import {
  getInfiniteChromeTonePreset,
  infiniteChromeTonePresets,
  sampleChromeToneGradient,
} from "./tones";

describe("Infinite Chrome tone library", () => {
  it("publishes the eight supplied chrome looks plus the physical reflection", () => {
    expect(Object.keys(infiniteChromeTonePresets)).toEqual([
      "physical",
      "desert-chrome-01",
      "desert-chrome-02",
      "blue-sea",
      "pink-cloud",
      "blue-red",
      "eighties-silver",
      "gold",
      "hot-sunset",
    ]);
    expect(getInfiniteChromeTonePreset("desert-chrome-01").source).toEqual({
      face: "DSCT BASE [DEFAULT]",
      bevel: "DSCT BEVEL DEFAULT",
    });
  });

  it("preserves exact Photoshop stop colors and positions", () => {
    const desert = getInfiniteChromeTonePreset("desert-chrome-01");
    expect(desert.face.map(({ color, position }) => ({ color, position }))).toEqual([
      { color: "#7FBCF5", position: 0 },
      { color: "#FFFFFF", position: 0.124 },
      { color: "#EFBA52", position: 0.3 },
      { color: "#C7733B", position: 0.422 },
      { color: "#000000", position: 0.601 },
      { color: "#FFFFFF", position: 0.614 },
      { color: "#1359A7", position: 1 },
    ]);
  });

  it("honors a Photoshop midpoint when sampling the one-dimensional tone map", () => {
    const sampled = sampleChromeToneGradient([
      { color: "#000000", midpoint: 0.25, position: 0 },
      { color: "#FFFFFF", midpoint: 0.5, position: 1 },
    ], 0.25);
    expect(sampled).toEqual([128, 128, 128]);
  });
});

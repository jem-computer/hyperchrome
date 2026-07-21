import { describe, expect, it } from "vitest";

import {
  createChromeToneEnvironmentGradients,
  getInfiniteChromeTonePalette,
  infiniteChromeTonePalettes,
  sampleChromeToneGradient,
} from "./tones";

describe("Infinite Chrome environment palette library", () => {
  it("publishes the eight supplied ChromeTone base gradients as environment sources", () => {
    expect(Object.keys(infiniteChromeTonePalettes)).toEqual([
      "desert-chrome-01",
      "desert-chrome-02",
      "blue-sea",
      "pink-cloud",
      "blue-red",
      "eighties-silver",
      "gold",
      "hot-sunset",
    ]);
    expect(getInfiniteChromeTonePalette("desert-chrome-01").source).toEqual({
      base: "DSCT BASE [DEFAULT]",
    });
  });

  it("preserves exact Photoshop base stop colors and positions", () => {
    const desert = getInfiniteChromeTonePalette("desert-chrome-01");
    expect(desert.stops.map(({ color, position }) => ({ color, position }))).toEqual([
      { color: "#7FBCF5", position: 0 },
      { color: "#FFFFFF", position: 0.124 },
      { color: "#EFBA52", position: 0.3 },
      { color: "#C7733B", position: 0.422 },
      { color: "#000000", position: 0.601 },
      { color: "#FFFFFF", position: 0.614 },
      { color: "#1359A7", position: 1 },
    ]);
  });

  it("honors Photoshop midpoints when sampling environment colors", () => {
    const sampled = sampleChromeToneGradient([
      { color: "#000000", midpoint: 0.25, position: 0 },
      { color: "#FFFFFF", midpoint: 0.5, position: 1 },
    ], 0.25);
    expect(sampled).toEqual([128, 128, 128]);
  });

  it("splits every source ramp into editable sky and ground gradients", () => {
    for (const id of Object.keys(infiniteChromeTonePalettes)) {
      const gradients = createChromeToneEnvironmentGradients(id as keyof typeof infiniteChromeTonePalettes);
      expect(gradients.skyGradient.stops).toHaveLength(7);
      expect(gradients.groundGradient.stops).toHaveLength(7);
      expect(gradients.skyGradient.stops.at(-1)?.color).toBe("#FFFFFF");
      expect(gradients.groundGradient.stops[0]?.color).toMatch(/^#(?:00|01|02|03|04|05|06|07|08|09|0A|0B|0C|0D|0E|0F)/);
    }
  });
});

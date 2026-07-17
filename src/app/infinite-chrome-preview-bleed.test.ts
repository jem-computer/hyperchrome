import { describe, expect, it } from "vitest";

import { resolveBleedTileRange, resolveCoverRect } from "./infinite-chrome-preview-bleed";

describe("resolveCoverRect", () => {
  it("covers a wide editor viewport without letterboxing", () => {
    expect(resolveCoverRect(2048, 1024, 1200, 700)).toEqual({
      height: 700,
      width: 1400,
      x: -100,
      y: 0,
    });
  });

  it("covers a tall editor viewport without letterboxing", () => {
    expect(resolveCoverRect(2048, 1024, 700, 900)).toEqual({
      height: 900,
      width: 1800,
      x: -550,
      y: 0,
    });
  });

  it("extends the authored plate in whole-width tiles across the editor viewport", () => {
    expect(resolveBleedTileRange(150, 653, 1179)).toEqual({
      count: 3,
      startX: -503,
    });
  });
});

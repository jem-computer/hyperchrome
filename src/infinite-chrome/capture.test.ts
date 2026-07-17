import { describe, expect, it } from "vitest";

import { normalizeInfiniteChromeCapturePixels } from "./capture";

describe("Infinite Chrome capture readback", () => {
  it("reuses already tight WebGPU rows without another full-frame allocation", () => {
    const source = new Uint8Array(64 * 4);
    source[0] = 19;
    source[source.length - 1] = 227;

    const result = normalizeInfiniteChromeCapturePixels(source, 64, 1, true);

    expect(result.data.buffer).toBe(source.buffer);
    expect(result.data[0]).toBe(19);
    expect(result.data[result.data.length - 1]).toBe(227);
  });

  it("removes WebGPU row padding without flipping top-origin pixels", () => {
    const source = new Uint8Array(512);
    source.set([1, 2, 3, 4, 5, 6, 7, 8], 0);
    source.set([9, 10, 11, 12, 13, 14, 15, 16], 256);

    const result = normalizeInfiniteChromeCapturePixels(source, 2, 2, true);

    expect([...result.data]).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8,
      9, 10, 11, 12, 13, 14, 15, 16,
    ]);
  });

  it("flips bottom-origin WebGL rows into canvas order", () => {
    const source = new Uint8Array([
      9, 10, 11, 12, 13, 14, 15, 16,
      1, 2, 3, 4, 5, 6, 7, 8,
    ]);

    const result = normalizeInfiniteChromeCapturePixels(source, 2, 2, false);

    expect([...result.data]).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8,
      9, 10, 11, 12, 13, 14, 15, 16,
    ]);
  });
});

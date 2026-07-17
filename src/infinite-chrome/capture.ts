export type InfiniteChromeCaptureController = {
  renderAtSize: (
    width: number,
    height: number,
    includeBackground: boolean,
  ) => Promise<InfiniteChromeCapturePixels>;
};

export type InfiniteChromeCapturePixels = {
  data: Uint8ClampedArray<ArrayBuffer>;
  height: number;
  width: number;
};

let activeController: InfiniteChromeCaptureController | null = null;

export function registerInfiniteChromeCaptureController(
  controller: InfiniteChromeCaptureController | null,
): void {
  activeController = controller;
}

export function getInfiniteChromeCaptureController(): InfiniteChromeCaptureController | null {
  return activeController;
}

export function normalizeInfiniteChromeCapturePixels(
  source: ArrayLike<number>,
  width: number,
  height: number,
  webGpuRows: boolean,
): InfiniteChromeCapturePixels {
  const tightRowBytes = width * 4;
  const sourceRowBytes = webGpuRows ? Math.ceil(tightRowBytes / 256) * 256 : tightRowBytes;
  if (
    webGpuRows &&
    sourceRowBytes === tightRowBytes &&
    ArrayBuffer.isView(source) &&
    source.buffer instanceof ArrayBuffer
  ) {
    return {
      data: new Uint8ClampedArray(
        source.buffer,
        source.byteOffset,
        tightRowBytes * height,
      ),
      height,
      width,
    };
  }

  const sourceBytes = source instanceof Uint8Array ? source : Uint8Array.from(source);
  const data = new Uint8ClampedArray(new ArrayBuffer(tightRowBytes * height));

  for (let outputY = 0; outputY < height; outputY += 1) {
    const sourceY = webGpuRows ? outputY : height - outputY - 1;
    const sourceOffset = sourceY * sourceRowBytes;
    const outputOffset = outputY * tightRowBytes;
    data.set(sourceBytes.subarray(sourceOffset, sourceOffset + tightRowBytes), outputOffset);
  }

  return { data, height, width };
}

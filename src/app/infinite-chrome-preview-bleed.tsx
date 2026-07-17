import * as React from "react";
import type * as THREE from "three/webgpu";

type PreviewBleedProps = {
  anchorRef: React.RefObject<HTMLElement | null>;
  enabled: boolean;
  redrawKey: string;
  texture: THREE.Texture;
  vignette: number;
};

export function resolveCoverRect(
  sourceWidth: number,
  sourceHeight: number,
  targetWidth: number,
  targetHeight: number,
): { height: number; width: number; x: number; y: number } {
  const scale = Math.max(targetWidth / sourceWidth, targetHeight / sourceHeight);
  const width = sourceWidth * scale;
  const height = sourceHeight * scale;
  return {
    height,
    width,
    x: (targetWidth - width) / 2,
    y: (targetHeight - height) / 2,
  };
}

export function resolveBleedTileRange(
  stageX: number,
  stageWidth: number,
  viewportWidth: number,
): { count: number; startX: number } {
  const tilesBefore = Math.ceil(Math.max(stageX, 0) / stageWidth);
  const startX = stageX - tilesBefore * stageWidth;
  const count = Math.ceil((viewportWidth - startX) / stageWidth);
  return { count, startX };
}

function isCanvasImageSource(value: unknown): value is CanvasImageSource & { height: number; width: number } {
  return Boolean(
    value
      && typeof value === "object"
      && "width" in value
      && "height" in value
      && Number(value.width) > 0
      && Number(value.height) > 0,
  );
}

export function InfiniteChromePreviewBleed({
  anchorRef,
  enabled,
  redrawKey,
  texture,
  vignette,
}: PreviewBleedProps): null {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const vignetteRef = React.useRef<HTMLDivElement | null>(null);
  const drawRef = React.useRef<() => void>(() => undefined);
  const enabledRef = React.useRef(enabled);
  const textureRef = React.useRef(texture);

  enabledRef.current = enabled;
  textureRef.current = texture;

  React.useEffect(() => {
    const anchor = anchorRef.current;
    const viewport = anchor?.closest<HTMLElement>('[data-slot="toolcraft-runtime-canvas"]');
    if (!anchor || !viewport) return undefined;

    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.dataset.infiniteChromePreviewBleed = "";
    Object.assign(canvas.style, {
      height: "100%",
      inset: "0",
      pointerEvents: "none",
      position: "absolute",
      width: "100%",
    });
    viewport.prepend(canvas);
    canvasRef.current = canvas;

    const vignetteLayer = document.createElement("div");
    vignetteLayer.setAttribute("aria-hidden", "true");
    vignetteLayer.dataset.infiniteChromePreviewVignette = "";
    Object.assign(vignetteLayer.style, {
      background: "radial-gradient(ellipse at center, transparent 0 56%, #000 100%)",
      inset: "0",
      pointerEvents: "none",
      position: "absolute",
    });
    const dragHighlight = viewport.querySelector<HTMLElement>("[data-canvas-drag-highlight]");
    viewport.insertBefore(vignetteLayer, dragHighlight);
    vignetteRef.current = vignetteLayer;

    const draw = (): void => {
      const image = textureRef.current.image;
      const rect = viewport.getBoundingClientRect();
      const stageRect = anchorRef.current?.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      canvas.hidden = !enabledRef.current;
      if (!enabledRef.current || !isCanvasImageSource(image) || !stageRect) return;

      const context = canvas.getContext("2d", { alpha: false });
      if (!context) return;
      const stageX = stageRect.left - rect.left;
      const stageY = stageRect.top - rect.top;
      const stageWidth = Math.max(1, stageRect.width);
      const stageHeight = Math.max(1, stageRect.height);
      const tiles = resolveBleedTileRange(stageX, stageWidth, width);
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "high";
      context.clearRect(0, 0, width, height);
      for (let index = 0; index < tiles.count; index += 1) {
        const tileX = tiles.startX + index * stageWidth;
        context.drawImage(image, tileX, stageY, stageWidth, stageHeight);
        if (stageY > 0) {
          context.drawImage(image, 0, 0, image.width, 1, tileX, 0, stageWidth, stageY);
        }
        const stageBottom = stageY + stageHeight;
        if (stageBottom < height) {
          context.drawImage(
            image,
            0,
            image.height - 1,
            image.width,
            1,
            tileX,
            stageBottom,
            stageWidth,
            height - stageBottom,
          );
        }
      }
    };
    drawRef.current = draw;

    const resizeObserver = new ResizeObserver(draw);
    resizeObserver.observe(viewport);
    resizeObserver.observe(anchor);
    const world = anchor.closest<HTMLElement>("[data-toolcraft-canvas-world]");
    const transformObserver = world
      ? new MutationObserver(draw)
      : null;
    transformObserver?.observe(world!, { attributeFilter: ["style"], attributes: true });
    draw();

    return () => {
      resizeObserver.disconnect();
      transformObserver?.disconnect();
      drawRef.current = () => undefined;
      canvasRef.current = null;
      vignetteRef.current = null;
      canvas.remove();
      vignetteLayer.remove();
    };
  }, [anchorRef]);

  React.useLayoutEffect(() => {
    if (vignetteRef.current) {
      vignetteRef.current.hidden = !enabled;
      vignetteRef.current.style.opacity = String(Math.max(0, Math.min(1, vignette)));
    }
    drawRef.current();
  }, [enabled, redrawKey, texture, vignette]);

  return null;
}

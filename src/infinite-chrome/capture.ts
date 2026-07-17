export type InfiniteChromeCaptureController = {
  renderAtSize: <T>(
    width: number,
    height: number,
    includeBackground: boolean,
    read: (source: HTMLCanvasElement) => T,
  ) => Promise<T>;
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

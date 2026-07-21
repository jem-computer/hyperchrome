import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import * as publicApi from "./index";

describe("Infinite Chrome public library", () => {
  it("exports composable inside-Canvas primitives instead of only a Canvas wrapper", () => {
    expect(publicApi.InfiniteChromeProvider).toBeTypeOf("function");
    expect(publicApi.InfiniteChromeEnvironment).toBeTypeOf("function");
    expect(publicApi.InfiniteChromeMaterial).toBeTypeOf("function");
    expect(publicApi.InfiniteChromeText).toBeTypeOf("function");
    expect(publicApi.InfiniteChromeLights).toBeTypeOf("function");
    expect(publicApi.InfiniteChromeScene).toBeTruthy();
    expect(publicApi.InfiniteChromePostprocessing).toBeTruthy();
    expect(publicApi.InfiniteChromeCanvas).toBeTruthy();
    expect(publicApi.useInfiniteChromeEnvironment).toBeTypeOf("function");
    expect(publicApi.useInfiniteChromeMaterials).toBeTypeOf("function");
    expect(publicApi.getInfiniteChromeTonePalette).toBeTypeOf("function");
    expect(publicApi.infiniteChromeTonePalettes["hot-sunset"].label).toBe("Hot Sunset Chrome");
    expect(publicApi.infiniteChromeEnvironmentPresets["hot-sunset"].settings.mountainShape).toBe("serrated");
    expect(publicApi.infiniteChromeTypefaces).toHaveLength(9);
    expect(publicApi.createInfiniteChromeTypefaceMap).toBeTypeOf("function");
  });

  it("publishes built declarations and keeps renderer frameworks as peers", () => {
    const packageJson = JSON.parse(
      readFileSync(new URL("../../package.json", import.meta.url), "utf8"),
    ) as {
      exports: { ".": { import: string; types: string } };
      peerDependencies: Record<string, string>;
      private?: boolean;
      version?: string;
    };

    expect(packageJson.private).not.toBe(true);
    expect(packageJson.version).toMatch(/^\d+\.\d+\.\d+$/);
    expect(packageJson.exports["."].types).toBe("./dist/package/types/infinite-chrome/index.d.ts");
    expect(packageJson.exports["."].import).toBe("./dist/package/infinite-chrome.js");
    expect(Object.keys(packageJson.peerDependencies).sort()).toEqual([
      "@react-three/fiber",
      "react",
      "three",
    ]);
  });

  it("keeps the visible backdrop independent from the reflection texture", () => {
    const source = readFileSync(new URL("./context.tsx", import.meta.url), "utf8");
    const sceneSource = readFileSync(new URL("./scene.tsx", import.meta.url), "utf8");
    expect(source).toContain("const reflectionTexture = injectedReflectionTexture ?? generatedReflectionTexture");
    expect(source).toContain("const backdropTexture = injectedBackdropTexture");
    expect(source).toContain("preset.scene.backdropMode === \"environment\" ? reflectionTexture");
    expect(sceneSource).toContain("const previousBackground = scene.background");
    expect(sceneSource).toContain("if (ownsBackground)");
    expect(sceneSource).not.toContain("scene.fog = null");
  });
});

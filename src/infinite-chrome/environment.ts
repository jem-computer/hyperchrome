import * as THREE from "three/webgpu";

import { infiniteChromeTonePalettes } from "./tones";
import type { ChromeGradient, InfiniteChromePreset } from "./types";

function parseStopPosition(value: string): number {
  const numeric = Number.parseFloat(value);
  return Number.isFinite(numeric) ? THREE.MathUtils.clamp(numeric / 100, 0, 1) : 0;
}

function addGradientStops(gradient: CanvasGradient, value: ChromeGradient): void {
  const stops = value.stops.length > 0 ? value.stops : [{ color: "#000000", opacity: 100, position: "0%" }];

  for (const stop of stops) {
    const color = new THREE.Color(stop.color);
    const opacity = THREE.MathUtils.clamp(stop.opacity / 100, 0, 1);
    gradient.addColorStop(
      parseStopPosition(stop.position),
      `rgba(${Math.round(color.r * 255)}, ${Math.round(color.g * 255)}, ${Math.round(color.b * 255)}, ${opacity})`,
    );
  }
}

function colorWithAlpha(hex: string | undefined, alpha: number, fallback: string): string {
  const color = new THREE.Color(hex ?? fallback);
  return `rgba(${Math.round(color.r * 255)}, ${Math.round(color.g * 255)}, ${Math.round(color.b * 255)}, ${alpha})`;
}

function darkestGradientColor(value: ChromeGradient, fallback: string): string {
  let darkest = new THREE.Color(fallback);
  let darkestLuminance = Number.POSITIVE_INFINITY;
  for (const stop of value.stops) {
    const color = new THREE.Color(stop.color);
    const luminance = color.r * 0.2126 + color.g * 0.7152 + color.b * 0.0722;
    if (luminance >= darkestLuminance) continue;
    darkest = color;
    darkestLuminance = luminance;
  }
  return `#${darkest.getHexString()}`;
}

function shadedColorWithAlpha(
  hex: string,
  shade: number,
  alpha: number,
): string {
  const color = new THREE.Color(hex).multiplyScalar(shade);
  return `rgba(${Math.round(color.r * 255)}, ${Math.round(color.g * 255)}, ${Math.round(color.b * 255)}, ${alpha})`;
}

function mountainNoise(
  x: number,
  shape: InfiniteChromePreset["scene"]["mountainShape"],
  character: number,
): number {
  const t = x * Math.PI * 2;
  const broad = Math.sin(t * 1.25 + 0.4) * 0.42 + Math.sin(t * 2.7 - 1.1) * 0.2;
  const detail = Math.sin(t * 7.1 + 0.8) * 0.2 + Math.sin(t * 13.7) * 0.1;

  if (shape === "soft") return broad * 0.72 + detail * 0.18;
  if (shape === "swirl") return Math.sin(t * 1.4 + Math.sin(t * 2.2) * 1.8) * 0.48 + detail * 0.22;
  if (shape === "mesa") return Math.tanh((broad + detail * 0.25) * 4) * 0.36;

  const serrated = Math.sign(broad + detail) * Math.pow(Math.abs(broad + detail), 1.8);
  return THREE.MathUtils.lerp(broad, serrated, 0.45 + character * 0.5);
}

export function createStarscapeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 1024;
  const context = canvas.getContext("2d");

  if (!context) throw new Error("Infinite Chrome needs a 2D canvas to build its starscape.");

  const voidGradient = context.createLinearGradient(0, 0, 0, canvas.height);
  voidGradient.addColorStop(0, "#050713");
  voidGradient.addColorStop(0.52, "#10152B");
  voidGradient.addColorStop(1, "#080713");
  context.fillStyle = voidGradient;
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.save();
  context.globalCompositeOperation = "screen";
  context.filter = "blur(64px)";
  const nebulae = [
    [0.26, 0.48, 0.34, 0.12, "rgba(71, 91, 174, 0.19)"],
    [0.66, 0.32, 0.42, 0.1, "rgba(178, 78, 113, 0.11)"],
    [0.78, 0.72, 0.3, 0.08, "rgba(77, 143, 167, 0.12)"],
  ] as const;
  for (const [x, y, radiusX, radiusY, color] of nebulae) {
    context.fillStyle = color;
    context.beginPath();
    context.ellipse(
      canvas.width * x,
      canvas.height * y,
      canvas.width * radiusX,
      canvas.height * radiusY,
      -0.16,
      0,
      Math.PI * 2,
    );
    context.fill();
  }
  context.restore();

  for (let index = 0; index < 680; index += 1) {
    const seedX = Math.sin(index * 91.733 + 14.18) * 43758.5453;
    const seedY = Math.sin(index * 47.221 + 81.31) * 24634.6345;
    const seedSize = Math.sin(index * 13.517 + 5.91) * 16381.229;
    const x = (seedX - Math.floor(seedX)) * canvas.width;
    const y = (seedY - Math.floor(seedY)) * canvas.height;
    const sizeValue = seedSize - Math.floor(seedSize);
    const radius = sizeValue > 0.992 ? 2.2 : sizeValue > 0.94 ? 1.05 : 0.44;
    const warm = index % 9 === 0;
    context.fillStyle = warm ? "rgba(255, 220, 183, 0.88)" : "rgba(210, 225, 255, 0.84)";
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.mapping = THREE.UVMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export function updateDesertEnvironmentTexture(
  texture: THREE.CanvasTexture,
  preset: InfiniteChromePreset,
  includeBackground = true,
): THREE.CanvasTexture {
  const canvas = texture.image as HTMLCanvasElement;
  const context = canvas.getContext("2d");

  if (!context) throw new Error("Infinite Chrome needs a 2D canvas to build its environment.");

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";

  const horizonY = canvas.height * THREE.MathUtils.clamp(preset.scene.horizon, 0.1, 0.9);
  context.fillStyle = preset.scene.background;
  context.fillRect(0, 0, canvas.width, canvas.height);

  const sky = context.createLinearGradient(0, 0, 0, horizonY + canvas.height * 0.16);
  addGradientStops(sky, preset.scene.skyGradient);
  context.fillStyle = sky;
  context.fillRect(0, 0, canvas.width, horizonY + canvas.height * 0.2);

  const starCount = 170;
  for (let index = 0; index < starCount; index += 1) {
    const seed = Math.sin(index * 91.733 + 14.18) * 43758.5453;
    const seed2 = Math.sin(index * 47.221 + 81.31) * 24634.6345;
    const x = (seed - Math.floor(seed)) * canvas.width;
    const y = (seed2 - Math.floor(seed2)) * horizonY * 0.78;
    const radius = index % 19 === 0 ? 2.1 : index % 7 === 0 ? 1.05 : 0.52;
    context.fillStyle = index % 5 === 0 ? "rgba(180,220,255,0.82)" : "rgba(255,235,226,0.68)";
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }

  const groundValue =
    preset.scene.paletteMode === "continuous" ? preset.scene.skyGradient : preset.scene.groundGradient;
  const ground = context.createLinearGradient(0, horizonY, 0, canvas.height);
  addGradientStops(ground, groundValue);
  context.fillStyle = ground;
  context.fillRect(0, horizonY, canvas.width, canvas.height - horizonY);

  const sunX = canvas.width * 0.6;
  const sunY = horizonY * 0.69;
  const sun = context.createRadialGradient(sunX, sunY, 0, sunX, sunY, canvas.height * 0.24);
  sun.addColorStop(0, "rgba(255, 249, 220, 0.94)");
  sun.addColorStop(0.07, "rgba(255, 204, 132, 0.64)");
  sun.addColorStop(0.28, "rgba(236, 137, 66, 0.16)");
  sun.addColorStop(1, "rgba(225, 102, 42, 0)");
  context.fillStyle = sun;
  context.fillRect(0, 0, canvas.width, canvas.height);

  const sunDisc = context.createLinearGradient(0, sunY - 88, 0, sunY + 88);
  sunDisc.addColorStop(0, "rgba(255,245,213,0.78)");
  sunDisc.addColorStop(0.48, "rgba(244,190,112,0.68)");
  sunDisc.addColorStop(1, "rgba(190,91,44,0.26)");
  context.fillStyle = sunDisc;
  context.beginPath();
  context.arc(sunX, sunY, 78, 0, Math.PI * 2);
  context.fill();

  context.save();
  context.globalCompositeOperation = "screen";
  context.filter = "blur(19px)";
  for (let index = 0; index < 12; index += 1) {
    const cloudSeed = Math.sin(index * 31.77) * 19283.73;
    const cloudX = (cloudSeed - Math.floor(cloudSeed)) * canvas.width;
    const cloudY = horizonY * (0.68 + (index % 4) * 0.075);
    context.fillStyle = index % 2 === 0 ? "rgba(255,98,161,0.075)" : "rgba(102,113,255,0.065)";
    context.beginPath();
    context.ellipse(cloudX, cloudY, 145 + (index % 3) * 72, 13 + (index % 4) * 5, -0.08, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();

  const amplitude = canvas.height * (0.06 + preset.scene.mountainCharacter * 0.09);
  const drawRange = (
    offset: number,
    scale: number,
    ridgeColor: string,
    fadeColor: string,
    phase: number,
  ): void => {
    const rangeBase = horizonY + offset + amplitude * 0.58;
    const rangeFill = context.createLinearGradient(
      0,
      horizonY + offset - amplitude * scale,
      0,
      rangeBase,
    );
    rangeFill.addColorStop(0, ridgeColor);
    rangeFill.addColorStop(0.68, ridgeColor);
    rangeFill.addColorStop(1, fadeColor);

    context.save();
    context.filter = `blur(${THREE.MathUtils.lerp(1.7, 0.22, preset.scene.horizonSharpness)}px)`;
    context.beginPath();
    context.moveTo(0, horizonY + offset);
    for (let px = 0; px <= canvas.width; px += 1) {
      const x = px / canvas.width;
      const scaledX = x * preset.scene.mountainScale + phase;
      const wrapNoise = mountainNoise(scaledX, preset.scene.mountainShape, preset.scene.mountainCharacter);
      const y = horizonY + offset - Math.abs(wrapNoise) * amplitude * scale - Math.sin(x * Math.PI) * amplitude * 0.1;
      context.lineTo(px, y);
    }
    context.lineTo(canvas.width, rangeBase);
    context.lineTo(0, rangeBase);
    context.closePath();
    context.fillStyle = rangeFill;
    context.fill();
    context.restore();
  };

  const skyStops = preset.scene.skyGradient.stops;
  const groundStops = preset.scene.groundGradient.stops;
  const isChromeToneEnvironment = preset.scene.preset in infiniteChromeTonePalettes;
  const chromeToneMountainColor = darkestGradientColor(
    preset.scene.groundGradient,
    "#120C08",
  );
  drawRange(
    20,
    0.72,
    colorWithAlpha(skyStops[Math.max(0, skyStops.length - 2)]?.color, 0.62, "#769CB2"),
    colorWithAlpha(skyStops[Math.max(0, skyStops.length - 2)]?.color, 0, "#769CB2"),
    0.18,
  );
  drawRange(
    34,
    1.04,
    isChromeToneEnvironment
      ? shadedColorWithAlpha(chromeToneMountainColor, 0.34, 0.94)
      : colorWithAlpha(groundStops[Math.min(1, Math.max(0, groundStops.length - 1))]?.color, 0.94, "#5B3517"),
    isChromeToneEnvironment
      ? shadedColorWithAlpha(chromeToneMountainColor, 0.34, 0)
      : colorWithAlpha(groundStops[Math.min(1, Math.max(0, groundStops.length - 1))]?.color, 0, "#5B3517"),
    0,
  );
  drawRange(
    58,
    0.64,
    isChromeToneEnvironment
      ? shadedColorWithAlpha(chromeToneMountainColor, 0.18, 0.9)
      : colorWithAlpha(groundStops[0]?.color, 0.9, "#120C08"),
    isChromeToneEnvironment
      ? shadedColorWithAlpha(chromeToneMountainColor, 0.18, 0)
      : colorWithAlpha(groundStops[0]?.color, 0, "#120C08"),
    0.41,
  );

  const foreground = context.createLinearGradient(0, horizonY + 40, 0, canvas.height);
  foreground.addColorStop(0, "rgba(58, 12, 71, 0.06)");
  foreground.addColorStop(0.58, "rgba(38, 8, 51, 0.16)");
  foreground.addColorStop(1, "rgba(13, 4, 24, 0.32)");
  context.fillStyle = foreground;
  context.fillRect(0, horizonY + 40, canvas.width, canvas.height - horizonY - 40);

  context.save();
  context.globalCompositeOperation = "screen";
  context.filter = "blur(42px)";
  context.fillStyle = "rgba(255,166,104,0.13)";
  context.beginPath();
  context.ellipse(canvas.width * 0.28, horizonY + canvas.height * 0.23, canvas.width * 0.38, canvas.height * 0.11, -0.08, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "rgba(141,96,255,0.075)";
  context.beginPath();
  context.ellipse(canvas.width * 0.73, horizonY + canvas.height * 0.34, canvas.width * 0.46, canvas.height * 0.14, 0.06, 0, Math.PI * 2);
  context.fill();
  context.restore();

  const atmosphereTints: Record<string, string> = {
    "high-noon": "rgba(220, 154, 76, 0.055)",
    "golden-hour": "rgba(255, 74, 24, 0.18)",
    "blue-shift": "rgba(62, 104, 255, 0.22)",
    "storm-front": "rgba(98, 108, 119, 0.12)",
    "dusk-fade": "rgba(183, 51, 255, 0.05)",
  };
  context.globalCompositeOperation = "color";
  context.fillStyle = atmosphereTints[preset.scene.preset] ?? "rgba(255, 255, 255, 0)";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.globalCompositeOperation = "source-over";

  if (!includeBackground) context.clearRect(0, 0, canvas.width, canvas.height);

  texture.needsUpdate = true;
  return texture;
}

export function createDesertEnvironmentTexture(
  preset: InfiniteChromePreset,
  includeBackground = true,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 1024;
  const texture = new THREE.CanvasTexture(canvas);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = 8;
  return updateDesertEnvironmentTexture(texture, preset, includeBackground);
}

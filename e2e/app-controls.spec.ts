import { readFile } from "node:fs/promises";

import { expect, test, type Page } from "@playwright/test";

import {
  expectToolcraftDiscreteSliderDragSmoothness,
  expectToolcraftSegmentedControlCellsPreservePadding,
  getToolcraftFieldByLabel,
} from "./performance-helpers";
import { expectToolcraftProductObservableToChange } from "./product-observable-helpers";

async function openInfiniteChrome(page: Page): Promise<void> {
  await page.goto("/");
  await expect(
    page.locator("[data-infinite-chrome-output]").first(),
  ).toBeVisible();
}

async function selectImageResolution(
  page: Page,
  currentLabel: string,
  nextLabel: string,
): Promise<void> {
  const imageExportSection = page.locator("section").filter({
    has: page
      .locator('[data-slot="control-section-header"]')
      .filter({ hasText: /^Image Export/ }),
  });
  const field = imageExportSection
    .locator('[data-slot="field"]')
    .filter({ hasText: /^Resolution/ });
  const trigger = field.locator('[data-slot="select-trigger"]').first();

  await expect(field).toBeVisible();
  await expect(trigger).toContainText(currentLabel);
  await trigger.click();
  await page
    .locator('[data-slot="select-item"]')
    .filter({ hasText: nextLabel })
    .click();
}

async function decodeDownloadedImage(
  page: Page,
  filePath: string,
): Promise<{ height: number; width: number }> {
  const encoded = (await readFile(filePath)).toString("base64");

  return page.evaluate(async (base64) => {
    const response = await fetch(`data:image/png;base64,${base64}`);
    const blob = await response.blob();
    const image = await createImageBitmap(blob);
    const dimensions = { height: image.height, width: image.width };
    image.close();
    return dimensions;
  }, encoded);
}

test("browser: controls alter Infinite Chrome product output", async ({ page }) => {
  await openInfiniteChrome(page);

  const titleField = await getToolcraftFieldByLabel(page, "Title");
  const title = titleField.getByRole("textbox");
  await expect(title).toHaveValue("DESERT CHROME");

  await expectToolcraftProductObservableToChange(page, async () => {
    await title.fill("PUBLIC CHROME");
  });
  await expect(title).toHaveValue("PUBLIC CHROME");
});

test("browser: segmented controls preserve layout and alter output", async ({
  page,
}) => {
  await openInfiniteChrome(page);

  for (const label of [
    "Layout",
    "Environment Mode",
    "Body",
    "Face Reflection",
    "Extrusion",
  ]) {
    await expectToolcraftSegmentedControlCellsPreservePadding(page, label);
  }

  const layout = await getToolcraftFieldByLabel(page, "Layout");
  await expectToolcraftProductObservableToChange(page, async () => {
    await layout.getByRole("button", { name: "Single", exact: true }).click();
  });
});

test("browser: gradient controls alter every visible value part", async ({
  page,
}) => {
  await openInfiniteChrome(page);

  const sky = page.locator('[data-slot="gradient-stops-control-main"]').first();
  await expect(sky).toBeVisible();
  const gradientParts = {
    "gradient.gradientType": sky.locator('[data-slot="select-trigger"]').first(),
    "gradient.angle": page.getByRole("textbox", { name: "Gradient angle" }).first(),
    "gradient.stops.position": page.getByRole("textbox", { name: "Stop 1 position" }).first(),
    "gradient.stops.color": page.getByRole("textbox", { name: "Stop 1 hex" }).first(),
    "gradient.stops.opacity": page.getByRole("textbox", { name: "Stop 1 opacity" }).first(),
  };

  for (const part of Object.values(gradientParts)) {
    await expect(part).toBeVisible();
  }

  await expectToolcraftProductObservableToChange(page, async () => {
    await gradientParts["gradient.gradientType"].click();
    await page
      .locator('[data-slot="select-item"]')
      .filter({ hasText: "Radial" })
      .click();
  });
  await expectToolcraftProductObservableToChange(page, async () => {
    await gradientParts["gradient.angle"].fill("45");
    await gradientParts["gradient.angle"].press("Enter");
  });
  await expectToolcraftProductObservableToChange(page, async () => {
    await gradientParts["gradient.stops.position"].fill("5");
    await gradientParts["gradient.stops.position"].press("Enter");
  });
  await expectToolcraftProductObservableToChange(page, async () => {
    await gradientParts["gradient.stops.color"].fill("#123456");
    await gradientParts["gradient.stops.color"].press("Enter");
  });
  await expectToolcraftProductObservableToChange(page, async () => {
    await gradientParts["gradient.stops.opacity"].fill("90");
    await gradientParts["gradient.stops.opacity"].press("Enter");
  });
});

test("browser: vector control alters both axes", async ({ page }) => {
  await openInfiniteChrome(page);

  const pad = page.getByRole("button", { name: "Vanishing Point X/Y pad" });
  await expect(pad).toBeVisible();
  const box = await pad.boundingBox();
  expect(box).not.toBeNull();

  const vectorParts = {
    "vector.x": 0.75,
    "vector.y": 0.25,
  };

  await expectToolcraftProductObservableToChange(page, async () => {
    await pad.click({
      position: {
        x: box!.width * vectorParts["vector.x"],
        y: box!.height * 0.5,
      },
    });
  });
  await expectToolcraftProductObservableToChange(page, async () => {
    await pad.click({
      position: {
        x: box!.width * vectorParts["vector.x"],
        y: box!.height * vectorParts["vector.y"],
      },
    });
  });
});

test("browser: discrete controls render markers and drag smoothly", async ({
  page,
}) => {
  test.slow();
  await openInfiniteChrome(page);

  for (const label of ["Resolution scale", "Bevel Segments"]) {
    const field = await getToolcraftFieldByLabel(page, label);
    await field.scrollIntoViewIfNeeded();
    const slider = field.locator(
      '[data-slot="slider"][data-variant="discrete"]',
    );
    const sliderInput = field.getByRole("slider");
    await expect(slider).toBeVisible();
    await expect(sliderInput).toBeVisible();
    await expect(field.locator('[data-slot="slider-marker"]').first()).toBeVisible();
    await expectToolcraftProductObservableToChange(page, async () => {
      if (label === "Resolution scale") {
        await expectToolcraftDiscreteSliderDragSmoothness(page, label, {
          maxFrameGapMs: 7000,
          maxInteractionMs: 10000,
        });
      } else {
        const sliderBox = await slider.boundingBox();
        expect(sliderBox).not.toBeNull();
        await slider.click({
          position: {
            x: sliderBox!.width * 0.35,
            y: sliderBox!.height / 2,
          },
        });
      }
    });
  }
});

test("browser: background inclusion persists and changes the product output", async ({
  page,
}) => {
  await openInfiniteChrome(page);

  const includeField = await getToolcraftFieldByLabel(page, "Include");
  const include = includeField.getByRole("switch");
  await expect(include).toBeChecked();

  await expectToolcraftProductObservableToChange(page, async () => {
    await include.click();
  });
  await expect(include).not.toBeChecked();

  await page.reload();
  await expect(
    page.locator("[data-infinite-chrome-output]").first(),
  ).toBeVisible();
  const restoredIncludeField = await getToolcraftFieldByLabel(page, "Include");
  await expect(restoredIncludeField.getByRole("switch")).not.toBeChecked();
});

test("browser: copy preset and export image", async ({ context, page }) => {
  test.slow();
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await openInfiniteChrome(page);

  await page.getByRole("button", { name: "Copy Preset" }).click();
  const preset = JSON.parse(
    await page.evaluate(() => navigator.clipboard.readText()),
  ) as { type?: { content?: string } };
  expect(preset.type?.content).toBe("DESERT CHROME");

  const exportedDimensions = [
    { current: "4K", expected: { height: 1280, width: 2048 }, option: "2K" },
    { current: "2K", expected: { height: 2560, width: 4096 }, option: "4K" },
    { current: "4K", expected: { height: 5120, width: 8192 }, option: "8K" },
  ] as const;

  for (const exportCase of exportedDimensions) {
    await selectImageResolution(page, exportCase.current, exportCase.option);
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "Export PNG" }).click();
    const download = await downloadPromise;
    const filePath = await download.path();

    expect(filePath).not.toBeNull();
    const image = await decodeDownloadedImage(page, filePath!);
    expect(image.width).toBe(exportCase.expected.width);
    expect(image.height).toBe(exportCase.expected.height);
  }
});

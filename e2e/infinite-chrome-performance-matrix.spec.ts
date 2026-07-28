import { expect, test, type Page } from "@playwright/test";

import { appPerformance } from "../src/app/app-performance";
import { appSchema } from "../src/app/app-schema";
import {
  applyToolcraftPerformanceStressFixture,
  applyToolcraftPerformanceWorkloadFixture,
  dragToolcraftSliderByLabel,
  dragToolcraftSliderToPerformanceStressValue,
  expectToolcraftCanvasBackingPixelsForRenderScale,
  expectToolcraftCanvasViewportStable,
  expectToolcraftScenarioPerformanceBudget,
  getToolcraftFieldByLabel,
  measureToolcraftInteraction,
  waitForToolcraftAnimationFrames,
  zoomToolcraftCanvasViewport,
} from "./performance-helpers";

const controlsByTarget = new Map(
  (appSchema.panels.controls?.sections ?? []).flatMap((section) =>
    Object.values(section.controls).map((control) => [
      control.target,
      control,
    ] as const),
  ),
);

async function openInfiniteChrome(page: Page): Promise<void> {
  await page.goto("/");
  await expect(
    page.locator("[data-infinite-chrome-output]").first(),
  ).toBeVisible();
}

async function chooseSelectValue(
  page: Page,
  label: string,
  optionLabel?: string,
): Promise<void> {
  const field = await getToolcraftFieldByLabel(page, label);
  const trigger = field.locator('[data-slot="select-trigger"]').first();
  await trigger.click();

  const options = page.getByRole("option");
  const count = await options.count();
  if (count === 0) {
    throw new Error(`Select control "${label}" did not expose any options.`);
  }

  if (optionLabel) {
    await page.getByRole("option", { name: optionLabel, exact: true }).click();
    return;
  }

  await options.nth(Math.min(1, count - 1)).click();
}

async function applyHeavyBaseline(
  page: Page,
  scenarioId: string,
): Promise<void> {
  await applyToolcraftPerformanceWorkloadFixture(
    page,
    appPerformance,
    scenarioId,
    {
      opticalStack: async () => {
        await dragToolcraftSliderByLabel(page, "Bloom", 0.7);
        await dragToolcraftSliderByLabel(page, "Halation", 0.7);
        await dragToolcraftSliderByLabel(page, "Black Mist", 0.7);
      },
      titleFixture: async () => {
        await page.getByRole("textbox", { name: "Title" }).fill(
          "INFINITE CHROME",
        );
      },
    },
  );
}

async function changeControl(page: Page, target: string): Promise<void> {
  const control = controlsByTarget.get(target);
  if (!control) {
    throw new Error(`Missing schema control for ${target}.`);
  }
  const label =
    typeof control.label === "string" ? control.label : control.target;

  if (target === "material.extrusionColor") {
    await chooseSelectValue(page, "Extrusion", "Anodized");
  }

  const field = await getToolcraftFieldByLabel(page, label);

  if (control.type === "text") {
    await field.getByRole("textbox").fill("PERFORMANCE CHROME");
    return;
  }

  if (control.type === "select") {
    await chooseSelectValue(page, label);
    return;
  }

  if (control.type === "segmented" || control.type === "imagePicker") {
    const buttons = field.getByRole("button");
    await buttons.nth(Math.min(1, (await buttons.count()) - 1)).click();
    return;
  }

  if (control.type === "switch") {
    await field.getByRole("switch").click();
    return;
  }

  if (control.type === "vector") {
    const input = page.getByRole("textbox", { name: `${label} X` });
    await input.fill("0.62");
    return;
  }

  const input = field.locator("input").first();
  if (await input.count()) {
    await input.fill("#ABCDEF");
    await input.press("Enter");
    return;
  }

  await field.getByRole("button").first().click();
}

for (const scenario of appPerformance.scenarios) {
  test(scenario.browserTestName, async ({ page }) => {
    test.slow();
    await openInfiniteChrome(page);

    if (scenario.workloadFixture) {
      await applyHeavyBaseline(page, scenario.id);
    }

    if (
      scenario.interaction === "control-drag" &&
      scenario.controlLabel
    ) {
      const result = await measureToolcraftInteraction(page, async () => {
        if (scenario.workload) {
          await dragToolcraftSliderToPerformanceStressValue(
            page,
            scenario.controlLabel!,
            appPerformance,
            scenario.id,
          );
        } else {
          await dragToolcraftSliderByLabel(page, scenario.controlLabel!, 0.82);
        }
      });
      expectToolcraftScenarioPerformanceBudget(
        result,
        appPerformance,
        scenario.id,
      );
      await expect(
        page.locator("[data-infinite-chrome-output]").first(),
      ).toBeVisible();
      return;
    }

    if (
      scenario.interaction === "control-change" &&
      scenario.target
    ) {
      if (scenario.id === "control-export-image-resolution") {
        await applyToolcraftPerformanceStressFixture(
          page,
          appPerformance,
          scenario.id,
          {
            exportResolution: async (value) => {
              await chooseSelectValue(
                page,
                "Resolution",
                String(value).toUpperCase(),
              );
            },
          },
        );
      }

      const result = await measureToolcraftInteraction(page, async () => {
        await changeControl(page, scenario.target!);
      });
      expectToolcraftScenarioPerformanceBudget(
        result,
        appPerformance,
        scenario.id,
      );
      await expect(
        page.locator("[data-infinite-chrome-output]").first(),
      ).toBeVisible();
      return;
    }

    if (scenario.interaction === "viewport-zoom-stress") {
      await applyToolcraftPerformanceStressFixture(
        page,
        appPerformance,
        scenario.id,
        {
          viewportMotion: async () => {},
        },
      );
      const result = await measureToolcraftInteraction(page, async () => {
        await zoomToolcraftCanvasViewport(page, 2);
      });
      expectToolcraftScenarioPerformanceBudget(
        result,
        appPerformance,
        scenario.id,
      );
      return;
    }

    if (scenario.interaction === "viewport-stability") {
      const result = await expectToolcraftCanvasViewportStable(
        page,
        async () => {
          await waitForToolcraftAnimationFrames(page, 4);
        },
      );
      expectToolcraftScenarioPerformanceBudget(
        result,
        appPerformance,
        scenario.id,
      );
      return;
    }

    if (scenario.interaction === "preview-render") {
      await applyToolcraftPerformanceStressFixture(
        page,
        appPerformance,
        scenario.id,
        {
          optics: async () => {
            await dragToolcraftSliderByLabel(page, "Bloom", 0.8);
          },
          preview: async () => {},
          renderScale: async (value) => {
            await dragToolcraftSliderByLabel(
              page,
              "Resolution scale",
              Number(value) / 2,
            );
            await expectToolcraftCanvasBackingPixelsForRenderScale(
              page,
              "canvas",
              Number(value),
            );
          },
        },
      );
      const result = await measureToolcraftInteraction(page, async () => {
        await waitForToolcraftAnimationFrames(page, 6);
      });
      expectToolcraftScenarioPerformanceBudget(
        { ...result, previewMs: result.durationMs },
        appPerformance,
        scenario.id,
      );
      return;
    }

    const result = await measureToolcraftInteraction(page, async () => {
      await waitForToolcraftAnimationFrames(page, 4);
    });
    expectToolcraftScenarioPerformanceBudget(
      { ...result, exportMs: result.durationMs },
      appPerformance,
      scenario.id,
    );
  });
}

import { expect, test } from "@playwright/test";

test("browser perf: optics controls reuse one bounded highlight pipeline", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/");
  const canvas = page.locator("[data-infinite-chrome-output] canvas");
  await expect(canvas).toBeVisible();
  await expect(canvas).toHaveAttribute("data-infinite-chrome-bloom-pyramids", "1");

  const before = await canvas.evaluate((element) => {
    if (!(element instanceof HTMLCanvasElement)) throw new Error("Expected the Infinite Chrome canvas.");
    const rect = element.getBoundingClientRect();
    return {
      backingScale: element.width / rect.width,
      pipelineBuilds: Number(element.dataset.infiniteChromePipelineBuilds),
      renderFrames: Number(element.dataset.infiniteChromeRenderFrames),
    };
  });

  expect(before.backingScale).toBeGreaterThan(1.48);
  expect(before.backingScale).toBeLessThan(1.52);

  const values = ["0.08", "0.91", "0.43"];
  const interactionMs = await page.evaluate(async (nextValues) => {
    const labels = ["Bloom", "Halation", "Black Mist"];
    const sliders = labels.map((label) => {
      const input = document.querySelector(`input[type="range"][aria-label="${label}"]`);
      if (!(input instanceof HTMLInputElement)) throw new Error(`Missing ${label} range input.`);
      return input;
    });
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
    const startedAt = performance.now();
    for (const nextValue of nextValues) {
      for (const slider of sliders) {
        setter?.call(slider, nextValue);
        slider.dispatchEvent(new Event("input", { bubbles: true }));
        slider.dispatchEvent(new Event("change", { bubbles: true }));
      }
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    }
    return performance.now() - startedAt;
  }, values);
  expect(interactionMs).toBeLessThan(2_500);

  await expect(canvas).toHaveAttribute("data-infinite-chrome-bloom-pyramids", "1");
  await expect(canvas).toHaveAttribute("data-infinite-chrome-optical-pipelines", "1");
  const after = await canvas.evaluate((element) => ({
    pipelineBuilds: Number((element as HTMLCanvasElement).dataset.infiniteChromePipelineBuilds),
    renderFrames: Number((element as HTMLCanvasElement).dataset.infiniteChromeRenderFrames),
  }));
  expect(after.pipelineBuilds).toBe(before.pipelineBuilds);

  await page.waitForTimeout(400);
  const idleFrames = await canvas.evaluate((element) =>
    Number((element as HTMLCanvasElement).dataset.infiniteChromeRenderFrames),
  );
  expect(idleFrames - after.renderFrames).toBeLessThanOrEqual(1);
});

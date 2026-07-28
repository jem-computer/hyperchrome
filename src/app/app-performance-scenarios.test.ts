import { describe, expect, it } from "vitest";

import { appPerformance } from "./app-performance";
import { appSchema } from "./app-schema";

const controlsByTarget = new Map(
  (appSchema.panels.controls?.sections ?? []).flatMap((section) =>
    Object.values(section.controls).map((control) => [
      control.target,
      control,
    ] as const),
  ),
);

describe("Infinite Chrome performance scenarios", () => {
  it.each(appPerformance.scenarios)(
    "$automatedTestName",
    (scenario) => {
      expect(scenario.id.trim()).not.toBe("");
      expect(scenario.expectedObservable.trim()).not.toBe("");
      expect(scenario.fixture.trim()).not.toBe("");
      expect(Object.values(scenario.budget).some((value) => value !== undefined))
        .toBe(true);

      if (scenario.id.startsWith("control-")) {
        expect(
          controlsByTarget.has(scenario.target ?? ""),
          `${scenario.id} must target a visible schema control.`,
        ).toBe(true);
      }

      if (scenario.workload) {
        expect(scenario.stress).toBe(true);
        expect(scenario.stressFixture).toBeDefined();
        expect(scenario.workloadFixture).toBeDefined();
      }

      if (scenario.interaction === "control-drag") {
        expect(controlsByTarget.get(scenario.target ?? "")?.type).toBe("slider");
      }
    },
  );
});

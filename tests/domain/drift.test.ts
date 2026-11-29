import { describe, expect, test } from "bun:test";
import { DRIFT_PRESETS, concentration, initialDrift, stepDrift, type Forces, type SystemKey } from "@domain";

const finalConcentration = (kind: SystemKey, forces: Forces, years = 400) => {
  const s = initialDrift(kind, forces);
  for (let i = 0; i < years; i++) stepDrift(s, forces);
  return concentration(s.shares);
};

describe("drift", () => {
  test("concentration is 0 for an even split and 1 for a single holder", () => {
    expect(concentration([0.25, 0.25, 0.25, 0.25])).toBeCloseTo(0);
    expect(concentration([1, 0, 0, 0])).toBeCloseTo(1);
  });

  test("North Korea's preset stays captured", () => {
    expect(finalConcentration("nk", DRIFT_PRESETS.nk)).toBeGreaterThan(0.9);
  });

  test("the US preset stays plural, and slides to capture when checks weaken", () => {
    expect(finalConcentration("us", DRIFT_PRESETS.us)).toBeLessThan(0.2);
    expect(finalConcentration("us", { ...DRIFT_PRESETS.us, checks: 20, participation: 30 })).toBeGreaterThan(0.5);
  });

  test("runs are deterministic for a seed", () => {
    expect(finalConcentration("un", DRIFT_PRESETS.un)).toBe(finalConcentration("un", DRIFT_PRESETS.un));
  });
});
